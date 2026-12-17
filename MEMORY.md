---
name: supabase_migrations_run
description: Run SQL migrations in Supabase dashboard to enable data persistence
---
The SQL migration file exists at `C:\Users\itayy\habit-hero\supabase\20240101_initial_schema.sql` containing:

1. **user_profiles table** - with RLS policies for users to view/update their own profiles
2. **friend_requests table** - for managing friend connections
3. **challenges table** - for habit challenges between users

The migration includes these RLS policies:
- Users can view/update their own profile
- Admins can view all profiles (for searching users)
- Users can view/insert/update their own friend requests
- Users can view/insert/update their own challenges

**Next step:** Run these migrations in the Supabase dashboard to enable data persistence for:
- User profiles (avatars, levels, XP, streaks)
- Friend requests and connections
- Challenge system (send/accept/decline challenges)
- Habit tracking with weekly unlock mechanics

After running migrations, the app will be able to persist data to Supabase and the full onboarding→tabs flow will work end-to-end.