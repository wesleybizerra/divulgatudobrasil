# Admin User Setup Procedure

## Overview
This document describes how to create the first admin user for the DivulgaTudoBrasil platform using the Supabase database.

## Prerequisites
- Access to Supabase Dashboard (SQL Editor)
- Supabase project URL and service role key (for API calls if needed)
- A registered user account that will become the admin

## Method 1: Using the `create_first_admin` RPC (Recommended)

### Step 1: Register a User
1. Go to the application at `https://your-domain.com`
2. Click "Registrar" and create an account with email/password
3. Verify the email if email confirmation is enabled
4. Note the user's UUID from the Supabase Dashboard > Authentication > Users

### Step 2: Run the Admin Creation RPC
In Supabase Dashboard > SQL Editor, run:

```sql
-- Replace 'USER_UUID_HERE' with the actual user UUID from step 1
SELECT create_first_admin('USER_UUID_HERE');
```

This RPC:
- Creates a user_roles entry with role='admin'
- Sets expires_at to NULL (no expiration = permanent admin)
- Updates profiles.is_admin = TRUE for consistency
- Returns the created admin record

### Step 3: Verify Admin Status
```sql
-- Check user_roles table
SELECT * FROM user_roles WHERE user_id = 'USER_UUID_HERE';

-- Check profiles table
SELECT id, email, is_admin FROM profiles WHERE id = 'USER_UUID_HERE';
```

Both should show the user as admin.

## Method 2: Direct SQL Insert (Alternative)

If the RPC is not available, run this SQL directly:

```sql
-- Replace 'USER_UUID_HERE' with the actual user UUID
INSERT INTO public.user_roles (user_id, role, expires_at)
VALUES ('USER_UUID_HERE', 'admin', NULL)
ON CONFLICT (user_id, role) DO UPDATE SET expires_at = NULL;

-- Sync profiles.is_admin
UPDATE public.profiles
SET is_admin = TRUE
WHERE id = 'USER_UUID_HERE';
```

## Method 3: Using Supabase CLI (For Automation)

```bash
# Create admin user via Supabase CLI
supabase db execute --file create_admin.sql
```

Where `create_admin.sql` contains:
```sql
SELECT create_first_admin('USER_UUID_HERE');
```

## Testing Admin Access

1. Log in to the application with the admin user
2. Navigate to `/admin` - should show the Admin Dashboard
3. Verify all admin pages are accessible:
   - `/admin` - Dashboard
   - `/admin/users` - User Management
   - `/admin/posts` - Post Moderation
   - `/admin/categories` - Category Management
   - `/admin/reports` - Report Resolution
   - `/admin/settings` - Site Settings

## Troubleshooting

### "is_admin() returns false"
- Check if the user_roles entry exists and has role='admin'
- Check if expires_at is NULL or in the future
- Verify profiles.is_admin = TRUE

### "RPC create_first_admin not found"
- Run the full migration script `SUPABASE_TESTES_ONLINE.sql` to create all RPCs
- Or manually create the function from the migration script

### "Admin pages redirect to home"
- Clear browser cookies/localStorage
- Log out and log back in
- Check browser console for errors

## Security Notes

- The `create_first_admin` RPC uses `SECURITY DEFINER` and checks the caller
- Only the first admin can be created via this RPC (it checks if any admin exists)
- Subsequent admins should be created via the Admin Users page (`/admin/users`)
- Admin status is checked via the `is_admin()` SECURITY DEFINER function
- All admin operations use RPCs (admin_moderate_post, admin_manage_user, etc.) - no direct table access

## Admin RPCs Available

| RPC | Description |
|-----|-------------|
| `admin_moderate_post` | Approve/reject/feature posts |
| `admin_moderate_comment` | Approve/reject comments |
| `admin_manage_user` | Ban/unban/change roles |
| `admin_resolve_report` | Resolve/dismiss reports |
| `admin_manage_category` | Create/update/delete categories |
| `admin_manage_tag` | Create/update/delete tags |
| `admin_manage_tag` | Create/update/delete tags |
| `is_admin` | Check if user is admin (used by AdminRoute) |
| `create_first_admin` | Create the first admin user |

## Verification Checklist

- [ ] User registered and email verified
- [ ] `create_first_admin` RPC executed successfully
- [ ] user_roles table shows role='admin', expires_at=NULL
- [ ] profiles table shows is_admin=TRUE
- [ ] Can access `/admin` dashboard
- [ ] Can access all admin sub-pages
- [ ] Admin actions work (ban user, moderate post, etc.)