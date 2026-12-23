# Checklist de QA — MemoMari 2.0

## Baseline da Fase 0

- [x] Branch de desenvolvimento criada.
- [x] Build de produção concluído.
- [x] TypeScript sem erros.
- [x] 6 testes unitários/integração existentes aprovados.
- [x] Lint aprovado sem erros; permanecem 7 avisos não bloqueantes de Fast Refresh.
- [x] Dependências de produção sem vulnerabilidades no `npm audit --omit=dev`; pendências restantes limitadas ao ambiente de desenvolvimento.
- [ ] CI configurada.
- [ ] Cobertura e E2E configurados.

## Autenticação

- [ ] Cadastro restrito ao modelo privado.
- [ ] Login, recuperação, logout e persistência testados.
- [ ] Rota protegida sem flash de conteúdo.
- [ ] Mensagens de erro em pt-BR.
- [ ] Sessões inválidas e expiradas tratadas.

## Privacidade e RLS

- [ ] Registo privado invisível para a parceira.
- [ ] Compartilhamento explícito visível apenas à parceria ativa.
- [ ] Revogação remove o acesso imediatamente.
- [ ] Terceira conta não consegue acessar dados da parceria.
- [ ] Autoria não pode ser falsificada.
- [ ] Policies testadas com duas contas e uma terceira conta isolada.

## Emoções e recompensas

- [ ] Seleção múltipla, edição, exclusão e histórico testados.
- [ ] Nenhum compartilhamento automático.
- [ ] Respostas realtime sem duplicação.
- [ ] Crédito diário e resgate idempotentes sob concorrência.
- [ ] Sem recompensa por compartilhar emoção.
- [ ] Sem saldo negativo ou manipulação direta pelo cliente.

## Lembretes e PWA

- [ ] Manifesto e ícones validados.
- [ ] Service Worker, offline e atualização controlada testados.
- [ ] Timezone Europe/Lisbon e horário de verão testados.
- [ ] Push real testado com app fechado em iPhone e Android.
- [ ] Permissão solicitada somente após ação da utilizadora.
- [ ] Silêncio, adiamento, recorrência e deduplicação verificados.
- [ ] Conteúdo emocional discreto na tela bloqueada.

## Acessibilidade e responsividade

- [ ] 320, 360, 375, 390, 393, 412, 430, 768px e desktop.
- [ ] Sem overflow horizontal ou campos ocultos pelo teclado.
- [ ] Touch targets de no mínimo 44×44px.
- [ ] Labels, foco, teclado e leitor de tela.
- [ ] Contraste WCAG AA e estado independente de cor.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Safe areas iOS/Android verificadas.

## Regressão obrigatória

- [ ] Nenhuma rota quebrada.
- [ ] Nenhuma funcionalidade anterior perdida.
- [ ] Nenhum erro não tratado no console.
- [ ] Nenhuma assinatura realtime duplicada.
- [x] Build, TypeScript, lint e testes aprovados localmente.
- [ ] Nenhuma alteração em produção sem autorização.
