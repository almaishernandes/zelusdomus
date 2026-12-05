-- Respostas de mensagens: toda mensagem enviada a um grupo de servidores
-- (mesmo "grupo_id") passa a ter uma thread de respostas visível a todos
-- os que a receberam — quem responde, todos os destinatários do mesmo
-- envio enxergam a resposta (não é privado entre o servidor e o coordenador).
-- Rodar no Supabase SQL Editor, depois do setup-mensagens.sql

alter table mensagens add column if not exists grupo_id uuid not null default gen_random_uuid();

create table if not exists mensagem_respostas (
  id uuid primary key default gen_random_uuid(),
  grupo_id uuid not null,
  autor_cadastro text,
  autor_nome text not null,
  texto text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_respostas_grupo on mensagem_respostas(grupo_id);

alter table mensagem_respostas enable row level security;

drop policy if exists "Coordenadores veem e enviam respostas" on mensagem_respostas;
create policy "Coordenadores veem e enviam respostas"
  on mensagem_respostas for all
  using (exists (select 1 from coordenador_profiles where id = auth.uid()))
  with check (exists (select 1 from coordenador_profiles where id = auth.uid()));

drop policy if exists "Servidores veem respostas dos grupos que participam" on mensagem_respostas;
create policy "Servidores veem respostas dos grupos que participam"
  on mensagem_respostas for select
  using (exists (
    select 1 from mensagens m
    join servidor_profiles sp on sp.numero_cadastro = m.destinatario_cadastro
    where m.grupo_id = mensagem_respostas.grupo_id and sp.id = auth.uid()
  ));

drop policy if exists "Servidores respondem nos grupos que participam" on mensagem_respostas;
create policy "Servidores respondem nos grupos que participam"
  on mensagem_respostas for insert
  with check (exists (
    select 1 from mensagens m
    join servidor_profiles sp on sp.numero_cadastro = m.destinatario_cadastro
    where m.grupo_id = mensagem_respostas.grupo_id
      and sp.id = auth.uid()
      and sp.numero_cadastro = mensagem_respostas.autor_cadastro
  ));
