# Roadmap — MemoMari 2.0

Estados permitidos: **Não iniciado**, **Em desenvolvimento**, **Implementado**, **Testado**, **Bloqueado**, **Aguardando validação**, **Pronto para publicação**.

| Fase | Entrega                               | Estado                 | Observação                                                                                                |
| ---- | ------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------- |
| 0    | Auditoria, branch e documentação      | Testado                | Build, TypeScript, lint e testes aprovados                                                                |
| 0    | Diagnóstico de segurança/RLS          | Implementado           | Análise local concluída; correções ainda não aplicadas                                                    |
| 0    | Padronização de package manager       | Testado                | npm e `package-lock.json` adotados como padrão único                                                      |
| 0    | Frontend no GitHub Pages              | Pronto para publicação | Workflow e build estático preparados; faltam ativar Pages, secrets e URLs de autenticação no painel       |
| 1    | Tokens, tipografia e componentes-base | Implementado           | Paleta semântica, Nunito, foco e movimento reduzido                                                       |
| 1    | Fundação de acessibilidade            | Testado                | Labels, skip link, foco visível e movimento reduzido                                                      |
| 1    | Registro e componente `MimoMascot`    | Em desenvolvimento     | Cinco poses oficiais integradas; demais assets continuam pendentes                                        |
| 1    | Navegação inferior com ação central   | Testado                | Cinco itens, criação de tarefa e acesso aos ajustes preservado                                            |
| 1    | Nova tela Hoje                        | Em desenvolvimento     | Dados reais, estados de loading/erro/vazio e grupos de tarefas implementados; aguardando QA visual mobile |
| 2    | Check-in emocional e necessidades     | Não iniciado           | Privado por padrão e compartilhamento explícito                                                           |
| 2    | Calendário menstrual                  | Em desenvolvimento     | Marcação privada por conta e dispositivo; previsão de ciclo ainda não implementada                         |
| 2    | “Hoje me faltam palavras”             | Não iniciado           | Exigir confirmação antes do envio                                                                         |
| 2    | Respostas e realtime emocional        | Não iniciado           | Depende de migration e RLS específicas                                                                    |
| 3    | Carteira de Conchinhas                | Não iniciado           | Exige função transacional e idempotência no servidor                                                      |
| 3    | Presente diário e Lojinha             | Não iniciado           | Europe/Lisbon e prevenção de duplicação                                                                   |
| 4    | Lembretes avançados e hidratação      | Em desenvolvimento     | Hidratação local de 2 em 2 horas implementada; segundo plano ainda requer scheduler e Web Push            |
| 4    | Web Push real                         | Bloqueado              | Requer VAPID, backend e testes físicos iOS/Android                                                        |
| 5    | Listas de compras e modo supermercado | Não iniciado           | Realtime e orçamento em euros                                                                             |
| 6    | Despejo mental, foco e dia difícil    | Não iniciado           | Conteúdo privado por padrão                                                                               |
| 6    | Rotinas e checklists                  | Não iniciado           | Preservar histórico de execução                                                                           |
| 7    | Espaço Nós e organização doméstica    | Não iniciado           | Sem comparação negativa de produtividade                                                                  |
| 7    | Despesas e Casinha da Mimo            | Não iniciado           | Sem pagamentos ou dinheiro real                                                                           |
| 8    | QA, acessibilidade, segurança e PWA   | Em desenvolvimento     | Service Worker seguro e fallback offline implementados; faltam E2E e dispositivos físicos                 |

## Critérios globais de pronto

- Interface, regras de negócio, persistência e autorização verificadas.
- Testes automatizados proporcionais ao risco.
- Build, TypeScript e lint aprovados.
- Privacidade e isolamento entre utilizadoras validados.
- Responsividade verificada nas larguras definidas.
- Funcionalidade externa validada no ambiente/dispositivo real antes de ser declarada concluída.
