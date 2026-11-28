-- E-Books e Apostilas: coordenadores importam PDFs prontos (dentro de
-- "Formação Cadastro") para disponibilizar aos servidores. Os arquivos ficam
-- no Storage (bucket "ebooks"); esta tabela guarda só os metadados.
-- Rodar no Supabase SQL Editor

-- 1) Tabela de metadados
create table if not exists ebooks (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descricao text,
  arquivo_nome text not null,
  arquivo_path text not null,
  tamanho bigint,
  created_by uuid references coordenador_profiles(id),
  created_at timestamptz not null default now()
);

alter table ebooks enable row level security;

drop policy if exists "Coordenadores podem criar/editar/deletar ebooks" on ebooks;
create policy "Coordenadores podem criar/editar/deletar ebooks"
  on ebooks for all
  using (exists (select 1 from coordenador_profiles where id = auth.uid()))
  with check (exists (select 1 from coordenador_profiles where id = auth.uid()));

drop policy if exists "Servidores podem ver ebooks" on ebooks;
create policy "Servidores podem ver ebooks"
  on ebooks for select
  using (exists (select 1 from servidor_profiles where id = auth.uid()));

-- 2) Bucket de Storage (rodar uma vez; se já existir, ignore o erro)
insert into storage.buckets (id, name, public)
values ('ebooks', 'ebooks', true)
on conflict (id) do nothing;

-- 3) Políticas de Storage: só coordenadores sobem/apagam; leitura pública
-- (o bucket já é público, mas a policy de select cobre acesso via client autenticado)
drop policy if exists "Coordenadores sobem ebooks" on storage.objects;
create policy "Coordenadores sobem ebooks"
  on storage.objects for insert
  with check (bucket_id = 'ebooks' and exists (select 1 from coordenador_profiles where id = auth.uid()));

drop policy if exists "Coordenadores apagam ebooks" on storage.objects;
create policy "Coordenadores apagam ebooks"
  on storage.objects for delete
  using (bucket_id = 'ebooks' and exists (select 1 from coordenador_profiles where id = auth.uid()));

drop policy if exists "Qualquer um le ebooks" on storage.objects;
create policy "Qualquer um le ebooks"
  on storage.objects for select
  using (bucket_id = 'ebooks');
