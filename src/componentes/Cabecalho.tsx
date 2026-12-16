"use client";

import Link from "next/link";
import { useLoja } from "@/lib/LojaContext";

export function Cabecalho() {
  const { totalItens, favoritos, pedidos } = useLoja();
  return (
    <header className="cabecalho">
      <Link href="/" className="marca">🛍️ Loja M-1000</Link>
      <nav aria-label="Navegação principal">
        <Link href="/">Vitrine</Link>
        <Link href="/favoritos">❤️ Favoritos ({favoritos.length})</Link>
        <Link href="/pedidos">🧾 Pedidos ({pedidos.length})</Link>
        <Link href="/carrinho" className="carrinho-link">🛒 Carrinho ({totalItens})</Link>
      </nav>
    </header>
  );
}
