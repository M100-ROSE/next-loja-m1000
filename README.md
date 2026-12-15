# 🛍️ Loja M-1000 — Next.js

Loja virtual completa em **Next.js (App Router)** com **exportação estática** (`output: 'export'`) pronta para o GitHub Pages.

## Recursos

- **Vitrine** com busca, filtro por categoria e ordenação (preço/avaliação) — tudo client-side sobre o catálogo estático.
- **Página de produto** (`/produto/[id]`) gerada com `generateStaticParams` + `generateMetadata`, com produtos relacionados.
- **Carrinho** persistido em `localStorage`: adicionar, alterar quantidade (respeitando estoque), remover.
- **Cupons** reais na lógica de preço: `M1000` (10% off) e `BEMVINDO15` (15% off); **frete grátis** acima de R$ 199.
- **Favoritos** com coração, também persistidos.
- **Checkout** com formulário (nome, e-mail, endereço, pagamento) que confirma o pedido gerando número e limpa o carrinho.
- Preços sempre em **centavos inteiros**; lógica pura separada em `src/lib/carrinho.ts` com testes Vitest.

## Como rodar

```bash
npm install
npm run dev    # http://localhost:3000/next-loja-m1000
npm test       # testes da lógica de carrinho/cupom/frete
npm run build  # gera a pasta out/ (site estático)
```

## GitHub Pages

O `next.config.mjs` usa `output: 'export'`, `basePath: '/next-loja-m1000'` e `trailingSlash: true`. O workflow publica a pasta `out/`; em produção use visitas em `https://m100-rose.github.io/next-loja-m1000/`.

## Estrutura

- `src/lib/produtos.ts` — catálogo (12 produtos) e formatação em reais
- `src/lib/carrinho.ts` — regras puras de itens, cupom, frete e totais (+ testes)
- `src/lib/LojaContext.tsx` — estado global (carrinho/favoritos/cupom) com localStorage
- `src/app/` — páginas: vitrine, produto, carrinho, checkout, favoritos
- `src/componentes/` — cabeçalho, cartão de produto e botão de adicionar
