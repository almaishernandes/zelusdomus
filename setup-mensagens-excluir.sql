-- Permite que o próprio servidor "exclua" sua cópia de uma mensagem recebida.
-- É uma exclusão lógica (coluna excluida=true), não um delete físico: a
-- mensagem some da caixa desse servidor, mas um aviso fica registrado na
-- thread de respostas avisando aos demais destinatários que ele a excluiu.
-- Rodar no Supabase SQL Editor.

alter table mensagens add column if not exists excluida boolean not null default false;
alter table mensagens add column if not exists excluida_em timestamptz;
alter table mensagem_respostas add column if not exists sistema boolean not null default false;

-- Não usamos mais delete físico — remove a policy de delete se ela já tiver
-- sido criada por uma versão anterior deste script.
drop policy if exists "Servidores excluem suas proprias mensagens" on mensagens;

-- A policy de update já existente (setup-mensagens.sql) cobre marcar como
-- lida E marcar como excluida=true, pois ambas são update na própria linha.
