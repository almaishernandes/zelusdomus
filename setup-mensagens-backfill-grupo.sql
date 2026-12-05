-- Corrige mensagens enviadas ANTES da coluna grupo_id existir: cada linha
-- recebeu um grupo_id aleatório e diferente (um por destinatário), em vez de
-- compartilhado entre quem recebeu o mesmo envio — por isso respostas e
-- avisos de exclusão não apareciam para os outros destinatários daquela
-- mensagem antiga. Agrupa de novo pelas linhas que têm o mesmo texto e o
-- mesmo created_at (inseridas juntas, no mesmo envio).
-- Rodar no Supabase SQL Editor, depois do setup-mensagem-respostas.sql.

update mensagens m
set grupo_id = g.grupo_id
from (
  select texto, created_at, gen_random_uuid() as grupo_id
  from mensagens
  group by texto, created_at
  having count(*) > 1
) g
where m.texto = g.texto and m.created_at = g.created_at;
