-- supabase/migrations/20250101000001_initial_schema.sql
-- Initial schema for HABIT app redesign

-- 1. profiles table - extends user data with onboarding and display name
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  display_name text,
  username text unique,
  avatar_url text,
  selected_avatar_id uuid references public.avatars on delete set null,
  onboarding_completed boolean default false,
  total_xp integer default 0,
  level integer default 1,
  streak integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. avatars table - avatar customization options
create table if not exists public.avatars (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  hair_style text,
  hair_color text,
  skin_tone text,
  clothing text,
  accessories text,
  is_premium boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. life_areas table - life areas users can select for improvement
create table if not exists public.life_areas (
  id uuid default gen_random_uuid() primary key,
  name text not null unique,
  description text,
  icon_name text,
  color_code text default '#3b82f6',
  order_index integer default 0,
  is_active boolean default true
);

-- 4. habits table - weekly habits per life area with streak tracking
create table if not exists public.habits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  life_area_id uuid references public.life_areas on delete cascade not null,
  habit_name text not null,
  target_days integer default 7,
  current_streak integer default 0,
  longest_streak integer default 0,
  completed_today boolean default false,
  completed_this_week integer default 0,
  last_completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 5. achievements table - unlocked achievements per life area
create table if not exists public.achievements (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  life_area_id uuid references public.life_areas on delete cascade not null,
  achievement_name text not null,
  description text,
  unlocked_at timestamp with time zone default timezone('utc'::text, now()),
  UNIQUE(user_id, life_area_id, achievement_name)
);

-- 6. friends table - friendship relationships
create table if not exists public.friends (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  friend_id uuid references auth.users on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'accepted', 'blocked')),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  UNIQUE(user_id, friend_id)
);

-- 7. friend_requests table - pending friend requests
create table if not exists public.friend_requests (
  id uuid default gen_random_uuid() primary key,
  from_user_id uuid references auth.users on delete cascade not null,
  to_user_id uuid references auth.users on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamp with time zone default timezone('utc'::text, now()),
  UNIQUE(from_user_id, to_user_id)
);

-- 8. messages table - chat messages between friends
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  from_user_id uuid references auth.users on delete cascade not null,
  to_user_id uuid references auth.users on delete cascade not null,
  content text not null,
  read_by jsonb default '[]'::jsonb,  -- array of user_ids who read the message
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 9. challenges table - 1-on-1 and group challenges
create table if not exists public.challenges (
  id uuid default gen_random_uuid() primary key,
  challenger_id uuid references auth.users on delete set null,
  receiver_id uuid references auth.users on delete set null,
  habit_name text,
  status text default 'pending' check (status in ('pending', 'accepted', 'completed', 'declined')),
  life_area_id uuid references public.life_areas on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  completed_at timestamp with time zone
);

-- 10. shop_items table - clothes, outfits, house decorations for coins
create table if not exists public.shop_items (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  category text check (category in ('avatar', 'house', 'decoration')),
  coin_cost integer default 0,
  gem_cost integer default 0,
  is_premium boolean default false,
  image_url text,
  sort_order integer default 0
);

-- 11. inventory table - user's owned items and equipped status
create table if not exists public.inventory (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  item_id uuid references public.shop_items on delete cascade not null,
  is_equipped boolean default false,
  equipped_at timestamp with time zone,
  acquired_at timestamp with time zone default timezone('utc'::text, now()),
  UNIQUE(user_id, item_id)
);

-- 12. houses table - virtual house/room customization
create table if not exists public.houses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text,
  layout_json jsonb default '{}'::jsonb, -- stored room layout/decoration data
  coin_cost integer default 0,
  unlocked boolean default false,
  decorated_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable realtime for important tables
alter publication supabase_realtime add table if not exists public.profiles;
alter publication supabase_realtime add table if not exists public.life_areas;
alter publication supabase_realtime add table if not exists public.habits;
alter publication supabase_realtime add table if not exists public.achievements;
alter publication supabase_realtime add table if not exists public.friends;
alter publication supabase_realtime add table if not exists public.messages;
alter publication supabase_realtime add table if not exists public.challenges;
alter publication supabase_realtime add table if not exists public.inventory;

