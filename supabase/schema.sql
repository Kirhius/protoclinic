-- Protoclinic: rode este arquivo inteiro no SQL Editor do Supabase.
-- Depois troque o e-mail no final e crie o usuario em Authentication > Users.

create table if not exists public.membros (
  email text primary key
);

create or replace function public.eh_membro()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.membros
    where lower(email) = lower(auth.jwt() ->> 'email')
  );
$$;

alter table public.membros enable row level security;
revoke all on public.membros from anon, authenticated;
grant select on public.membros to authenticated;
drop policy if exists "ver o proprio acesso" on public.membros;
create policy "ver o proprio acesso" on public.membros
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

do $$
declare t text;
begin
  foreach t in array array['clinica', 'procedimentos', 'laboratorios', 'trabalhos'] loop
    execute format('create table if not exists public.%I (
      id text primary key,
      data jsonb not null,
      updated_at timestamptz not null default now())', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "somente a equipe" on public.%I', t);
    execute format('create policy "somente a equipe" on public.%I
      for all to authenticated
      using (public.eh_membro()) with check (public.eh_membro())', t);
  end loop;
end $$;

-- Troque pelo e-mail de quem pode acessar (repita a linha para cada pessoa).
insert into public.membros (email) values ('seu-email@exemplo.com')
on conflict do nothing;
