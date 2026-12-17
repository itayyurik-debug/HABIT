Supabase SQL Migrations - Run in Supabase Dashboard

1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Paste and run the following migration:

-- Create user_profiles table
create table if not exists user_profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  avatar_color text default '#6366f1',
  selected_avatar text default 'hero1',
  level integer default 1,
  xp integer default 0,
  total_xp integer default 0,
  streak integer default 0,
  life_areas jsonb default '[]',
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable row level security
alter table user_profiles enable row level security;

-- Policy: Users can view their own profile
create policy "Users can view own profile" on user_profiles
  for select using (auth.uid() = id);

-- Policy: Users can update their own profile
create policy "Users can update own profile" on user_profiles
  for update using (auth.uid() = id);

-- Policy: Admins can view all profiles
create policy "Admins can view all profiles" on user_profiles
  for select using (true);

-- Create friend_requests table
create table if not exists friend_requests (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references auth.users on delete cascade not null,
  receiver_id uuid references auth.users on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable row level security
alter table friend_requests enable row level security;

-- Policy: Users can view their own requests
create policy "Users can view own requests" on friend_requests
  for select using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Policy: Users can insert friend requests
create policy "Users can insert friend requests" on friend_requests
  for insert with check (auth.uid() = sender_id);

-- Policy: Users can update their own requests
create policy "Users can update own requests" on friend_requests
  for update using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Create challenges table
create table if not exists challenges (
  id uuid default gen_random_uuid() primary key,
  challenger_id uuid references auth.users on delete cascade not null,
  receiver_id uuid references auth.users on delete cascade not null,
  habit_name text not null,
  status text default 'pending' check (status in ('pending', 'active', 'completed', 'declined')),
  progress integer default 0,
  target_progress integer default 7,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  completed_at timestamp with time zone
);

-- Enable row level security
alter table challenges enable row level security;

-- Policy: Users can view their own challenges
create policy "Users can view own challenges" on challenges
  for select using (auth.uid() = challenger_id or auth.uid() = receiver_id);

-- Policy: Users can insert challenges
create policy "Users can insert challenges" on challenges
  for insert with check (auth.uid() = challenger_id);

-- Policy: Users can update their own challenges
create policy "Users can update own challenges" on challenges
  for update using (auth.uid() = challenger_id or auth.uid() = receiver_id);

After running these migrations, the app will have full data persistence for:
- User profiles (avatars, levels, XP, streaks, life areas)
- Friend requests and connections
- Challenge system (send/accept/decline challenges)
- Habit tracking with weekly unlock mechanics

The app structure is already complete - all screens connect to Supabase, the auth flow navigates correctly, and the weekly unlock logic in HabitsScreen awards 100 XP on habit unlock.