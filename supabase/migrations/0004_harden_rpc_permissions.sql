-- Harden SECURITY DEFINER RPC execute permissions (revoke default PUBLIC/anon execute on internal/auth-only functions)
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.auth_user_business_ids() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.auth_has_business_role(UUID, TEXT[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_business_onboarding(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.staff_process_loyalty_action(UUID, TEXT, TEXT, TEXT, TEXT, NUMERIC, NUMERIC, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.manage_staff_pin(UUID, UUID, TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.auth_user_business_ids() TO authenticated;
GRANT EXECUTE ON FUNCTION public.auth_has_business_role(UUID, TEXT[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_business_onboarding(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.staff_process_loyalty_action(UUID, TEXT, TEXT, TEXT, TEXT, NUMERIC, NUMERIC, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manage_staff_pin(UUID, UUID, TEXT) TO authenticated;
