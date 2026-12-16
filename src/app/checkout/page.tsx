"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useLoja } from "@/lib/LojaContext";
import { criarPedido } from "@/lib/pedidos";
import { formatarReais } from "@/lib/produtos";

export default function PaginaCheckout() {
  const { itens, resumo, cupom, limparCarrinho, salvarPedido } = useLoja();
  const [pedido, setPedido] = useState<string | null>(null);
  const [totalConfirmado, setTotalConfirmado] = useState(0);

  if (pedido) {
    return (
      <>
        <h1>✅ Pedido confirmado!</h1>
        <div className="cartao-sucesso">
          <p>Número do pedido: <strong>#{pedido}</strong></p>
          <p>Total: <strong>{formatarReais(totalConfirmado)}</strong></p>
          <p>Você receberá o rastreio por e-mail. (Loja de demonstração — nenhum pagamento real foi feito.)</p>
          <p><Link href="/pedidos">Ver meus pedidos →</Link></p>
          <Link href="/" className="botao botao-primario">Continuar comprando</Link>
        </div>
      </>
    );
  }

  if (itens.length === 0) {
    return (
      <>
        <h1>💳 Checkout</h1>
        <p className="vazio">Seu carrinho está vazio. <Link href="/">Montar meu carrinho →</Link></p>
      </>
    );
  }

  function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numero = `M1000-${Math.floor(100000 + Math.random() * 900000)}`;
    // Fotografa e persiste o pedido (id/data/itens/total/cupom/frete) ANTES de limpar o carrinho.
    salvarPedido(
      criarPedido({
        id: numero,
        data: new Date().toISOString(),
        itens,
        resumo,
        cupom: resumo.cupomValido ? cupom : null,
      }),
    );
    setTotalConfirmado(resumo.total);
    setPedido(numero);
    limparCarrinho();
  }

  return (
    <>
      <h1>💳 Finalizar compra</h1>
      <div className="carrinho-layout">
        <form className="checkout-form" onSubmit={confirmar}>
          <label>Nome completo<input required name="nome" autoComplete="name" placeholder="Seu nome" /></label>
          <label>E-mail<input required type="email" name="email" autoComplete="email" placeholder="voce@exemplo.com" /></label>
          <label>Endereço de entrega<input required name="endereco" autoComplete="street-address" placeholder="Rua, número, bairro, cidade - UF" /></label>
          <fieldset>
            <legend>Forma de pagamento</legend>
            <label className="radio-linha"><input type="radio" name="pagamento" value="pix" defaultChecked /> Pix (aprovação imediata)</label>
            <label className="radio-linha"><input type="radio" name="pagamento" value="cartao" /> Cartão de crédito</label>
            <label className="radio-linha"><input type="radio" name="pagamento" value="boleto" /> Boleto bancário</label>
          </fieldset>
          <button type="submit" className="botao botao-primario botao-grande">Confirmar pedido · {formatarReais(resumo.total)}</button>
        </form>
        <aside className="resumo" aria-label="Resumo do pedido">
          <h2>Resumo</h2>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatarReais(resumo.subtotal)}</dd></div>
            {resumo.desconto > 0 && <div><dt>Desconto</dt><dd>−{formatarReais(resumo.desconto)}</dd></div>}
            <div><dt>Frete</dt><dd>{resumo.frete === 0 ? "Grátis" : formatarReais(resumo.frete)}</dd></div>
            <div className="total-linha"><dt>Total</dt><dd>{formatarReais(resumo.total)}</dd></div>
          </dl>
          <p className="muted">{resumo.total} em centavos · {itens.reduce((s, i) => s + i.quantidade, 0)} item(ns)</p>
        </aside>
      </div>
    </>
  );
}
