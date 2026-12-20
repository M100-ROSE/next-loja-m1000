"use client";

import Link from "next/link";
import { useLoja } from "@/lib/LojaContext";
import { formatarReais, iniciais } from "@/lib/produtos";
import type { Produto } from "@/lib/produtos";

export function CartaoProduto({ produto }: { produto: Produto }) {
  const { adicionar, favoritos, alternarFavorito } = useLoja();
  const favorito = favoritos.includes(produto.id);
  const desconto = produto.precoAntigoCentavos
    ? Math.round((1 - produto.precoCentavos / produto.precoAntigoCentavos) * 100)
    : 0;

  return (
    <article className="cartao-produto">
      <Link href={`/produto/${produto.id}`} className="cartao-foto" style={{ background: produto.cor }} aria-label={`Ver ${produto.nome}`}>
        <span className="cartao-emoji" aria-hidden>{iniciais(produto.nome)}</span>
        {desconto > 0 && <span className="selo-desconto">-{desconto}%</span>}
      </Link>
      <div className="cartao-corpo">
        <p className="cartao-categoria">{produto.categoria}</p>
        <h3>
          <Link href={`/produto/${produto.id}`}>{produto.nome}</Link>
        </h3>
        <p className="cartao-avaliacao" aria-label={`Avaliação ${produto.avaliacao} de 5`}>
          {"★".repeat(Math.round(produto.avaliacao))} {produto.avaliacao.toFixed(1)}
          <span className="muted"> · {produto.estoque} em estoque</span>
        </p>
        <p className="cartao-preco">
          {produto.precoAntigoCentavos && <s className="muted">{formatarReais(produto.precoAntigoCentavos)}</s>}{" "}
          <strong>{formatarReais(produto.precoCentavos)}</strong>
        </p>
        <div className="cartao-acoes">
          <button type="button" className="botao botao-primario" onClick={() => adicionar(produto.id)}>
            Adicionar
          </button>
          <button
            type="button"
            className={`botao botao-favorito${favorito ? " ativo" : ""}`}
            onClick={() => alternarFavorito(produto.id)}
            aria-pressed={favorito}
            aria-label={favorito ? "Remover dos favoritos" : "Favoritar"}
          >
            {favorito ? "♥" : "♡"}
          </button>
        </div>
      </div>
    </article>
  );
}
