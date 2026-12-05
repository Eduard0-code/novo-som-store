# Novo Som Store

Protótipo de catálogo em Next.js para a Novo Som Store. As categorias e imagens de produtos são ilustrativas; consulte a loja para confirmar disponibilidade.

## Desenvolvimento

Com Node.js compatível com a versão instalada do Next.js:

```bash
npm install
npm run dev
```

Acesse http://localhost:3000. Para validar a versão de produção, execute `npm run lint` e `npm run build`.

## Vercel

- Site: https://novo-som-sepia.vercel.app
- Repositório: https://github.com/Eduard0-code/novo-som-store
- Painel da Vercel: https://vercel.com/codess/novo-som

O repositório está conectado à Vercel para deploys automáticos.

## Cadastro de produtos

Para habilitar o cadastro compartilhado, crie um armazenamento **Vercel Blob privado** e conecte-o ao projeto. Configure também a variável de ambiente `CATALOG_ADMIN_PASSWORD` com uma senha longa e exclusiva no painel da Vercel e faça um novo deploy. O Blob usa a conexão OIDC do projeto ou a variável `BLOB_READ_WRITE_TOKEN`.

Para desenvolvimento local, defina `CATALOG_ADMIN_PASSWORD` em `.env.local` e execute `npm run dev`. Sem conexão ao Blob, os produtos são salvos em `.data/`, apenas neste computador, e não aparecem no site publicado. Para usar o Blob também localmente, conecte-o ao ambiente Development e obtenha suas variáveis sem sobrescrever a senha local. Reinicie o servidor após alterar as variáveis. A senha não deve ser compartilhada ou versionada. Recomenda-se configurar limitação de tentativas no Vercel Firewall para proteger a rota `/api/products`.

Acesse `/admin` ou **Área da loja** no rodapé para cadastrar, buscar, editar e remover produtos. No cadastro, a descrição detalhada é opcional e aparece na página do produto; produtos antigos ou sem descrição detalhada exibem a descrição curta. A edição e a remoção exigem a senha de administração. Os produtos no Blob ficam disponíveis para todos os visitantes, com uma página individual e botão de consulta pelo WhatsApp. As imagens devem estar hospedadas em um endereço público; o formulário não faz upload. Os exemplos ilustrativos continuam no catálogo e não podem ser alterados pela área da loja. No site publicado, sem a configuração do Blob e da senha, o cadastro não funciona e somente os exemplos são exibidos.

A imagem da marca está em `public/`. As imagens do catálogo são carregadas do Unsplash e dependem de conexão com a internet.
