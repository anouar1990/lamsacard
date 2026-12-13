-- LamsaCard Phase 3: Atomic Server-Side Loyalty Engine, Onboarding & Customer Portal RPCs

-- 1. Guided Business Onboarding (Atomic)
CREATE OR REPLACE FUNCTION public.create_business_onboarding(
  p_business_name TEXT,
  p_slug TEXT,
  p_category TEXT,
  p_city TEXT,
  p_primary_color TEXT,
  p_accent_color TEXT,
  p_program_type TEXT,
  p_program_name TEXT,
  p_reward_title TEXT,
  p_program_config JSONB,
  p_owner_pin TEXT,
  p_plan_code TEXT DEFAULT 'pro'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_business_id UUID;
  v_location_id UUID;
  v_member_id UUID;
  v_program_id UUID;
  v_plan_id UUID;
  v_clean_slug TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_owner_pin !~ '^[0-9]{4,6}$' THEN
    RAISE EXCEPTION 'Staff PIN must be 4 to 6 digits';
  END IF;

  -- Ensure profile exists
  INSERT INTO public.profiles (id) VALUES (v_user_id) ON CONFLICT (id) DO NOTHING;

  v_clean_slug := lower(regexp_replace(trim(p_slug), '[^a-z0-9-]+', '-', 'g'));
  IF length(v_clean_slug) < 3 THEN
    v_clean_slug := 'shop-' || substr(encode(gen_random_bytes(4), 'hex'), 1, 8);
  END IF;

  -- Make slug unique if taken
  IF EXISTS (SELECT 1 FROM public.businesses WHERE slug = v_clean_slug) THEN
    v_clean_slug := v_clean_slug || '-' || substr(encode(gen_random_bytes(2), 'hex'), 1, 4);
  END IF;

  INSERT INTO public.businesses (
    slug, name, category, city, primary_color, accent_color, owner_id
  )
  VALUES (
    v_clean_slug,
    trim(p_business_name),
    COALESCE(NULLIF(trim(p_category), ''), 'cafes'),
    COALESCE(NULLIF(trim(p_city), ''), 'الدار البيضاء'),
    COALESCE(NULLIF(trim(p_primary_color), ''), '#17243B'),
    COALESCE(NULLIF(trim(p_accent_color), ''), '#F47A38'),
    v_user_id
  )
  RETURNING id INTO v_business_id;

  INSERT INTO public.business_locations (business_id, name, city, is_primary)
  VALUES (v_business_id, trim(p_business_name) || ' - الفرع الرئيسي', COALESCE(NULLIF(trim(p_city), ''), 'الدار البيضاء'), TRUE)
  RETURNING id INTO v_location_id;

  INSERT INTO public.business_members (business_id, user_id, location_id, role, status)
  VALUES (v_business_id, v_user_id, v_location_id, 'owner', 'active')
  RETURNING id INTO v_member_id;

  INSERT INTO public.staff_pins (business_id, member_id, pin_hash)
  VALUES (v_business_id, v_member_id, crypt(p_owner_pin, gen_salt('bf', 10)));

  SELECT id INTO v_plan_id FROM public.subscription_plans WHERE code = COALESCE(p_plan_code, 'pro') LIMIT 1;
  IF v_plan_id IS NULL THEN
    SELECT id INTO v_plan_id FROM public.subscription_plans WHERE code = 'starter' LIMIT 1;
  END IF;

  INSERT INTO public.subscriptions (business_id, plan_id, status, billing_cycle, trial_ends_at, current_period_end)
  VALUES (v_business_id, v_plan_id, 'trialing', 'monthly', now() + INTERVAL '14 days', now() + INTERVAL '14 days');

  INSERT INTO public.loyalty_programs (business_id, type, name, config, card_design)
  VALUES (
    v_business_id,
    p_program_type,
    COALESCE(NULLIF(trim(p_program_name), ''), 'برنامج وفاء ' || trim(p_business_name)),
    COALESCE(p_program_config, '{}'::jsonb),
    jsonb_build_object(
      'primary_color', COALESCE(NULLIF(trim(p_primary_color), ''), '#17243B'),
      'accent_color', COALESCE(NULLIF(trim(p_accent_color), ''), '#F47A38'),
      'reward_title', COALESCE(NULLIF(trim(p_reward_title), ''), 'هدية مجانية')
    )
  )
  RETURNING id INTO v_program_id;

  INSERT INTO public.rewards (business_id, program_id, title, cost_stamps, cost_points, min_cashback_mad)
  VALUES (
    v_business_id,
    v_program_id,
    COALESCE(NULLIF(trim(p_reward_title), ''), 'هدية مجانية'),
    CASE WHEN p_program_type = 'stamps' THEN COALESCE((p_program_config->>'stamps_target')::INT, 8) ELSE NULL END,
    CASE WHEN p_program_type = 'points' THEN COALESCE((p_program_config->>'points_target')::INT, 100) ELSE NULL END,
    CASE WHEN p_program_type = 'cashback' THEN COALESCE((p_program_config->>'min_redeem_mad')::NUMERIC, 20) ELSE NULL END
  );

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id, after_data)
  VALUES (
    v_business_id,
    v_user_id,
    'owner',
    'business_onboarded',
    'business',
    v_business_id::TEXT,
    jsonb_build_object('slug', v_clean_slug, 'program_type', p_program_type)
  );

  RETURN jsonb_build_object(
    'business_id', v_business_id,
    'slug', v_clean_slug,
    'program_id', v_program_id,
    'location_id', v_location_id
  );
