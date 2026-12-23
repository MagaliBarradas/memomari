# Auditoria do projeto — MemoMari 2.0

Data: 14 de dezembro de 2026
Branch: `feature/memomari-v2`
Escopo: inspeção local, sem acesso ou alteração do banco de produção.

## Resumo executivo

O MemoMari já possui uma base funcional para autenticação, tarefas, listas pessoais e compartilhadas, parceria, comentários, recorrência simples, modo foco e sincronização em tempo real. O build de produção e o TypeScript passam. A evolução deve ser incremental: a arquitetura atual pode ser preservada, mas segurança de dados, centralização do realtime, acessibilidade e infraestrutura PWA precisam ser fortalecidas antes dos módulos sensíveis da versão 2.0.

## Stack e estrutura

- React 19.2, TypeScript 5.8, TanStack Start 1.168 e Router 1.170.
- React Query 5.101, Vite 8.1, Tailwind CSS 4.2, Radix UI/shadcn e Supabase JS 2.117.
- Nitro/Cloudflare como alvo de build, configurado pelo pacote Lovable.
- Rotas públicas: `/`, `/auth` e `/reset-password`.
- Rotas autenticadas: `/hoje`, `/semana`, `/nos`, `/foco` e `/config`.
- Estado remoto centralizado em React Query, sem store global adicional.

## Gerenciador de pacotes

O repositório original contém `bun.lock` e `bunfig.toml`, indicando Bun. O README orienta npm e a preparação local criou `package-lock.json`. Manter dois lockfiles pode produzir árvores diferentes. A escolha definitiva deve ser validada com o fluxo do Lovable; até lá, nenhuma dependência será atualizada de forma ampla.

## Funcionalidades confirmadas

- Cadastro, login, recuperação e atualização de senha, logout e sessão persistente.
- CRUD de tarefas, listas privadas/compartilhadas e comentários.
- Recorrência diária/semanal, ocorrências concluídas/puladas e adiamento.
- Convite e vínculo entre parceiras.
- Realtime para tarefas, ocorrências, listas, parceria e comentários.
- Manifesto instalável e safe areas básicas.
- Lembretes locais enquanto o aplicativo está aberto.

## Riscos prioritários

### Segurança e privacidade

1. A restrição de parceria não impede, no schema, a mesma pessoa de aparecer em posições diferentes em duas parcerias; faltam FKs e `CHECK (user_a <> user_b)`.
2. A policy ampla de tarefas não fixa `created_by = auth.uid()` e permite falsificar autoria.
3. A atualização de comentários não valida acesso à tarefa de destino.
4. O cadastro está aberto, embora o produto seja privado para duas pessoas.
5. O schema Drizzle está vazio, criando risco de drift entre SQL, tipos e banco real.
6. `.env` estava versionado. Ele contém apenas configuração publicável observada, mas será removido do versionamento e substituído por `.env.example`.

### Frontend e realtime

- A subscrição realtime foi centralizada no `AppShell`; consumidores de `useMemoData()` partilham a query sem abrir canais adicionais.
- Invalidações recarregam todo o conjunto `memo-data`; não há atualização otimista ou granular.
- O guard autenticado é client-side (`ssr: false`) e pode exibir transição vazia.
- `TaskSheet` mistura interface, validação e persistência.

### PWA e lembretes

- O manifesto e os ícones existem, mas não há Service Worker, cache offline, atualização controlada ou estado de conectividade.
- Não há Push API, VAPID, scheduler, Edge Function nem processamento com o app fechado.
- O lembrete atual usa `setInterval`, `localStorage` e Notification API da página.
- A deduplicação fica apenas em memória e não funciona entre recarregamentos ou dispositivos.
- Não há timezone de negócio explícito `Europe/Lisbon`.

### Acessibilidade

- Formulários de autenticação dependem de placeholders sem labels associados.
- Há alvos de toque menores que 44px e botões sem foco visível consistente.
- Faltam `prefers-reduced-motion`, skip link e estados de carregamento com `aria-live`.
- Confirmações destrutivas usam `window.confirm`.

## Qualidade verificada

- `npm test`: 3 arquivos e 6 testes aprovados.
- `npx tsc --noEmit`: aprovado.
- `npm run build`: aprovado; alerta de chunk principal de aproximadamente 594 kB.
- `npm run lint`: reprovado com 7.271 ocorrências; 7.264 são incompatibilidade CRLF/Prettier no checkout Windows. Restam 7 avisos de React Refresh quando a regra de formatação é desconsiderada.
- npm reportou 6 vulnerabilidades (4 moderadas e 2 altas); nenhuma correção forçada foi aplicada.

## Limitações da auditoria

- Nenhum acesso ao Supabase de produção foi realizado; o diagnóstico do banco baseia-se nas migrations versionadas.
- Instalação, push e notificações não foram testados em iPhone ou Android físicos.
- Não foram fornecidas imagens de referência da Mimo junto ao texto; não serão inventadas novas versões da personagem.
- Não há testes E2E, cobertura, CI ou auditoria automática de acessibilidade no estado atual.

## Próximas ações seguras

1. Corrigir as policies e constraints por migration incremental, para revisão antes de qualquer aplicação.
2. Consolidar dados/realtime em provider único.
3. Estabilizar tokens, navegação e acessibilidade da Fase 1.
4. Implementar os módulos emocionais com privacidade por padrão e testes de isolamento.
5. Tratar Service Worker e Web Push como trilhas separadas, com validação real em dispositivos.
