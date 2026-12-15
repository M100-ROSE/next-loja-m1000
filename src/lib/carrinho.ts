import { produtoPorId } from "./produtos";

export interface ItemCarrinho {
  id: string;
  quantidade: number;
}

export const CUPONS: Record<string, number> = {
  M1000: 10, // 10% de desconto
  BEMVINDO15: 15,
};

export const FRETE_GRATIS_ACIMA_CENTAVOS = 19900; // R$ 199,00
export const FRETE_PADRAO_CENTAVOS = 1990; // R$ 19,90

export function adicionarItem(itens: ItemCarrinho[], id: string, quantidade = 1): ItemCarrinho[] {
  const produto = produtoPorId(id);
  if (!produto || quantidade <= 0) return itens;
  const existente = itens.find((i) => i.id === id);
  if (!existente) {
    return [...itens, { id, quantidade: Math.min(quantidade, produto.estoque) }];
  }
  return itens.map((i) =>
    i.id === id ? { ...i, quantidade: Math.min(produto.estoque, i.quantidade + quantidade) } : i,
  );
}

export function removerItem(itens: ItemCarrinho[], id: string): ItemCarrinho[] {
  return itens.filter((i) => i.id !== id);
}

export function definirQuantidade(itens: ItemCarrinho[], id: string, quantidade: number): ItemCarrinho[] {
  const produto = produtoPorId(id);
  if (!produto) return itens;
  if (quantidade <= 0) return removerItem(itens, id);
  const limitada = Math.min(quantidade, produto.estoque);
  if (!itens.some((i) => i.id === id)) return [...itens, { id, quantidade: limitada }];
  return itens.map((i) => (i.id === id ? { ...i, quantidade: limitada } : i));
}

export function quantidadeItens(itens: ItemCarrinho[]): number {
  return itens.reduce((soma, i) => soma + i.quantidade, 0);
}

export function subtotalCentavos(itens: ItemCarrinho[]): number {
  return itens.reduce((soma, i) => {
    const produto = produtoPorId(i.id);
    return produto ? soma + produto.precoCentavos * i.quantidade : soma;
  }, 0);
}

export function descontoCentavos(subtotal: number, cupom: string | null): number {
  if (!cupom) return 0;
  const percentual = CUPONS[cupom.trim().toUpperCase()];
  if (!percentual) return 0;
  return Math.round((subtotal * percentual) / 100);
}

export function freteCentavos(itens: ItemCarrinho[], subtotalAposDesconto: number): number {
  if (itens.length === 0) return 0;
  return subtotalAposDesconto >= FRETE_GRATIS_ACIMA_CENTAVOS ? 0 : FRETE_PADRAO_CENTAVOS;
}

export interface ResumoCarrinho {
  subtotal: number;
  desconto: number;
  frete: number;
  total: number;
  cupomValido: boolean;
}

export function resumirCarrinho(itens: ItemCarrinho[], cupom: string | null): ResumoCarrinho {
  const subtotal = subtotalCentavos(itens);
  const desconto = descontoCentavos(subtotal, cupom);
  const frete = freteCentavos(itens, subtotal - desconto);
  return {
    subtotal,
    desconto,
    frete,
    total: subtotal - desconto + frete,
    cupomValido: cupom ? cupom.trim().toUpperCase() in CUPONS : false,
  };
}
