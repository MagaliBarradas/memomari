# Banco de dados — estado e evolução V2

## Estado versionado

Backend: Supabase/PostgreSQL. Migrations SQL geridas pelo journal do Drizzle.

Tabelas atuais:

- `profiles`
- `partnerships`
- `invites`
- `lists`
- `tasks`
- `task_occurrences`
- `push_subscriptions`
- `task_comments`

Funções atuais: `partner_of`, `can_access_list`, `accept_invite` e `handle_new_user`.

Realtime atual: `tasks`, `task_occurrences`, `lists`, `partnerships` e `task_comments`.

## Lacunas de integridade e RLS

- Adicionar FKs de utilizador, `CHECK (user_a <> user_b)` e proteção global de parceria única.
- Separar policies de tarefas por operação; validar autoria no insert e impedir sua alteração.
- Validar acesso ao novo `task_id` em updates de comentários.
- Adicionar índices para `tasks(list_id, due_date)`, `lists(owner_id)` e colunas de utilizador.
- Preencher `drizzle/schema.ts` ou declarar formalmente SQL migrations como fonte de verdade.
- Adicionar `updated_at` quando necessário.
- Criar políticas de Storage específicas antes de anexos, comprovativos ou fotografias.

## Entidades planejadas

As migrations devem ser incrementais, reversíveis e revisadas antes de aplicação:

- Emoções: `emotional_checkins`, `emotional_needs`, `emotional_checkin_responses`.
- Recompensas: `wallet_transactions`, `reward_catalog`, `reward_redemptions`, `daily_rewards`, `daily_visits`.
- Casal: `scheduled_surprises`, `shared_notes`, `special_dates`.
- Compras: `shopping_lists`, `shopping_items`.
- Lembretes: `reminder_rules`, `reminder_occurrences`, `notification_preferences`, `push_subscriptions`.
- Rotina: `hydration_logs`, `routines`, `routine_items`, `routine_completions`, `brain_dump_notes`.
- Organização: `household_tasks`, `expenses`, `mascot_inventory`.

## Regras invariantes

1. UUIDs, FKs, constraints, índices e timestamps em todas as entidades apropriadas.
2. RLS habilitada e testada; nenhuma confiança exclusiva no frontend.
3. Dados privados visíveis apenas à autora, salvo consentimento explícito e revogável.
4. Parceria ativa obrigatória para acesso compartilhado; terceira pessoa nunca participa da mesma parceria.
5. Recompensas concedidas/resgatadas por funções transacionais idempotentes.
6. Surpresas protegidas no banco/API até o instante de liberação.
7. Cancelamentos financeiros não executam pagamentos; valores usam EUR apenas como registo.
8. Nenhuma migration destrutiva ou aplicação em produção sem autorização explícita.

## Configuração externa pendente

- Estratégia privada de cadastro/allowlist.
- Chaves VAPID e serviço de envio push.
- Scheduler/cron para lembretes e hidratação.
- Buckets e políticas de Storage.
- Validação do schema realmente aplicado no projeto Supabase de produção.

## Migration preparada

`0002_security_hardening.sql` foi preparada localmente e **não foi aplicada**. Ela adiciona FKs inicialmente `NOT VALID`, proteção concorrente para parceria única, preservação da autoria de tarefas, policies específicas e índices. Antes de aplicação, é obrigatório auditar registros órfãos/duplicados e testar a migration num ambiente isolado.
