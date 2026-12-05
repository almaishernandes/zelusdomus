-- Permite que o próprio servidor exclua sua cópia de uma mensagem recebida.
-- Cada mensagem é uma linha por destinatário (destinatario_cadastro), então
-- excluir só afeta quem apagou — os demais destinatários continuam vendo a
-- mensagem deles normalmente. Rodar no Supabase SQL Editor.

drop policy if exists "Servidores excluem suas proprias mensagens" on mensagens;
create policy "Servidores excluem suas proprias mensagens"
  on mensagens for delete
  using (destinatario_cadastro = (select numero_cadastro from servidor_profiles where id = auth.uid()));
