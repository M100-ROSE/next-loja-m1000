"use client";

import { useState } from "react";
import { useLoja } from "@/lib/LojaContext";

export function AdicionarCarrinho({ id, estoque }: { id: string; estoque: number }) {
  const { adicionar, definirQtd, itens } = useLoja();
  const [quantidade, setQuantidade] = useState(1);
  const [mensagem, setMensagem] = useState("");

  function confirmar() {
    const atual = itens.find((i) => i.id === id)?.quantidade ?? 0;
    definirQtd(id, Math.min(estoque, atual + quantidade));
    setMensagem("Adicionado ao carrinho! 🛒");
  }

  return (
    <div>
      <div className="quantidade-controle">
        <label htmlFor="qtd">Quantidade</label>
        <button type="button" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} aria-label="Diminuir">−</button>
        <input
          id="qtd"
          type="number"
          min={1}
          max={estoque}
          value={quantidade}
          onChange={(e) => setQuantidade(Math.max(1, Math.min(estoque, Number(e.target.value) || 1)))}
        />
        <button type="button" onClick={() => setQuantidade((q) => Math.min(estoque, q + 1))} aria-label="Aumentar">+</button>
      </div>
      <button type="button" className="botao botao-primario botao-grande" onClick={confirmar}>
        🛒 Adicionar ao carrinho
      </button>
      {mensagem && <p role="status" className="sucesso">{mensagem}</p>}
      <button type="button" className="botao botao-neutro" onClick={() => adicionar(id)} style={{ marginLeft: 8 }}>
        +1 rápido
      </button>
    </div>
  );
}
