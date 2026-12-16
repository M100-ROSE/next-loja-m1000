"use client";

import { useMemo, useState } from "react";
import { CartaoProduto } from "@/componentes/CartaoProduto";
import { ordenarProdutos } from "@/lib/ordenacao";
import type { CriterioOrdenacao } from "@/lib/ordenacao";
import { CATEGORIAS, PRODUTOS } from "@/lib/produtos";

export default function PaginaInicial() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [ordenacao, setOrdenacao] = useState<CriterioOrdenacao>("relevancia");

  const produtos = useMemo(() => {
    let lista = PRODUTOS.filter((p) => !categoria || p.categoria === categoria);
    const termo = busca.trim().toLowerCase();
    if (termo) {
      lista = lista.filter(
        (p) =>
          p.nome.toLowerCase().includes(termo) ||
          p.categoria.toLowerCase().includes(termo) ||
          p.descricao.toLowerCase().includes(termo),
      );
    }
    return ordenarProdutos(lista, ordenacao);
  }, [busca, categoria, ordenacao]);

  return (
    <>
      <section className="hero">
        <h1>🛍️ Loja M-1000</h1>
        <p>Periféricos, componentes e setup gamer com preços em reais, frete grátis acima de R$ 199 e cupom <strong>M1000</strong> de 10%.</p>
      </section>

      <form className="filtros" onSubmit={(e) => e.preventDefault()} role="search">
        <label>
          Buscar
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: teclado, SSD..." />
        </label>
        <label>
          Categoria
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Ordenar
          <select value={ordenacao} onChange={(e) => setOrdenacao(e.target.value as CriterioOrdenacao)}>
            <option value="relevancia">Relevância</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="nome-az">Nome A–Z</option>
            <option value="avaliacao">Melhor avaliação</option>
          </select>
        </label>
      </form>

      <p className="muted">{produtos.length} produto(s) encontrado(s)</p>
      {produtos.length === 0 ? (
        <p className="vazio">Nenhum produto combina com esses filtros. Tente outra busca.</p>
      ) : (
        <div className="grade-produtos">
          {produtos.map((p) => (
            <CartaoProduto key={p.id} produto={p} />
          ))}
        </div>
      )}
    </>
  );
}
