# GitHub Pages

O frontend do MemoMari é publicado em `https://magalibarradas.github.io/memomari/`. O Supabase fornece autenticação e banco de dados.

## Configuração única no GitHub

1. Abra `Settings > Secrets and variables > Actions` no repositório.
2. Crie os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` usando os valores do arquivo `.env` local. Nunca publique esses valores em commits ou mensagens.
3. Abra `Settings > Pages` e escolha `GitHub Actions` em `Source`.
4. Execute o workflow `Publicar no GitHub Pages`, ou faça um push na branch `main`.

## Configuração da autenticação

No painel de autenticação do backend, configure:

- Site URL: `https://magalibarradas.github.io/memomari/`
- Redirect URL: `https://magalibarradas.github.io/memomari/**`

Isso permite login, cadastro, confirmação de e-mail e redefinição de senha no novo endereço.
