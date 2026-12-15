"use client";

import Link from "next/link";
import { CartaoProduto } from "@/componentes/CartaoProduto";
import { useLoja } from "@/lib/LojaContext";
import { produtoPorId } from "@/lib/produtos";

export default function PaginaFavoritos() {
  const { favoritos } = useLoja();
  const produtos = favoritos.map(produtoPorId).filter(Boolean);

  return (
    <>
      <h1>❤️ Meus favoritos</h1>
      {produtos.length === 0 ? (
        <p className="vazio">Nenhum favorito ainda. Toque no coração de um produto na <Link href="/">vitrine</Link>.</p>
      ) : (
        <div className="grade-produtos">
          {produtos.map((p) => p && <CartaoProduto key={p.id} produto={p} />)}
        </div>
      )}
    </>
  );
}
