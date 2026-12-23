# Assets oficiais necessários — Mimo

Cinco ilustrações oficiais individuais estão versionadas: acenando, calendário, feliz/comemorando, bebendo água e abraçando um coração. As demais poses continuam pendentes e usam o fallback acessível do componente.

## Requisitos para aprovação

- PNG ou WebP com fundo transparente, preferencialmente com versão de alta densidade.
- Mesma lontrinha, proporções, paleta, cabelo, lado raspado, dois riscos e piercing em todas as poses.
- Piercing de sobrancelha com duas bolinhas metálicas prateadas sempre visível, inclusive em miniaturas.
- Sem texto, botões ou fundos de interface incorporados.
- Área de respiro consistente para evitar cortes em cards e miniaturas.
- Texto alternativo descritivo em português do Brasil no registro.

## Estrutura e poses pendentes

| Pasta        | Poses                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `emotions/`  | apaixonada, triste, chorando, cansada, dormindo, sobrecarregada, irritada, confusa, carente, precisando de espaço, com saudade |
| `actions/`   | fazendo carinho, escutando, relaxando, com celular                                                                             |
| `rewards/`   | segurando presente, com conchinhas, com moeda                                                                                  |
| `reminders/` | prancheta, despertador, livros escolares, estetoscópio, encomenda, carrinho                                                    |
| `shopping/`  | cesta de supermercado                                                                                                          |
| `routines/`  | novas rotinas futuras aprovadas                                                                                                |
| `seasonal/`  | variações futuras aprovadas, mantendo a identidade oficial                                                                     |

## Fluxo de integração

1. Validar visualmente cada asset com a referência oficial.
2. Salvar na pasta semântica correspondente em `public/mimo/`.
3. Adicionar apenas o caminho aprovado em `src/components/mimo/mimo-registry.ts`.
4. Verificar piercing, transparência, proporção e distorção em tamanhos pequeno, médio e grande.
5. Executar testes, build e inspeção visual com redução de movimento ativa.
