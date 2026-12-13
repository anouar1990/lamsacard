-- LamsaCard Phase 3: Strict Multi-Tenant Row Level Security + Auth Profile Trigger

-- Auto-create profile row when a new auth.users account is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone_e164)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.phone
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Tenant membership helpers (locked search_path)
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT is_super_admin FROM public.profiles WHERE id = auth.uid()),
    FALSE
  );
$$;

CREATE OR REPLACE FUNCTION public.auth_user_business_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT business_id
  FROM public.business_members
  WHERE user_id = auth.uid() AND status = 'active';
$$;

CREATE OR REPLACE FUNCTION public.auth_has_business_role(p_business_id UUID, p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_members
    WHERE business_id = p_business_id
      AND user_id = auth.uid()
      AND status = 'active'
      AND role = ANY(p_roles)
  );
$$;

-- Enable RLS on ALL 23 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_cashback_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_verifications ENABLE ROW LEVEL SECURITY;

-- 1. profiles
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND is_super_admin = (SELECT is_super_admin FROM public.profiles WHERE id = auth.uid()));

-- 2. subscription_plans (public catalog read)
CREATE POLICY "plans_select_public" ON public.subscription_plans
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR public.is_super_admin());

CREATE POLICY "plans_admin_write" ON public.subscription_plans
  FOR ALL TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- 3. businesses
CREATE POLICY "businesses_select_member" ON public.businesses
  FOR SELECT TO authenticated
  USING (id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "businesses_update_owner_manager" ON public.businesses
  FOR UPDATE TO authenticated
  USING (public.auth_has_business_role(id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(id, ARRAY['owner', 'manager']) OR public.is_super_admin());

-- 4. business_locations
CREATE POLICY "locations_select_member" ON public.business_locations
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "locations_write_owner_manager" ON public.business_locations
  FOR ALL TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

-- 5. business_members
CREATE POLICY "members_select_same_business" ON public.business_members
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "members_write_owner_manager" ON public.business_members
  FOR ALL TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

-- 6. subscriptions & invoices
CREATE POLICY "subscriptions_select_member" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "invoices_select_owner_manager" ON public.subscription_invoices
  FOR SELECT TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

-- 7. loyalty_programs & rewards
CREATE POLICY "programs_select_member" ON public.loyalty_programs
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "programs_write_owner_manager" ON public.loyalty_programs
  FOR ALL TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

CREATE POLICY "rewards_select_member" ON public.rewards
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "rewards_write_owner_manager" ON public.rewards
  FOR ALL TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

-- 8. customers, consents, cards, balances, transactions, redemptions (READ-ONLY for authenticated members; ALL mutations go through server-side RPCs!)
CREATE POLICY "customers_select_member" ON public.customers
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "consents_select_member" ON public.customer_consents
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "cards_select_member" ON public.loyalty_cards
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "points_select_member" ON public.customer_points
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "cashback_select_member" ON public.customer_cashback_balances
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "transactions_select_member" ON public.loyalty_transactions
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "redemptions_select_member" ON public.reward_redemptions
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

-- 9. staff_pins (no direct client reads of pin hashes! Managed strictly via RPC)
CREATE POLICY "staff_pins_deny_direct" ON public.staff_pins
  FOR SELECT TO authenticated
  USING (FALSE);

-- 10. marketing_campaigns, campaign_recipients, notification_logs, referral_codes
CREATE POLICY "campaigns_select_member" ON public.marketing_campaigns
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "campaigns_write_owner_manager" ON public.marketing_campaigns
  FOR ALL TO authenticated
  USING (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin())
  WITH CHECK (public.auth_has_business_role(business_id, ARRAY['owner', 'manager']) OR public.is_super_admin());

CREATE POLICY "campaign_recipients_select_member" ON public.campaign_recipients
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "notification_logs_select_member" ON public.notification_logs
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

CREATE POLICY "referral_codes_select_member" ON public.referral_codes
  FOR SELECT TO authenticated
  USING (business_id IN (SELECT public.auth_user_business_ids()) OR public.is_super_admin());

-- 11. audit_logs (read-only for owner/manager & super-admin; written only by server RPCs)
CREATE POLICY "audit_logs_select_owner_manager" ON public.audit_logs
  FOR SELECT TO authenticated
  USING (
    (business_id IS NOT NULL AND public.auth_has_business_role(business_id, ARRAY['owner', 'manager']))
    OR public.is_super_admin()
  );

-- 12. otp_verifications (completely private — only SECURITY DEFINER RPCs touch it)
CREATE POLICY "otp_deny_direct" ON public.otp_verifications
  FOR SELECT TO authenticated
  USING (FALSE);
