# Design System — MemoMari 2.0

## Princípios

- Acolhedor, afetivo, simples e não infantilizado.
- Uma ação principal por tela e poucas decisões simultâneas.
- Linguagem curta, brasileira e livre de culpa.
- Informação emocional nunca recebe pontuação, ranking ou recompensa.

## Tokens semânticos propostos

| Token                | Valor inicial | Uso                      |
| -------------------- | ------------: | ------------------------ |
| `--background`       |     `#FFF9F5` | Fundo principal          |
| `--surface`          |     `#FFFFFF` | Cards e folhas           |
| `--primary`          |     `#913DB5` | Ação principal e foco    |
| `--primary-soft`     |     `#F3E2F8` | Seleção e destaque suave |
| `--primary-muted`    |     `#DDB8EB` | Bordas e ilustrações     |
| `--peach`            |     `#FFE2CC` | Presentes e acolhimento  |
| `--foreground`       |     `#40152F` | Texto principal          |
| `--muted-foreground` |     `#805477` | Texto secundário         |
| `--border`           |     `#EBDAD5` | Divisores e contornos    |
| `--reward`           |     `#FFC547` | Conchinhas e celebração  |
| `--success`          |     `#78B79B` | Conclusão positiva       |

Validar contraste WCAG AA antes de consolidar combinações de texto/fundo.

## Tipografia

- Família principal: Nunito/Nunito Sans; fallback `ui-rounded`, system-ui, sans-serif.
- Título principal: 1.75–2.125rem, peso 800.
- Subtítulo: 1.25–1.5rem, peso 700.
- Corpo: 1–1.125rem, peso 400–600.
- Auxiliar: 0.875–1rem; nunca abaixo disso para conteúdo essencial.
- Botões: 1–1.125rem, peso 700.

## Forma e espaçamento

- Escala de 4px e 8px.
- Cards: raio de 20–28px, borda delicada e sombra discreta.
- Botões principais: cápsula, altura mínima 48px.
- Área interativa mínima: 44×44px.
- Navegação inferior respeita `safe-area-inset-bottom`.
- Conteúdo desktop centralizado em largura confortável, mantendo hierarquia mobile-first.

## Acessibilidade e movimento

- Foco visível em todo controle interativo.
- Labels persistentes em campos; placeholders são apenas exemplos.
- Estado não pode depender somente de cor.
- Loading e confirmações importantes usam `aria-live` adequado.
- Animações são curtas, contextuais e desativadas/reduzidas com `prefers-reduced-motion`.
- Evitar animação contínua, flashes, culpa e urgência artificial.

## Mimo

A Mimo oficial deve vir de assets aprovados. O componente reutilizável não deve alterar proporções, lado do cabelo raspado ou piercing. Até existirem poses individuais, usar somente imagem oficial aprovada e documentar ausências; não recortar screenshots nem gerar substitutos genéricos.
