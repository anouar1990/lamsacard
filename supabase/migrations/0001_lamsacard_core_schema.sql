-- LamsaCard Phase 3: Core Multi-Tenant Schema (21 Core Tables + 2 Supporting Tables)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone_e164 TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'ar-MA' CHECK (preferred_locale IN ('ar-MA', 'fr', 'en')),
  is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. businesses (tenant root)
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'cafes',
  logo_url TEXT,
  primary_color TEXT NOT NULL DEFAULT '#17243B',
  accent_color TEXT NOT NULL DEFAULT '#F47A38',
  city TEXT NOT NULL DEFAULT 'الدار البيضاء',
  phone_e164 TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. business_locations
CREATE TABLE IF NOT EXISTS public.business_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  phone_e164 TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. business_members (RBAC)
CREATE TABLE IF NOT EXISTS public.business_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  location_id UUID REFERENCES public.business_locations(id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('owner', 'manager', 'staff')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, user_id)
);

-- 5. subscription_plans
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN ('starter', 'pro', 'business')),
  name_ar TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  price_monthly_mad NUMERIC(10, 2) NOT NULL CHECK (price_monthly_mad >= 0),
  price_yearly_mad NUMERIC(10, 2) NOT NULL CHECK (price_yearly_mad >= 0),
  max_locations INT NOT NULL DEFAULT 1 CHECK (max_locations > 0),
  max_programs INT NOT NULL DEFAULT 1 CHECK (max_programs > 0),
  max_staff INT NOT NULL DEFAULT 3 CHECK (max_staff > 0),
  features JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL UNIQUE REFERENCES public.businesses(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'grace_period', 'canceled')),
  billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
  provider TEXT NOT NULL DEFAULT 'manual',
  provider_customer_id TEXT,
  provider_subscription_id TEXT,
  trial_ends_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  current_period_end TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '14 days'),
  grace_ends_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Supporting Table A: subscription_invoices
CREATE TABLE IF NOT EXISTS public.subscription_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  subscription_id UUID NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  amount_mad NUMERIC(10, 2) NOT NULL CHECK (amount_mad >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'void')),
  provider_reference TEXT,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. loyalty_programs
CREATE TABLE IF NOT EXISTS public.loyalty_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('stamps', 'points', 'cashback')),
  name TEXT NOT NULL,
  description TEXT,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  card_design JSONB NOT NULL DEFAULT '{}'::jsonb,
  terms_text TEXT NOT NULL DEFAULT 'البطاقة صالحة داخل فروع المحل فقط وتخضع لقواعد البرنامج.',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. customers
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  phone_e164 TEXT NOT NULL,
  full_name TEXT NOT NULL,
  birth_date DATE,
  email TEXT,
  referral_code_used TEXT,
  first_visit_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_visit_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  total_visits INT NOT NULL DEFAULT 0 CHECK (total_visits >= 0),
  total_spent_mad NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_spent_mad >= 0),
  segment_tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, phone_e164)
);

-- 9. customer_consents (Law 09-08 / CNDP)
CREATE TABLE IF NOT EXISTS public.customer_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('loyalty_terms', 'whatsapp_marketing', 'sms_marketing', 'wallet_push')),
  granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'qr_web',
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (customer_id, consent_type)
);

-- 10. loyalty_cards
CREATE TABLE IF NOT EXISTS public.loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.loyalty_programs(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  public_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  current_stamps INT NOT NULL DEFAULT 0 CHECK (current_stamps >= 0),
  lifetime_stamps INT NOT NULL DEFAULT 0 CHECK (lifetime_stamps >= 0),
  last_stamp_at TIMESTAMPTZ,
  tier TEXT NOT NULL DEFAULT 'standard' CHECK (tier IN ('standard', 'silver', 'gold')),
  apple_pass_serial TEXT,
  google_pass_object_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (program_id, customer_id)
);

-- 11. customer_points
CREATE TABLE IF NOT EXISTS public.customer_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  card_id UUID NOT NULL UNIQUE REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  balance INT NOT NULL DEFAULT 0 CHECK (balance >= 0),
  lifetime_earned INT NOT NULL DEFAULT 0 CHECK (lifetime_earned >= 0),
  lifetime_redeemed INT NOT NULL DEFAULT 0 CHECK (lifetime_redeemed >= 0),
  next_expiry_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. customer_cashback_balances
