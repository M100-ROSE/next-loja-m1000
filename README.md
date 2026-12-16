# 🛍️ Loja M-1000 — Next.js

Loja virtual completa em **Next.js (App Router)** com **exportação estática** (`output: 'export'`) pronta para o GitHub Pages.

## Recursos

- **Vitrine** com busca, filtro por categoria e ordenação (relevância, preço, nome A–Z, avaliação) — tudo client-side sobre o catálogo estático.
- **Página de produto** (`/produto/[id]`) gerada com `generateStaticParams` + `generateMetadata`, com produtos relacionados.
- **Carrinho** persistido em `localStorage`: adicionar, alterar quantidade (respeitando estoque), remover.
- **Cupons** reais na lógica de preço: `M1000` (10% off) e `BEMVINDO15` (15% off); **frete grátis** acima de R$ 199.
- **Favoritos** com coração, também persistidos.
- **Checkout** com formulário (nome, e-mail, endereço, pagamento) que confirma o pedido gerando número, salva no histórico (`/pedidos`) e limpa o carrinho.
- Preços sempre em **centavos inteiros**; lógica pura separada em `src/lib/carrinho.ts` com testes Vitest.

## Novidades

- **Histórico de pedidos** (`/pedidos`, link no cabeçalho): ao confirmar o checkout, o pedido (número, data, itens com nome/preço, subtotal, desconto, frete, total e cupom) é salvo em `localStorage` na chave `loja-m1000-pedidos` — antes de o carrinho ser limpo. A página lista os pedidos mais recentes primeiro, permite expandir os itens de cada um (`<details>` nativo) e limpar todo o histórico (com confirmação). O histórico guarda no máximo 50 pedidos e a leitura é tolerante a JSON inválido.
- **Ordenação da vitrine**: seletor **Relevância | Menor preço | Maior preço | Nome A–Z** (e o anterior "Melhor avaliação" foi mantido) sobre os resultados da busca textual + filtro de categoria, sem perdê-los. A regra fica na função pura `ordenarProdutos` em `src/lib/ordenacao.ts`, com desempate determinístico (nome A–Z e ordem original) e sem mutar a lista recebida.
- **Lógica pura testável nova**: `src/lib/pedidos.ts` (`criarPedido`, `registrarPedido` imutável com teto de 50, `ordenarPedidosRecentes`, `lerPedidos` seguro) e `src/lib/ordenacao.ts`, ambas cobertas por testes Vitest ao lado dos arquivos.

## Como rodar

```bash
npm install
npm run dev    # http://localhost:3000/next-loja-m1000
npm test       # testes de carrinho/cupom/frete, pedidos e ordenação
npm run build  # gera a pasta out/ (site estático)
```

## GitHub Pages

O `next.config.mjs` usa `output: 'export'`, `basePath: '/next-loja-m1000'` e `trailingSlash: true`. O workflow publica a pasta `out/`; em produção use visitas em `https://m100-rose.github.io/next-loja-m1000/`.

## Estrutura

- `src/lib/produtos.ts` — catálogo (12 produtos) e formatação em reais
- `src/lib/carrinho.ts` — regras puras de itens, cupom, frete e totais (+ testes)
- `src/lib/pedidos.ts` — snapshot, registro (teto de 50) e leitura segura do histórico (+ testes)
- `src/lib/ordenacao.ts` — ordenação pura do catálogo (+ testes)
- `src/lib/LojaContext.tsx` — estado global (carrinho/favoritos/cupom/pedidos) com localStorage
- `src/app/` — páginas: vitrine, produto, carrinho, checkout, favoritos, pedidos
- `src/componentes/` — cabeçalho, cartão de produto e botão de adicionar
