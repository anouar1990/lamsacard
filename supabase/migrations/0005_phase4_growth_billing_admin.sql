-- LamsaCard Phase 4: Subscription Lifecycle & Super-Admin RPCs

-- 1. Business Owner: Change Plan / Billing Cycle
CREATE OR REPLACE FUNCTION public.manage_subscription_plan(
  p_business_id UUID,
  p_plan_code TEXT,
  p_billing_cycle TEXT DEFAULT 'monthly'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_plan RECORD;
  v_sub RECORD;
  v_amount NUMERIC(10,2);
  v_period_interval INTERVAL;
  v_invoice_num TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT (public.auth_has_business_role(p_business_id, ARRAY['owner']) OR public.is_super_admin()) THEN
    RAISE EXCEPTION 'Only the business owner can manage subscription billing';
  END IF;

  IF p_billing_cycle NOT IN ('monthly', 'yearly') THEN
    RAISE EXCEPTION 'Invalid billing cycle';
  END IF;

  SELECT * INTO v_plan FROM public.subscription_plans WHERE code = p_plan_code AND is_active = TRUE LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Subscription plan not found';
  END IF;

  v_amount := CASE WHEN p_billing_cycle = 'yearly' THEN v_plan.price_yearly_mad ELSE v_plan.price_monthly_mad END;
  v_period_interval := CASE WHEN p_billing_cycle = 'yearly' THEN INTERVAL '1 year' ELSE INTERVAL '1 month' END;

  UPDATE public.subscriptions
  SET
    plan_id = v_plan.id,
    billing_cycle = p_billing_cycle,
    canceled_at = NULL,
    grace_ends_at = NULL,
    updated_at = now()
  WHERE business_id = p_business_id
  RETURNING * INTO v_sub;

  IF NOT FOUND THEN
    INSERT INTO public.subscriptions (business_id, plan_id, status, billing_cycle, current_period_end)
    VALUES (p_business_id, v_plan.id, 'trialing', p_billing_cycle, now() + v_period_interval)
    RETURNING * INTO v_sub;
  END IF;

  v_invoice_num := 'LC-' || to_char(now(), 'YYYYMM') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));

  INSERT INTO public.subscription_invoices (
    business_id, subscription_id, invoice_number, amount_mad, status, period_start, period_end
  )
  VALUES (
    p_business_id, v_sub.id, v_invoice_num, v_amount, 'pending', now(), now() + v_period_interval
  );

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id, after_data)
  VALUES (
    p_business_id, v_user_id, 'owner', 'subscription_plan_changed', 'subscription', v_sub.id::TEXT,
    jsonb_build_object('plan_code', p_plan_code, 'billing_cycle', p_billing_cycle, 'invoice_number', v_invoice_num)
  );

  RETURN jsonb_build_object('status', 'ok', 'invoice_number', v_invoice_num, 'amount_mad', v_amount);
END;
$$;

-- 2. Business Owner: Cancel Subscription (with 7-day grace period)
CREATE OR REPLACE FUNCTION public.cancel_business_subscription(p_business_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_sub RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT (public.auth_has_business_role(p_business_id, ARRAY['owner']) OR public.is_super_admin()) THEN
    RAISE EXCEPTION 'Only the business owner can cancel subscription';
  END IF;

  UPDATE public.subscriptions
  SET
    status = 'grace_period',
    canceled_at = now(),
    grace_ends_at = now() + INTERVAL '7 days',
    updated_at = now()
  WHERE business_id = p_business_id
  RETURNING * INTO v_sub;

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id)
  VALUES (p_business_id, v_user_id, 'owner', 'subscription_canceled', 'subscription', v_sub.id::TEXT);

  RETURN jsonb_build_object('status', 'grace_period', 'grace_ends_at', v_sub.grace_ends_at);
END;
$$;

