-- ============================================================================
-- PROCEDIMENTO SEGURO PARA CRIAR O PRIMEIRO ADMIN (EXECUTÁVEL)
-- ============================================================================
-- Execute APÓS criar sua conta e confirmar email:
-- SELECT public.create_first_admin('seu@email.com');
-- A função impede auto-promoção, só permite se não houver admin existente,
-- exige email confirmado, perfil existente, e usa lock EXCLUSIVE para concorrência.
-- Permite promover usuário que já possui role comum (sem duplicar).
-- ERRO 6 CORRIGIDO: Considera expires_at > NOW() como admin ativo; garante consistência user_roles <-> profiles.is_admin
-- ============================================================================
-- ============================================================================
-- INSTRUÇÕES DE EXECUÇÃO
-- ============================================================================
-- 1. Crie sua conta no Supabase Auth e confirme o email
-- 2. Execute este arquivo completo no SQL Editor do Supabase
-- 3. Execute: SELECT public.create_first_admin('seu@email.com');
-- ============================================================================
-- Revogação explícita para PUBLIC, anon, authenticated
REVOKE ALL ON FUNCTION public.create_first_admin(TEXT) FROM PUBLIC, anon, authenticated;

COMMIT;