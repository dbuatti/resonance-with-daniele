-- Let admins fully remove a member: profile AND login account.
--
-- The admin UI previously only deleted the public.profiles row, which
-- left the Supabase auth user alive (they could sign back in).
-- This function deletes the auth.users row, which cascades to
-- profiles and every other table that references auth.users.
--
-- Guards:
--   * Caller must be a signed in admin (profiles.is_admin), or the
--     service_role key (server side maintenance).
--   * You cannot delete your own account through this function.
--
-- Run this in the Supabase SQL editor for project xefifvztgeiuvzibiltj.
-- Safe to re-run.

CREATE OR REPLACE FUNCTION public.admin_delete_member(target_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  -- Caller check: signed in admin, or service_role.
  IF coalesce(auth.role(), 'anon') <> 'service_role' THEN
    IF auth.uid() IS NULL OR NOT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND is_admin = true
    ) THEN
      RAISE EXCEPTION 'Only admins can remove members';
    END IF;
  END IF;

  -- Self lockout guard.
  IF auth.uid() IS NOT NULL AND target_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot remove your own account';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = target_id) THEN
    RAISE EXCEPTION 'Member not found';
  END IF;

  DELETE FROM auth.users WHERE id = target_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_member(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_member(uuid) TO authenticated, service_role;
