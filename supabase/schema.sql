-- รันใน Supabase Dashboard > SQL Editor
create table if not exists public.transactions (
  id bigint generated always as identity primary key,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12,2) not null check (amount > 0),
  category text not null check (length(trim(category)) > 0),
  description text not null check (length(trim(description)) > 0),
  date date not null,
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

-- ไม่มีระบบล็อกอิน: ใครถือ anon key ก็อ่าน/เขียน/ลบได้ (ใช้ร่วมกันทุกคน)
create policy "public read"   on public.transactions for select to anon using (true);
create policy "public insert" on public.transactions for insert to anon with check (true);
create policy "public delete" on public.transactions for delete to anon using (true);