CREATE TABLE IF NOT EXISTS public.customer_cashback_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  card_id UUID NOT NULL UNIQUE REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  balance_mad NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (balance_mad >= 0),
  lifetime_earned_mad NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (lifetime_earned_mad >= 0),
  lifetime_redeemed_mad NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (lifetime_redeemed_mad >= 0),
  next_expiry_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. rewards
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.loyalty_programs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cost_stamps INT CHECK (cost_stamps IS NULL OR cost_stamps > 0),
  cost_points INT CHECK (cost_points IS NULL OR cost_points > 0),
  min_cashback_mad NUMERIC(10, 2) CHECK (min_cashback_mad IS NULL OR min_cashback_mad > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. loyalty_transactions (immutable audit ledger)
CREATE TABLE IF NOT EXISTS public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  location_id UUID REFERENCES public.business_locations(id) ON DELETE SET NULL,
  program_id UUID NOT NULL REFERENCES public.loyalty_programs(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  staff_member_id UUID REFERENCES public.business_members(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (
    type IN (
      'stamp_add',
      'points_earn',
      'points_adjust',
      'cashback_earn',
      'reward_redeem',
      'cashback_redeem',
      'expiry'
    )
  ),
  delta_stamps INT NOT NULL DEFAULT 0,
  delta_points INT NOT NULL DEFAULT 0,
  delta_cashback_mad NUMERIC(10, 2) NOT NULL DEFAULT 0,
  purchase_amount_mad NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (purchase_amount_mad >= 0),
  idempotency_key TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, idempotency_key)
);

-- 15. reward_redemptions
CREATE TABLE IF NOT EXISTS public.reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  reward_id UUID REFERENCES public.rewards(id) ON DELETE SET NULL,
  transaction_id UUID REFERENCES public.loyalty_transactions(id) ON DELETE SET NULL,
  staff_member_id UUID REFERENCES public.business_members(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'redeemed' CHECK (status IN ('issued', 'redeemed', 'voided')),
  redeem_code TEXT NOT NULL DEFAULT upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8)),
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. staff_pins
CREATE TABLE IF NOT EXISTS public.staff_pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  member_id UUID NOT NULL UNIQUE REFERENCES public.business_members(id) ON DELETE CASCADE,
  pin_hash TEXT NOT NULL,
  failed_attempts INT NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  locked_until TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. marketing_campaigns
CREATE TABLE IF NOT EXISTS public.marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  template_type TEXT NOT NULL CHECK (
    template_type IN ('birthday', 'win_back', 'reward_reminder', 'welcome', 'referral', 'review_request', 'promo')
  ),
  name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (channel IN ('whatsapp', 'wallet_push', 'sms')),
  whatsapp_template_name TEXT,
  segment_filter JSONB NOT NULL DEFAULT '{}'::jsonb,
  trigger_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. campaign_recipients
CREATE TABLE IF NOT EXISTS public.campaign_recipients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES public.marketing_campaigns(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'read', 'failed', 'opted_out')),
  provider_message_id TEXT,
  sent_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, customer_id)
);

-- 19. notification_logs
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES public.marketing_campaigns(id) ON DELETE SET NULL,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'wallet_push', 'sms', 'email')),
  recipient_address TEXT,
  template_name TEXT,
  status TEXT NOT NULL DEFAULT 'queued',
  provider_response JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. referral_codes
CREATE TABLE IF NOT EXISTS public.referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  referrer_customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE DEFAULT upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8)),
  uses_count INT NOT NULL DEFAULT 0 CHECK (uses_count >= 0),
  max_uses INT NOT NULL DEFAULT 25 CHECK (max_uses > 0),
  reward_granted_count INT NOT NULL DEFAULT 0 CHECK (reward_granted_count >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  before_data JSONB,
  after_data JSONB,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Supporting Table B: otp_verifications
CREATE TABLE IF NOT EXISTS public.otp_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
  phone_e164 TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  expires_at TIMESTAMPTZ NOT NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Performance & Multi-Tenant Indexes
CREATE INDEX IF NOT EXISTS idx_businesses_owner ON public.businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_locations_business ON public.business_locations(business_id);
CREATE INDEX IF NOT EXISTS idx_members_user ON public.business_members(user_id);
CREATE INDEX IF NOT EXISTS idx_members_business ON public.business_members(business_id);
CREATE INDEX IF NOT EXISTS idx_programs_business ON public.loyalty_programs(business_id);
CREATE INDEX IF NOT EXISTS idx_customers_business_last_visit ON public.customers(business_id, last_visit_at DESC);
CREATE INDEX IF NOT EXISTS idx_cards_business ON public.loyalty_cards(business_id);
CREATE INDEX IF NOT EXISTS idx_cards_customer ON public.loyalty_cards(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_business_created ON public.loyalty_transactions(business_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_card ON public.loyalty_transactions(card_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_redemptions_business ON public.reward_redemptions(business_id, redeemed_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_business_created ON public.audit_logs(business_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_business_phone ON public.otp_verifications(business_id, phone_e164, created_at DESC);

-- Seed launch subscription plans (proposed launch prices)
INSERT INTO public.subscription_plans (code, name_ar, name_fr, price_monthly_mad, price_yearly_mad, max_locations, max_programs, max_staff, features)
VALUES
  ('starter', 'STARTER', 'Starter', 99.00, 990.00, 1, 1, 3, '{"crm": true, "scanner": true, "automation": false}'::jsonb),
  ('pro', 'PRO', 'Pro', 199.00, 1990.00, 3, 5, 10, '{"crm": true, "scanner": true, "automation": true, "whatsapp": true}'::jsonb),
  ('business', 'BUSINESS', 'Business', 399.00, 3990.00, 10, 20, 50, '{"crm": true, "scanner": true, "automation": true, "whatsapp": true, "priority_support": true}'::jsonb)
ON CONFLICT (code) DO NOTHING;
