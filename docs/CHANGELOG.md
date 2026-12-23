# Changelog — MemoMari 2.0

Todas as alterações relevantes da versão 2.0 serão registradas aqui.

## Em desenvolvimento — Fase 0

### Adicionado

- Branch local `feature/memomari-v2`.
- Auditoria de arquitetura, frontend, Supabase/RLS, PWA, acessibilidade e QA.
- Documentação de roadmap, design system, banco de dados e checklist de qualidade.
- `.env.example` com apenas os nomes das variáveis necessárias.
- Regras locais de desenvolvimento seguro em `AGENTS.md`.
- Tokens visuais da paleta MemoMari, tipografia Nunito e fundação de acessibilidade.
- Registro tipado e componente acessível `MimoMascot`, sem inventar ilustrações pendentes.
- Fundação de acessibilidade com labels persistentes, skip link, foco visível e suporte a movimento reduzido.
- Testes de contrato para os elementos essenciais de acessibilidade.
- Navegação inferior V2 com Hoje, Listas, ação central, Nós e Mimos.
- Rotas `/listas` e `/mimos`, baseadas em dados reais e estados transparentes.
- Criação global de tarefa pelo botão central, reutilizando o formulário existente.
- Nova organização da tela Hoje com progresso, tarefas atrasadas, pendentes e concluídas usando dados reais.
- Estados claros de carregamento, erro e dia livre, com ação direta para criar a primeira tarefa.
- Alvos de toque de 44px e nomes acessíveis nas ações dos cartões de tarefa.
- Service Worker para recursos estáticos, sem armazenar dados ou respostas do Supabase.
- Página offline transparente e avisos acessíveis de falta de conexão e nova versão disponível.
- Cores do manifesto alinhadas aos tokens visuais da versão 2.0.
- Subscrição realtime centralizada no shell autenticado, evitando canais duplicados entre página e lembretes.
- Publicação estática automatizada no GitHub Pages, com suporte ao subdiretório `/memomari/`.
- Rotas, redirecionamentos de autenticação e recursos do PWA adaptados ao endereço do GitHub Pages.
- Fallback `404.html` preparado para abrir rotas internas diretamente no GitHub Pages.
- Integrações, telemetria, arquivos de configuração e dependências específicas da plataforma anterior removidos.
- Configuração Vite/TanStack substituída por plugins oficiais e npm consolidado como gerenciador de pacotes.
- Cinco mascotes oficiais integrados com transparência, texto alternativo e suporte ao caminho do GitHub Pages.
- Mascotes adicionados às telas de boas-vindas, Hoje, Semana, Nós duas e Mimos.
- Lembrete automático de hidratação a cada duas horas, das 08h às 22h, com controle por dispositivo e proteção contra avisos duplicados.
- Calendário menstrual privado por conta e dispositivo, com marcação e desmarcação de múltiplos dias.

### Segurança

- `.env` adicionado ao `.gitignore`; remoção do rastreamento preparada sem apagar o arquivo local.
- Riscos de autoria de tarefas, updates de comentários, parceria única e cadastro aberto documentados para migration incremental.
- Migration local `0002_security_hardening.sql` preparada, sem aplicação no Supabase.

### Verificado

- Build de produção aprovado.
- TypeScript aprovado.
- 5 arquivos de teste e 14 testes aprovados.
- Novas rotas, TypeScript e build de produção validados.
- Lint aprovado sem erros após padronização definitiva de LF no Prettier; permanecem 7 avisos não bloqueantes de Fast Refresh.
- Dependências de build atualizadas para Vite 8.4.5 e Rolldown 1.5.1; dependência direta Zod 3 removida por não ser utilizada.
- Auditoria npm das dependências de produção aprovada com zero vulnerabilidades.
- Login corrigido para aceitar senhas válidas de contas existentes, mostrar o erro junto ao formulário e recarregar a sessão antes de abrir a tela Hoje.
- Carregamento da tela Hoje deixa de ser bloqueado por falhas opcionais de perfil ou parceria e passa a mostrar a causa quando dados essenciais falham.
- Build estático do GitHub Pages aprovado.

### Conhecido

- PWA ainda não possui push em segundo plano.
- Notificações precisam de validação em dispositivos físicos.
- Package manager ainda precisa ser consolidado entre Bun e npm.