END;
$$;

-- 2. Public Business Join Info (Safe read for /c/[slug])
CREATE OR REPLACE FUNCTION public.get_public_business_join_info(p_slug TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_business RECORD;
  v_program RECORD;
  v_reward RECORD;
BEGIN
  SELECT id, slug, name, category, city, logo_url, primary_color, accent_color
  INTO v_business
  FROM public.businesses
  WHERE slug = lower(trim(p_slug)) AND status = 'active'
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT id, type, name, description, config, card_design, terms_text
  INTO v_program
  FROM public.loyalty_programs
  WHERE business_id = v_business.id AND is_active = TRUE
  ORDER BY created_at ASC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT id, title, cost_stamps, cost_points, min_cashback_mad
  INTO v_reward
  FROM public.rewards
  WHERE program_id = v_program.id AND is_active = TRUE
  ORDER BY sort_order ASC, created_at ASC
  LIMIT 1;

  RETURN jsonb_build_object(
    'business', to_jsonb(v_business),
    'program', to_jsonb(v_program),
    'reward', to_jsonb(v_reward)
  );
END;
$$;

-- 3. Request Customer OTP (Rate-limited, hashed)
CREATE OR REPLACE FUNCTION public.request_customer_otp(
  p_business_slug TEXT,
  p_phone_e164 TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_business_id UUID;
  v_recent_count INT;
  v_code TEXT;
  v_otp_id UUID;
BEGIN
  SELECT id INTO v_business_id
  FROM public.businesses
  WHERE slug = lower(trim(p_business_slug)) AND status = 'active'
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found';
  END IF;

  IF p_phone_e164 !~ '^\+212[5-7][0-9]{8}$' THEN
    RAISE EXCEPTION 'Invalid Moroccan phone number format (+212XXXXXXXXX)';
  END IF;

  SELECT COUNT(*) INTO v_recent_count
  FROM public.otp_verifications
  WHERE business_id = v_business_id
    AND phone_e164 = p_phone_e164
    AND created_at > (now() - INTERVAL '1 hour');

  IF v_recent_count >= 5 THEN
    RAISE EXCEPTION 'Too many OTP requests. Please try again later.';
  END IF;

  v_code := lpad((floor(random() * 900000) + 100000)::INT::TEXT, 6, '0');

  INSERT INTO public.otp_verifications (business_id, phone_e164, code_hash, expires_at)
  VALUES (v_business_id, p_phone_e164, crypt(v_code, gen_salt('bf', 8)), now() + INTERVAL '5 minutes')
  RETURNING id INTO v_otp_id;

  -- Note: test_code is returned ONLY to enable end-to-end verification before SMS gateway credentials are connected
  RETURN jsonb_build_object(
    'otp_id', v_otp_id,
    'expires_in_seconds', 300,
    'test_code', v_code
  );
END;
$$;

-- 4. Verify OTP & Join Loyalty Program (Separate Law 09-08 Consents)
CREATE OR REPLACE FUNCTION public.verify_customer_otp_and_join(
  p_business_slug TEXT,
  p_phone_e164 TEXT,
  p_code TEXT,
  p_full_name TEXT,
  p_loyalty_terms_accepted BOOLEAN,
  p_marketing_opt_in BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_business_id UUID;
  v_program RECORD;
  v_otp RECORD;
  v_customer_id UUID;
  v_card RECORD;
BEGIN
  IF NOT COALESCE(p_loyalty_terms_accepted, FALSE) THEN
    RAISE EXCEPTION 'Loyalty program terms must be accepted';
  END IF;

  SELECT id INTO v_business_id
  FROM public.businesses
  WHERE slug = lower(trim(p_business_slug)) AND status = 'active'
  LIMIT 1;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'Business not found';
  END IF;

  SELECT * INTO v_otp
  FROM public.otp_verifications
  WHERE business_id = v_business_id
    AND phone_e164 = p_phone_e164
    AND verified_at IS NULL
    AND expires_at > now()
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'OTP expired or not found';
  END IF;

  IF v_otp.attempts >= 5 THEN
    RAISE EXCEPTION 'Too many invalid OTP attempts';
  END IF;

  IF crypt(trim(p_code), v_otp.code_hash) <> v_otp.code_hash THEN
    UPDATE public.otp_verifications SET attempts = attempts + 1 WHERE id = v_otp.id;
    RAISE EXCEPTION 'Invalid OTP code';
  END IF;

  UPDATE public.otp_verifications SET verified_at = now() WHERE id = v_otp.id;

  SELECT id, type INTO v_program
  FROM public.loyalty_programs
  WHERE business_id = v_business_id AND is_active = TRUE
  ORDER BY created_at ASC
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No active loyalty program found';
  END IF;

  INSERT INTO public.customers (business_id, phone_e164, full_name, total_visits)
  VALUES (v_business_id, p_phone_e164, COALESCE(NULLIF(trim(p_full_name), ''), 'زبون لمسة كارد'), 0)
  ON CONFLICT (business_id, phone_e164)
  DO UPDATE SET
    full_name = COALESCE(NULLIF(trim(EXCLUDED.full_name), ''), public.customers.full_name),
    updated_at = now()
  RETURNING id INTO v_customer_id;

  -- Record required loyalty terms consent
  INSERT INTO public.customer_consents (business_id, customer_id, consent_type, granted, granted_at, revoked_at)
  VALUES (v_business_id, v_customer_id, 'loyalty_terms', TRUE, now(), NULL)
  ON CONFLICT (customer_id, consent_type)
  DO UPDATE SET granted = TRUE, granted_at = now(), revoked_at = NULL;

  -- Record separate optional marketing consent (Law 09-08)
  INSERT INTO public.customer_consents (business_id, customer_id, consent_type, granted, granted_at, revoked_at)
  VALUES (
    v_business_id,
    v_customer_id,
    'whatsapp_marketing',
    COALESCE(p_marketing_opt_in, FALSE),
    CASE WHEN COALESCE(p_marketing_opt_in, FALSE) THEN now() ELSE NULL END,
    CASE WHEN COALESCE(p_marketing_opt_in, FALSE) THEN NULL ELSE now() END
  )
  ON CONFLICT (customer_id, consent_type)
  DO UPDATE SET
    granted = EXCLUDED.granted,
    granted_at = CASE WHEN EXCLUDED.granted THEN now() ELSE public.customer_consents.granted_at END,
    revoked_at = CASE WHEN EXCLUDED.granted THEN NULL ELSE now() END;

  -- Issue or fetch loyalty card
  INSERT INTO public.loyalty_cards (business_id, program_id, customer_id)
  VALUES (v_business_id, v_program.id, v_customer_id)
  ON CONFLICT (program_id, customer_id) DO NOTHING;

  SELECT * INTO v_card
  FROM public.loyalty_cards
  WHERE program_id = v_program.id AND customer_id = v_customer_id
  LIMIT 1;

  INSERT INTO public.customer_points (business_id, card_id, customer_id)
  VALUES (v_business_id, v_card.id, v_customer_id)
  ON CONFLICT (card_id) DO NOTHING;

  INSERT INTO public.customer_cashback_balances (business_id, card_id, customer_id)
  VALUES (v_business_id, v_card.id, v_customer_id)
  ON CONFLICT (card_id) DO NOTHING;

  RETURN jsonb_build_object(
    'card_id', v_card.id,
    'public_token', v_card.public_token,
    'customer_id', v_customer_id
  );
END;
$$;

-- 5. Get Public Digital Loyalty Card by 256-bit public_token
CREATE OR REPLACE FUNCTION public.get_public_loyalty_card(p_public_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_card RECORD;
  v_business RECORD;
  v_program RECORD;
  v_customer RECORD;
  v_points RECORD;
  v_cashback RECORD;
  v_marketing_opt_in BOOLEAN;
  v_rewards JSONB;
  v_recent_tx JSONB;
BEGIN
  SELECT * INTO v_card
  FROM public.loyalty_cards
  WHERE public_token = trim(p_public_token)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT id, slug, name, category, city, logo_url, primary_color, accent_color
  INTO v_business
  FROM public.businesses WHERE id = v_card.business_id;

  SELECT id, type, name, description, config, card_design, terms_text
  INTO v_program
  FROM public.loyalty_programs WHERE id = v_card.program_id;

  SELECT id, full_name, total_visits, last_visit_at
  INTO v_customer
  FROM public.customers WHERE id = v_card.customer_id;

  SELECT balance, lifetime_earned, lifetime_redeemed
  INTO v_points
  FROM public.customer_points WHERE card_id = v_card.id;

  SELECT balance_mad, lifetime_earned_mad, lifetime_redeemed_mad
  INTO v_cashback
  FROM public.customer_cashback_balances WHERE card_id = v_card.id;

  SELECT COALESCE(granted, FALSE) INTO v_marketing_opt_in
  FROM public.customer_consents
  WHERE customer_id = v_card.customer_id AND consent_type = 'whatsapp_marketing'
  LIMIT 1;

  SELECT COALESCE(jsonb_agg(to_jsonb(r) ORDER BY r.sort_order, r.created_at), '[]'::jsonb)
  INTO v_rewards
  FROM public.rewards r
  WHERE r.program_id = v_program.id AND r.is_active = TRUE;

  SELECT COALESCE(jsonb_agg(tx_row), '[]'::jsonb)
  INTO v_recent_tx
  FROM (
    SELECT id, type, delta_stamps, delta_points, delta_cashback_mad, purchase_amount_mad, created_at
    FROM public.loyalty_transactions
    WHERE card_id = v_card.id
    ORDER BY created_at DESC
    LIMIT 10
  ) tx_row;

  RETURN jsonb_build_object(
    'card', to_jsonb(v_card),
    'business', to_jsonb(v_business),
    'program', to_jsonb(v_program),
    'customer', to_jsonb(v_customer),
    'points', COALESCE(to_jsonb(v_points), '{"balance": 0, "lifetime_earned": 0, "lifetime_redeemed": 0}'::jsonb),
    'cashback', COALESCE(to_jsonb(v_cashback), '{"balance_mad": 0, "lifetime_earned_mad": 0, "lifetime_redeemed_mad": 0}'::jsonb),
    'marketing_opt_in', COALESCE(v_marketing_opt_in, FALSE),
    'rewards', v_rewards,
    'recent_transactions', v_recent_tx
  );
END;
$$;

-- 6. Customer Law 09-08 Marketing Opt-in / Opt-out Toggle
CREATE OR REPLACE FUNCTION public.update_customer_marketing_consent(
  p_public_token TEXT,
  p_granted BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_card RECORD;
BEGIN
  SELECT business_id, customer_id INTO v_card
  FROM public.loyalty_cards
  WHERE public_token = trim(p_public_token)
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Card not found';
  END IF;

  INSERT INTO public.customer_consents (business_id, customer_id, consent_type, granted, granted_at, revoked_at)
  VALUES (
    v_card.business_id,
    v_card.customer_id,
    'whatsapp_marketing',
    p_granted,
    CASE WHEN p_granted THEN now() ELSE NULL END,
    CASE WHEN p_granted THEN NULL ELSE now() END
  )
  ON CONFLICT (customer_id, consent_type)
  DO UPDATE SET
    granted = p_granted,
    granted_at = CASE WHEN p_granted THEN now() ELSE public.customer_consents.granted_at END,
    revoked_at = CASE WHEN p_granted THEN NULL ELSE now() END;

  RETURN jsonb_build_object('marketing_opt_in', p_granted);
END;
$$;

-- 7. Server-Side Atomic Loyalty Engine (Stamps, Points, Cashback, Redemptions + PIN + Anti-Fraud)
CREATE OR REPLACE FUNCTION public.staff_process_loyalty_action(
  p_business_id UUID,
  p_card_token TEXT,
  p_staff_pin TEXT,
  p_action TEXT,
  p_idempotency_key TEXT,
  p_purchase_amount_mad NUMERIC DEFAULT 0,
  p_redeem_amount_mad NUMERIC DEFAULT 0,
  p_reward_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_member RECORD;
  v_pin RECORD;
  v_existing_tx RECORD;
  v_card RECORD;
  v_program RECORD;
  v_points RECORD;
  v_cashback RECORD;
  v_reward RECORD;
  v_tx_id UUID;
  v_cooldown_mins INT;
  v_stamps_target INT;
  v_mad_per_point NUMERIC;
  v_points_earned INT := 0;
  v_cashback_pct NUMERIC;
  v_cashback_earned NUMERIC(10,2) := 0;
  v_min_redeem_mad NUMERIC;
  v_new_tier TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Verify active business membership
  SELECT * INTO v_member
  FROM public.business_members
  WHERE business_id = p_business_id AND user_id = v_user_id AND status = 'active'
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unauthorized: not a member of this business';
  END IF;

  -- Verify Staff PIN with brute-force lockout
  SELECT * INTO v_pin
  FROM public.staff_pins
  WHERE business_id = p_business_id AND member_id = v_member.id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Staff PIN not configured for this account';
  END IF;

  IF v_pin.locked_until IS NOT NULL AND v_pin.locked_until > now() THEN
    RAISE EXCEPTION 'Staff PIN temporarily locked due to failed attempts';
  END IF;

  IF crypt(trim(p_staff_pin), v_pin.pin_hash) <> v_pin.pin_hash THEN
    UPDATE public.staff_pins
    SET
      failed_attempts = failed_attempts + 1,
      locked_until = CASE WHEN failed_attempts + 1 >= 5 THEN now() + INTERVAL '15 minutes' ELSE NULL END,
      updated_at = now()
    WHERE id = v_pin.id;

    INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id, after_data)
    VALUES (p_business_id, v_user_id, v_member.role, 'staff_pin_failed', 'staff_pin', v_member.id::TEXT, jsonb_build_object('action', p_action));

    RAISE EXCEPTION 'Invalid Staff PIN';
  END IF;

  UPDATE public.staff_pins
  SET failed_attempts = 0, locked_until = NULL, last_used_at = now(), updated_at = now()
  WHERE id = v_pin.id;

  -- Idempotency check (prevent duplicate transactions)
  SELECT * INTO v_existing_tx
  FROM public.loyalty_transactions
  WHERE business_id = p_business_id AND idempotency_key = p_idempotency_key
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('status', 'duplicate_ignored', 'transaction_id', v_existing_tx.id);
  END IF;

  -- Lock loyalty card row
  SELECT * INTO v_card
  FROM public.loyalty_cards
  WHERE business_id = p_business_id AND public_token = trim(p_card_token) AND status = 'active'
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Active loyalty card not found for this business';
  END IF;

  SELECT * INTO v_program
  FROM public.loyalty_programs
  WHERE id = v_card.program_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Loyalty program is inactive';
  END IF;

  -- Execute action
  IF p_action = 'stamp_add' THEN
    IF v_program.type <> 'stamps' THEN
      RAISE EXCEPTION 'This program does not use stamps';
    END IF;

    v_cooldown_mins := COALESCE((v_program.config->>'min_stamp_interval_minutes')::INT, 15);
    IF v_card.last_stamp_at IS NOT NULL AND v_card.last_stamp_at > (now() - make_interval(mins => v_cooldown_mins)) THEN
      RAISE EXCEPTION 'Anti-fraud cooldown active: wait before adding another stamp';
    END IF;

    UPDATE public.loyalty_cards
    SET current_stamps = current_stamps + 1, lifetime_stamps = lifetime_stamps + 1, last_stamp_at = now(), updated_at = now()
    WHERE id = v_card.id;

    UPDATE public.customers
    SET total_visits = total_visits + 1, last_visit_at = now(), updated_at = now()
    WHERE id = v_card.customer_id;

    INSERT INTO public.loyalty_transactions (
      business_id, location_id, program_id, card_id, customer_id, staff_member_id,
      type, delta_stamps, purchase_amount_mad, idempotency_key
    )
    VALUES (
      p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
      'stamp_add', 1, GREATEST(COALESCE(p_purchase_amount_mad, 0), 0), p_idempotency_key
    )
    RETURNING id INTO v_tx_id;

  ELSIF p_action = 'points_earn' THEN
    IF v_program.type <> 'points' THEN
      RAISE EXCEPTION 'This program does not use points';
    END IF;
    IF COALESCE(p_purchase_amount_mad, 0) <= 0 THEN
      RAISE EXCEPTION 'Purchase amount must be greater than 0 MAD';
    END IF;

    v_mad_per_point := GREATEST(COALESCE((v_program.config->>'mad_per_point')::NUMERIC, 10), 1);
    v_points_earned := floor(p_purchase_amount_mad / v_mad_per_point)::INT;
    IF v_points_earned <= 0 THEN
      RAISE EXCEPTION 'Purchase amount is too low to earn points';
    END IF;

    INSERT INTO public.customer_points (business_id, card_id, customer_id)
    VALUES (p_business_id, v_card.id, v_card.customer_id)
    ON CONFLICT (card_id) DO NOTHING;

    UPDATE public.customer_points
    SET balance = balance + v_points_earned, lifetime_earned = lifetime_earned + v_points_earned, updated_at = now()
    WHERE card_id = v_card.id
    RETURNING * INTO v_points;

    v_new_tier := CASE
      WHEN v_points.lifetime_earned >= COALESCE((v_program.config->>'gold_threshold')::INT, 1000) THEN 'gold'
      WHEN v_points.lifetime_earned >= COALESCE((v_program.config->>'silver_threshold')::INT, 300) THEN 'silver'
      ELSE 'standard'
    END;

    UPDATE public.loyalty_cards SET tier = v_new_tier, updated_at = now() WHERE id = v_card.id;
    UPDATE public.customers
    SET total_visits = total_visits + 1, total_spent_mad = total_spent_mad + p_purchase_amount_mad, last_visit_at = now(), updated_at = now()
    WHERE id = v_card.customer_id;

    INSERT INTO public.loyalty_transactions (
      business_id, location_id, program_id, card_id, customer_id, staff_member_id,
      type, delta_points, purchase_amount_mad, idempotency_key
    )
    VALUES (
      p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
      'points_earn', v_points_earned, p_purchase_amount_mad, p_idempotency_key
    )
    RETURNING id INTO v_tx_id;

  ELSIF p_action = 'cashback_earn' THEN
    IF v_program.type <> 'cashback' THEN
      RAISE EXCEPTION 'This program does not use cashback';
    END IF;
    IF COALESCE(p_purchase_amount_mad, 0) <= 0 THEN
      RAISE EXCEPTION 'Purchase amount must be greater than 0 MAD';
    END IF;

    v_cashback_pct := GREATEST(COALESCE((v_program.config->>'cashback_percent')::NUMERIC, 5), 0.5);
    v_cashback_earned := round((p_purchase_amount_mad * v_cashback_pct / 100.0)::NUMERIC, 2);

    INSERT INTO public.customer_cashback_balances (business_id, card_id, customer_id)
    VALUES (p_business_id, v_card.id, v_card.customer_id)
    ON CONFLICT (card_id) DO NOTHING;

    UPDATE public.customer_cashback_balances
    SET balance_mad = balance_mad + v_cashback_earned, lifetime_earned_mad = lifetime_earned_mad + v_cashback_earned, updated_at = now()
    WHERE card_id = v_card.id;

    UPDATE public.customers
    SET total_visits = total_visits + 1, total_spent_mad = total_spent_mad + p_purchase_amount_mad, last_visit_at = now(), updated_at = now()
    WHERE id = v_card.customer_id;

    INSERT INTO public.loyalty_transactions (
      business_id, location_id, program_id, card_id, customer_id, staff_member_id,
      type, delta_cashback_mad, purchase_amount_mad, idempotency_key
    )
    VALUES (
      p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
      'cashback_earn', v_cashback_earned, p_purchase_amount_mad, p_idempotency_key
    )
    RETURNING id INTO v_tx_id;

  ELSIF p_action = 'reward_redeem' THEN
    IF v_program.type = 'stamps' THEN
      v_stamps_target := COALESCE((v_program.config->>'stamps_target')::INT, 8);
      IF p_reward_id IS NOT NULL THEN
        SELECT * INTO v_reward FROM public.rewards WHERE id = p_reward_id AND program_id = v_program.id AND is_active = TRUE;
        IF FOUND AND v_reward.cost_stamps IS NOT NULL THEN
          v_stamps_target := v_reward.cost_stamps;
        END IF;
      END IF;
      IF v_card.current_stamps < v_stamps_target THEN
        RAISE EXCEPTION 'Insufficient stamps to redeem reward';
      END IF;
      UPDATE public.loyalty_cards SET current_stamps = current_stamps - v_stamps_target, updated_at = now() WHERE id = v_card.id;
      INSERT INTO public.loyalty_transactions (
        business_id, location_id, program_id, card_id, customer_id, staff_member_id,
        type, delta_stamps, idempotency_key
      )
      VALUES (
        p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
        'reward_redeem', -v_stamps_target, p_idempotency_key
      )
      RETURNING id INTO v_tx_id;

    ELSIF v_program.type = 'points' THEN
      SELECT * INTO v_points FROM public.customer_points WHERE card_id = v_card.id FOR UPDATE;
      SELECT * INTO v_reward FROM public.rewards WHERE program_id = v_program.id AND is_active = TRUE AND (p_reward_id IS NULL OR id = p_reward_id) ORDER BY sort_order LIMIT 1;
      IF NOT FOUND OR v_reward.cost_points IS NULL THEN
        RAISE EXCEPTION 'No active points reward found';
      END IF;
      IF COALESCE(v_points.balance, 0) < v_reward.cost_points THEN
        RAISE EXCEPTION 'Insufficient points balance';
      END IF;
      UPDATE public.customer_points
      SET balance = balance - v_reward.cost_points, lifetime_redeemed = lifetime_redeemed + v_reward.cost_points, updated_at = now()
      WHERE card_id = v_card.id;
      INSERT INTO public.loyalty_transactions (
        business_id, location_id, program_id, card_id, customer_id, staff_member_id,
        type, delta_points, idempotency_key
      )
      VALUES (
        p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
        'reward_redeem', -v_reward.cost_points, p_idempotency_key
      )
      RETURNING id INTO v_tx_id;

    ELSIF v_program.type = 'cashback' THEN
      SELECT * INTO v_cashback FROM public.customer_cashback_balances WHERE card_id = v_card.id FOR UPDATE;
      v_min_redeem_mad := COALESCE((v_program.config->>'min_redeem_mad')::NUMERIC, 20);
      IF COALESCE(p_redeem_amount_mad, 0) < v_min_redeem_mad THEN
        RAISE EXCEPTION 'Redemption amount is below minimum threshold';
      END IF;
      IF COALESCE(v_cashback.balance_mad, 0) < p_redeem_amount_mad THEN
        RAISE EXCEPTION 'Insufficient cashback balance';
      END IF;
      UPDATE public.customer_cashback_balances
      SET balance_mad = balance_mad - p_redeem_amount_mad, lifetime_redeemed_mad = lifetime_redeemed_mad + p_redeem_amount_mad, updated_at = now()
      WHERE card_id = v_card.id;
      INSERT INTO public.loyalty_transactions (
        business_id, location_id, program_id, card_id, customer_id, staff_member_id,
        type, delta_cashback_mad, idempotency_key
      )
      VALUES (
        p_business_id, v_member.location_id, v_program.id, v_card.id, v_card.customer_id, v_member.id,
        'cashback_redeem', -p_redeem_amount_mad, p_idempotency_key
      )
      RETURNING id INTO v_tx_id;
    END IF;

    INSERT INTO public.reward_redemptions (business_id, card_id, customer_id, reward_id, transaction_id, staff_member_id)
    VALUES (p_business_id, v_card.id, v_card.customer_id, p_reward_id, v_tx_id, v_member.id);
  ELSE
    RAISE EXCEPTION 'Unsupported loyalty action: %', p_action;
  END IF;

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id, after_data)
  VALUES (
    p_business_id, v_user_id, v_member.role, p_action, 'loyalty_transaction', v_tx_id::TEXT,
    jsonb_build_object('card_id', v_card.id, 'purchase_amount_mad', p_purchase_amount_mad)
  );

  RETURN jsonb_build_object(
    'status', 'ok',
    'transaction_id', v_tx_id,
    'card', public.get_public_loyalty_card(v_card.public_token)
  );
END;
$$;

-- 8. Owner/Manager Staff PIN Management
CREATE OR REPLACE FUNCTION public.manage_staff_pin(
  p_business_id UUID,
  p_member_id UUID,
  p_pin TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT public.auth_has_business_role(p_business_id, ARRAY['owner', 'manager']) THEN
    RAISE EXCEPTION 'Only owners or managers can set staff PINs';
  END IF;

  IF p_pin !~ '^[0-9]{4,6}$' THEN
    RAISE EXCEPTION 'PIN must be 4 to 6 digits';
  END IF;

  INSERT INTO public.staff_pins (business_id, member_id, pin_hash, failed_attempts, locked_until)
  VALUES (p_business_id, p_member_id, crypt(p_pin, gen_salt('bf', 10)), 0, NULL)
  ON CONFLICT (member_id)
  DO UPDATE SET
    pin_hash = EXCLUDED.pin_hash,
    failed_attempts = 0,
    locked_until = NULL,
    updated_at = now();

  INSERT INTO public.audit_logs (business_id, actor_user_id, actor_role, action, entity_type, entity_id)
  VALUES (p_business_id, v_user_id, 'owner', 'staff_pin_updated', 'business_member', p_member_id::TEXT);

  RETURN jsonb_build_object('status', 'ok');
END;
$$;

-- Restrict RPC execute permissions cleanly
GRANT EXECUTE ON FUNCTION public.create_business_onboarding TO authenticated;
GRANT EXECUTE ON FUNCTION public.staff_process_loyalty_action TO authenticated;
GRANT EXECUTE ON FUNCTION public.manage_staff_pin TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_business_join_info TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.request_customer_otp TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_customer_otp_and_join TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_loyalty_card TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_customer_marketing_consent TO anon, authenticated;
