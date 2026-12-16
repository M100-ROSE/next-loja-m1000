"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLoja } from "@/lib/LojaContext";
import { ordenarPedidosRecentes } from "@/lib/pedidos";
import { formatarReais, produtoPorId } from "@/lib/produtos";

function formatarData(iso: string): string {
  const data = new Date(iso);
  return Number.isNaN(data.getTime())
    ? iso
    : data.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export default function PaginaPedidos() {
  const { pedidos, limparPedidos } = useLoja();
  const [confirmando, setConfirmando] = useState(false);
  const recentes = useMemo(() => ordenarPedidosRecentes(pedidos), [pedidos]);

  return (
    <>
      <div className="pedidos-topo">
        <h1>🧾 Meus pedidos</h1>
        {recentes.length > 0 &&
          (confirmando ? (
            <p className="pedidos-confirmacao" role="alert">
              Apagar todo o histórico?{" "}
              <button type="button" className="botao botao-neutro" onClick={() => setConfirmando(false)}>
                Cancelar
              </button>{" "}
              <button
                type="button"
                className="botao-perigo-texto"
                onClick={() => {
                  limparPedidos();
                  setConfirmando(false);
                }}
              >
                Sim, apagar tudo
              </button>
            </p>
          ) : (
            <button type="button" className="botao botao-neutro" onClick={() => setConfirmando(true)}>
              Limpar histórico
            </button>
          ))}
      </div>

      {recentes.length === 0 ? (
        <p className="vazio">
          Nenhum pedido ainda. Quando finalizar uma compra no <Link href="/checkout">checkout</Link>, ela
          aparece aqui. <Link href="/">Voltar à vitrine →</Link>
        </p>
      ) : (
        <ul className="pedidos-lista">
          {recentes.map((pedido) => (
            <li key={pedido.id}>
              <article className="pedido-cartao" aria-label={`Pedido ${pedido.id}`}>
                <div className="pedido-cabecalho">
                  <h2>Pedido #{pedido.id}</h2>
                  <time dateTime={pedido.data} className="muted">
                    {formatarData(pedido.data)}
                  </time>
                </div>
                <p className="muted">
                  {pedido.itens.length} item(ns) · Frete:{" "}
                  {pedido.freteCentavos === 0 ? "Grátis" : formatarReais(pedido.freteCentavos)}
                  {pedido.descontoCentavos > 0 && <> · Desconto: −{formatarReais(pedido.descontoCentavos)}</>}
                  {pedido.cupom && (
                    <>
                      {" "}· Cupom: <strong>{pedido.cupom}</strong>
                    </>
                  )}
                </p>
                <p className="pedido-total">
                  Total: <strong>{formatarReais(pedido.totalCentavos)}</strong>
                </p>
                <details className="pedido-detalhes">
                  <summary>Ver itens ({pedido.itens.length})</summary>
                  <ul className="pedido-itens">
                    {pedido.itens.map((item) => {
                      const preco =
                        item.precoCentavos > 0 ? item.precoCentavos : (produtoPorId(item.id)?.precoCentavos ?? 0);
                      const nome = item.nome || produtoPorId(item.id)?.nome || item.id;
                      return (
                        <li key={item.id}>
                          <span>
                            {nome} <span className="muted">× {item.quantidade} · {formatarReais(preco)}</span>
                          </span>
                          <strong>{formatarReais(preco * item.quantidade)}</strong>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