-- 3. Super-Admin: Platform Overview KPIs & Tenants
CREATE OR REPLACE FUNCTION public.admin_get_platform_overview()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_businesses INT;
  v_active_subs INT;
  v_trial_subs INT;
  v_mrr_mad NUMERIC(12,2);
  v_total_customers INT;
  v_total_transactions INT;
  v_businesses JSONB;
  v_recent_audits JSONB;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Forbidden: Super-Admin access required';
  END IF;

  SELECT COUNT(*) INTO v_total_businesses FROM public.businesses;
  SELECT COUNT(*) INTO v_active_subs FROM public.subscriptions WHERE status = 'active';
  SELECT COUNT(*) INTO v_trial_subs FROM public.subscriptions WHERE status = 'trialing';
  SELECT COUNT(*) INTO v_total_customers FROM public.customers;
  SELECT COUNT(*) INTO v_total_transactions FROM public.loyalty_transactions;

  SELECT COALESCE(SUM(
    CASE
      WHEN s.billing_cycle = 'yearly' THEN round(sp.price_yearly_mad / 12.0, 2)
      ELSE sp.price_monthly_mad
    END
  ), 0)
  INTO v_mrr_mad
  FROM public.subscriptions s
  JOIN public.subscription_plans sp ON sp.id = s.plan_id
  WHERE s.status = 'active';

  SELECT COALESCE(jsonb_agg(row_data ORDER BY row_data->>'created_at' DESC), '[]'::jsonb)
  INTO v_businesses
  FROM (
    SELECT jsonb_build_object(
      'id', b.id,
      'name', b.name,
      'slug', b.slug,
      'city', b.city,
      'category', b.category,
      'status', b.status,
      'created_at', b.created_at,
      'plan_code', sp.code,
      'subscription_status', s.status,
      'billing_cycle', s.billing_cycle,
      'customers_count', (SELECT COUNT(*) FROM public.customers c WHERE c.business_id = b.id),
      'transactions_count', (SELECT COUNT(*) FROM public.loyalty_transactions t WHERE t.business_id = b.id)
    ) AS row_data
    FROM public.businesses b
    LEFT JOIN public.subscriptions s ON s.business_id = b.id
    LEFT JOIN public.subscription_plans sp ON sp.id = s.plan_id
    LIMIT 100
  ) sub;

  SELECT COALESCE(jsonb_agg(audit_row), '[]'::jsonb)
  INTO v_recent_audits
  FROM (
    SELECT id, business_id, actor_role, action, entity_type, created_at
    FROM public.audit_logs
    ORDER BY created_at DESC
    LIMIT 25
  ) audit_row;

  RETURN jsonb_build_object(
    'kpis', jsonb_build_object(
      'total_businesses', v_total_businesses,
      'active_subscriptions', v_active_subs,
      'trial_subscriptions', v_trial_subs,
      'mrr_mad', v_mrr_mad,
      'total_customers', v_total_customers,
      'total_transactions', v_total_transactions
    ),
    'businesses', v_businesses,
    'recent_audits', v_recent_audits
  );
END;
$$;

-- 4. Super-Admin: Activate/Update Tenant Subscription & Business Status
CREATE OR REPLACE FUNCTION public.admin_update_business_subscription(
  p_business_id UUID,
  p_plan_code TEXT,
  p_subscription_status TEXT,
  p_business_status TEXT DEFAULT 'active'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan_id UUID;
BEGIN
  IF NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Forbidden: Super-Admin access required';
  END IF;

  SELECT id INTO v_plan_id FROM public.subscription_plans WHERE code = p_plan_code LIMIT 1;
  IF v_plan_id IS NULL THEN
    RAISE EXCEPTION 'Invalid plan code';
  END IF;

  UPDATE public.businesses
  SET status = p_business_status, updated_at = now()
  WHERE id = p_business_id;

  UPDATE public.subscriptions
  SET
    plan_id = v_plan_id,
    status = p_subscription_status,
    current_period_end = CASE WHEN p_subscription_status = 'active' THEN now() + INTERVAL '30 days' ELSE current_period_end END,
    updated_at = now()
  WHERE business_id = p_business_id;

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id, after_data)
  VALUES (
    p_business_id,
    auth.uid(),
    'super_admin',
    'admin_updated_tenant',
    'business',
    p_business_id::TEXT,
    jsonb_build_object('plan_code', p_plan_code, 'subscription_status', p_subscription_status, 'business_status', p_business_status)
  );

  RETURN jsonb_build_object('status', 'ok');
END;
$$;

-- Harden RPC permissions
REVOKE ALL ON FUNCTION public.manage_subscription_plan(UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.cancel_business_subscription(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_get_platform_overview() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_update_business_subscription(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.manage_subscription_plan(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_business_subscription(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_get_platform_overview() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_business_subscription(UUID, TEXT, TEXT, TEXT) TO authenticated;
