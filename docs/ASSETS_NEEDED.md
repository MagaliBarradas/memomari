# Assets oficiais necessários — Mimo

Nenhuma ilustração individual oficial da Mimo está versionada atualmente. O ícone existente do aplicativo é um coração e não substitui a personagem. Por isso, o registro tipado foi criado sem apontar para imagens inventadas.

## Requisitos para aprovação

- PNG ou WebP com fundo transparente, preferencialmente com versão de alta densidade.
- Mesma lontrinha, proporções, paleta, cabelo, lado raspado, dois riscos e piercing em todas as poses.
- Piercing de sobrancelha com duas bolinhas metálicas prateadas sempre visível, inclusive em miniaturas.
- Sem texto, botões ou fundos de interface incorporados.
- Área de respiro consistente para evitar cortes em cards e miniaturas.
- Texto alternativo descritivo em português do Brasil no registro.

## Estrutura e poses pendentes

| Pasta        | Poses                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `emotions/`  | feliz, apaixonada, triste, chorando, cansada, dormindo, sobrecarregada, irritada, confusa, carente, precisando de espaço, com saudade |
| `actions/`   | acenando, fazendo carinho, escutando, relaxando, com celular                                                                          |
| `rewards/`   | comemorando, abraçando coração, segurando presente, com conchinhas, com moeda                                                         |
| `reminders/` | calendário, prancheta, despertador, livros escolares, estetoscópio, encomenda, carrinho                                               |
| `shopping/`  | cesta de supermercado                                                                                                                 |
| `routines/`  | bebendo água                                                                                                                          |
| `seasonal/`  | variações futuras aprovadas, mantendo a identidade oficial                                                                            |

## Fluxo de integração

1. Validar visualmente cada asset com a referência oficial.
2. Salvar na pasta semântica correspondente em `public/mimo/`.
3. Adicionar apenas o caminho aprovado em `src/components/mimo/mimo-registry.ts`.
4. Verificar piercing, transparência, proporção e distorção em tamanhos pequeno, médio e grande.
5. Executar testes, build e inspeção visual com redução de movimento ativa.
