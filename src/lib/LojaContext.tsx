"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  adicionarItem,
  definirQuantidade,
  quantidadeItens,
  removerItem,
  resumirCarrinho,
} from "./carrinho";
import type { ItemCarrinho } from "./carrinho";
import { CHAVE_PEDIDOS, lerPedidos, registrarPedido } from "./pedidos";
import type { Pedido } from "./pedidos";

interface LojaContexto {
  itens: ItemCarrinho[];
  favoritos: string[];
  cupom: string | null;
  pedidos: Pedido[];
  totalItens: number;
  resumo: ReturnType<typeof resumirCarrinho>;
  adicionar: (id: string) => void;
  remover: (id: string) => void;
  definirQtd: (id: string, qtd: number) => void;
  alternarFavorito: (id: string) => void;
  aplicarCupom: (codigo: string) => void;
  limparCarrinho: () => void;
  salvarPedido: (pedido: Pedido) => void;
  limparPedidos: () => void;
}

const Contexto = createContext<LojaContexto | null>(null);

function lerChave<T>(chave: string, padrao: T): T {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

export function LojaProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [cupom, setCupom] = useState<string | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    setItens(lerChave<ItemCarrinho[]>("loja-m1000-itens", []));
    setFavoritos(lerChave<string[]>("loja-m1000-favoritos", []));
    setCupom(lerChave<string | null>("loja-m1000-cupom", null));
    try {
      // Leitura segura: JSON inválido ou formato inesperado viram lista vazia.
      setPedidos(lerPedidos(window.localStorage.getItem(CHAVE_PEDIDOS)));
    } catch {
      setPedidos([]);
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    window.localStorage.setItem("loja-m1000-itens", JSON.stringify(itens));
    window.localStorage.setItem("loja-m1000-favoritos", JSON.stringify(favoritos));
    window.localStorage.setItem("loja-m1000-cupom", JSON.stringify(cupom));
    window.localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(pedidos));
  }, [itens, favoritos, cupom, pedidos, carregado]);

  const adicionar = useCallback((id: string) => setItens((i) => adicionarItem(i, id)), []);
  const remover = useCallback((id: string) => setItens((i) => removerItem(i, id)), []);
  const definirQtd = useCallback(
    (id: string, qtd: number) => setItens((i) => definirQuantidade(i, id, qtd)),
    [],
  );
  const alternarFavorito = useCallback((id: string) => {
    setFavoritos((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }, []);
  const aplicarCupom = useCallback((codigo: string) => setCupom(codigo || null), []);
  const limparCarrinho = useCallback(() => {
    setItens([]);
    setCupom(null);
  }, []);
  // Persiste já de forma síncrona (além do efeito acima), para o checkout
  // salvar o pedido antes de limpar o carrinho.
  const salvarPedido = useCallback(
    (pedido: Pedido) => {
      const nova = registrarPedido(pedidos, pedido);
      setPedidos(nova);
      try {
        window.localStorage.setItem(CHAVE_PEDIDOS, JSON.stringify(nova));
      } catch {
        // Histórico é best-effort: sem storage disponível, segue só em memória.
      }
    },
    [pedidos],
  );
  const limparPedidos = useCallback(() => {
    setPedidos([]);
    try {
      window.localStorage.removeItem(CHAVE_PEDIDOS);
    } catch {
      // Mesmo caso best-effort acima.
    }
  }, []);

  const valor = useMemo<LojaContexto>(
    () => ({
      itens,
      favoritos,
      cupom,
      pedidos,
      totalItens: quantidadeItens(itens),
      resumo: resumirCarrinho(itens, cupom),
      adicionar,
      remover,
      definirQtd,
      alternarFavorito,
      aplicarCupom,
      limparCarrinho,
      salvarPedido,
      limparPedidos,
    }),
    [itens, favoritos, cupom, pedidos, adicionar, remover, definirQtd, alternarFavorito, aplicarCupom, limparCarrinho, salvarPedido, limparPedidos],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useLoja(): LojaContexto {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useLoja deve ser usado dentro de <LojaProvider>");
  return contexto;
}