-- Create indexes for performance
create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_habits_user_id on public.habits(user_id);
create index if not exists idx_habits_life_area on public.habits(life_area_id);
create index if not exists idx_achievements_user_id on public.achievements(user_id);
create index if not exists idx_achievements_life_area on public.achievements(life_area_id);
create index if not exists idx_friends_user_id on public.friends(user_id);
create index if not exists idx_friends_friend_id on public.friends(friend_id);
create index if not exists idx_messages_from on public.messages(from_user_id);
create index if not exists idx_messages_to on public.messages(to_user_id);
create index if not exists idx_challenges_life_area on public.challenges(life_area_id);
create index if not exists idx_inventory_user_id on public.inventory(user_id);

-- Row level security policies (basic setup)
-- These can be customized based on your security requirements

-- enable rls on all tables
alter table public.profiles enable row level security;
alter table public.avatars enable row level security;
alter table public.life_areas enable row level security;
alter table public.habits enable row level security;
alter table public.achievements enable row level security;
alter table public.friends enable row level security;
alter table public.friend_requests enable row level security;
alter table public.messages enable row level security;
alter table public.challenges enable row level security;
alter table public.shop_items enable row level security;
alter table public.inventory enable row level security;
alter table public.houses enable row level security;

-- Basic RLS policies - users can only access their own data
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can view own habits" on public.habits for select using (auth.uid() = user_id);
create policy "Users can insert own habits" on public.habits for insert with check (auth.uid() = user_id);
create policy "Users can view own achievements" on public.achievements for select using (auth.uid() = user_id);
create policy "Users can view own friends" on public.friends for select using (auth.uid() = user_id or auth.uid() = friend_id);
create policy "Users can view own messages" on public.messages for select using (auth.uid() = from_user_id or auth.uid() = to_user_id);
create policy "Users can view own challenges" on public.challenges for select using (auth.uid() = challenger_id or auth.uid() = receiver_id);
create policy "Users can view own inventory" on public.inventory for select using (auth.uid() = user_id);
create policy "Users can view own houses" on public.houses for select using (auth.uid() = user_id);

comment on table public.profiles is 'Extended user profile data with onboarding and display info';
comment on table public.avatars is 'Avatar customization options';
comment on table public.life_areas is 'Life areas users can select for improvement';
comment on table public.habits is 'Weekly habits per life area with streak tracking';
comment on table public.achievements is 'Unlocked achievements per life area';
comment on table public.friends is 'Friendship relationships';
comment on table public.friend_requests is 'Pending friend requests';
comment on table public.messages is 'Chat messages between friends';
comment on table public.challenges is '1-on-1 and group challenges';
comment on table public.shop_items is 'Clothes, outfits, house decorations for coins';
comment on table public.inventory is 'User\'s owned items and equipped status';
comment on table public.houses is 'Virtual house/room customization';

-- Insert default life areas
insert into public.life_areas (name, description, icon_name, color_code, order_index, is_active) values
  ('Personal Growth', 'Self-improvement and learning', 'star', '#f59e0b', 1, true),
  ('Sports/Fitness', 'Physical activity and exercise', 'heart', '#ef4444', 2, true),
  ('Studies', 'Learning and education', 'book', '#8b5cf6', 3, true),
  ('Nutrition', 'Healthy eating habits', 'salad', '#10b981', 4, true),
  ('Hobbies', 'Creative pastimes and fun', 'palette', '#84cc16', 5, true),
  ('Grooming/Self-care', 'Personal care and hygiene', 'sparkles', '#ec48d7', 6, true),
  ('Sleep', 'Rest and recovery', 'zap', '#6366f1', 7, true),
  ('Mindfulness', 'Meditation and mental health', 'cloud', '#06b6d4', 8, true),
  ('Finance', 'Money management and wealth', 'dollar-sign', '#a855f7', 9, true),
  ('Social Skills', 'Communication and relationships', 'users', '#f97316', 10, true);

comment on insert into public.life_areas is 'Default life areas for habit tracking';
