# Memomari

Crie MEMOMARI, aplicativo web instalável PWA mobile-first para uso privado de duas namoradas: uma no iPhone, outra no Android. Interface em português do Brasil. Visual premium acolhedor minimalista em lavanda e off-white, tipografia arredondada, cards suaves, design para TDAH sem excesso visual. Produto funcional: login/cadastro email, base de dados e controle de acesso seguro por usuária; tarefas CRUD com horários e dias, recorrências diária e semanal; telas Hoje, Semana, Nós duas, Configurações; listas individuais e compartilhadas com convite seguro para parceira e sincronização em tempo real; progresso e modo foco uma tarefa por vez; adiar tarefa; PWA com manifest e ícone. Lembretes dentro do app e estrutura para push; não alegar que notificações externas já funcionam se ainda não estiverem implementadas/testadas em iOS/Android. Sem fake data na experiência logada. Priorize primeira versão usável. Não publique automaticamente.

O desenvolvimento e a publicação do frontend são feitos diretamente neste repositório.

**App**: https://magalibarradas.github.io/memomari/

## Publicação

O GitHub Actions compila e publica automaticamente o conteúdo da branch `main` no GitHub Pages. O banco de dados e a autenticação continuam no Supabase/Lovable Cloud durante a migração.

Consulte [docs/GITHUB_PAGES.md](docs/GITHUB_PAGES.md) para a configuração inicial e os endereços de autenticação.

## Development

Use Node.js 22 e npm.

```sh
git clone https://github.com/MagaliBarradas/memomari.git
cd memomari
npm ci
npm run dev
```
