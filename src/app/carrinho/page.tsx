"use client";

import Link from "next/link";
import { useState } from "react";
import { useLoja } from "@/lib/LojaContext";
import { formatarReais, iniciais, produtoPorId } from "@/lib/produtos";

export default function PaginaCarrinho() {
  const { itens, definirQtd, remover, cupom, aplicarCupom, resumo } = useLoja();
  const [codigo, setCodigo] = useState("");
  const [erroCupom, setErroCupom] = useState("");

  if (itens.length === 0) {
    return (
      <>
        <h1>Seu carrinho</h1>
        <p className="vazio">Carrinho vazio por enquanto. <Link href="/">Voltar à vitrine →</Link></p>
      </>
    );
  }

  function aplicar() {
    aplicarCupom(codigo.trim().toUpperCase());
    setErroCupom("");
  }

  return (
    <>
      <h1>Seu carrinho</h1>
      <div className="carrinho-layout">
        <ul className="itens-carrinho">
          {itens.map((item) => {
            const produto = produtoPorId(item.id);
            if (!produto) return null;
            return (
              <li key={item.id} className="item-carrinho">
                <span className="item-emoji" style={{ background: produto.cor }} aria-hidden>{iniciais(produto.nome)}</span>
                <div className="item-info">
                  <Link href={`/produto/${produto.id}`}>{produto.nome}</Link>
                  <small className="muted">{formatarReais(produto.precoCentavos)} · estoque {produto.estoque}</small>
                </div>
                <div className="quantidade-controle">
                  <button type="button" onClick={() => definirQtd(item.id, item.quantidade - 1)} aria-label="Diminuir">−</button>
                  <span aria-label="Quantidade">{item.quantidade}</span>
                  <button type="button" onClick={() => definirQtd(item.id, item.quantidade + 1)} aria-label="Aumentar">+</button>
                </div>
                <strong>{formatarReais(produto.precoCentavos * item.quantidade)}</strong>
                <button type="button" className="botao-perigo-texto" onClick={() => remover(item.id)}>Remover</button>
              </li>
            );
          })}
        </ul>

        <aside className="resumo" aria-label="Resumo do pedido">
          <h2>Resumo</h2>
          <form className="cupom-form" onSubmit={(e) => { e.preventDefault(); aplicar(); }}>
            <label htmlFor="cupom">Cupom de desconto</label>
            <div className="cupom-linha">
              <input id="cupom" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="M1000" />
              <button type="submit" className="botao botao-neutro">Aplicar</button>
            </div>
            {cupom && !resumo.cupomValido && <p className="erro" role="alert">Cupom inválido. Experimente M1000.</p>}
            {cupom && resumo.cupomValido && <p className="sucesso" role="status">Cupom {cupom} aplicado!</p>}
            {erroCupom && <p className="erro">{erroCupom}</p>}
          </form>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatarReais(resumo.subtotal)}</dd></div>
            {resumo.desconto > 0 && (
              <div><dt>Desconto</dt><dd className="sucesso">−{formatarReais(resumo.desconto)}</dd></div>
            )}
            <div><dt>Frete</dt><dd>{resumo.frete === 0 ? "Grátis" : formatarReais(resumo.frete)}</dd></div>
            <div className="total-linha"><dt>Total</dt><dd>{formatarReais(resumo.total)}</dd></div>
          </dl>
          {resumo.frete > 0 && <p className="muted">Faltam {formatarReais(19900 - (resumo.subtotal - resumo.desconto))} para frete grátis.</p>}
          <Link href="/checkout" className="botao botao-primario botao-grande">Finalizar compra →</Link>
        </aside>
      </div>
    </>
  );
}
