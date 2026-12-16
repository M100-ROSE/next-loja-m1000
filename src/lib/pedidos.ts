import type { ItemCarrinho, ResumoCarrinho } from "./carrinho";
import { produtoPorId } from "./produtos";

/** Chave própria do projeto no localStorage (mesmo padrão de `loja-m1000-itens` etc.). */
export const CHAVE_PEDIDOS = "loja-m1000-pedidos";
/** Teto do histórico: ao passar disso, os pedidos mais antigos são descartados. */
export const LIMITE_PEDIDOS = 50;

export interface ItemPedido {
  id: string;
  nome: string;
  quantidade: number;
  precoCentavos: number;
}

export interface Pedido {
  id: string;
  /** ISO 8601 gerado no momento da confirmação do checkout. */
  data: string;
  itens: ItemPedido[];
  subtotalCentavos: number;
  descontoCentavos: number;
  freteCentavos: number;
  totalCentavos: number;
  cupom: string | null;
}

/**
 * Registra um pedido no início da lista (mais recentes primeiro), sem mutar a
 * lista original, respeitando o teto de {@link LIMITE_PEDIDOS}.
 */
export function registrarPedido(lista: readonly Pedido[], pedido: Pedido): Pedido[] {
  return [pedido, ...lista].slice(0, LIMITE_PEDIDOS);
}

/** Mais recentes primeiro (por `data`); empates mantêm a ordem recebida. Não muta a entrada. */
export function ordenarPedidosRecentes(lista: readonly Pedido[]): Pedido[] {
  const tempo = (data: string): number => {
    const t = Date.parse(data);
    return Number.isNaN(t) ? 0 : t;
  };
  return lista
    .map((pedido, indice) => ({ pedido, indice }))
    .sort((a, b) => tempo(b.pedido.data) - tempo(a.pedido.data) || a.indice - b.indice)
    .map(({ pedido }) => pedido);
}

/**
 * Monta o snapshot imutável de um pedido a partir dos itens/resumo atuais do
 * carrinho. Nome e preço são copiados do catálogo no momento da compra, para o
 * histórico continuar legível mesmo se o catálogo mudar. Itens desconhecidos
 * ou com quantidade inválida são ignorados. Função pura: `id` e `data` são
 * injetados por quem chama.
 */
export function criarPedido(entrada: {
  id: string;
  data: string;
  itens: readonly ItemCarrinho[];
  resumo: ResumoCarrinho;
  cupom: string | null;
}): Pedido {
  const itens: ItemPedido[] = [];
  for (const item of entrada.itens) {
    const produto = produtoPorId(item.id);
    if (!produto || !Number.isFinite(item.quantidade) || item.quantidade <= 0) continue;
    itens.push({
      id: produto.id,
      nome: produto.nome,
      quantidade: item.quantidade,
      precoCentavos: produto.precoCentavos,
    });
  }
  const cupom = entrada.cupom?.trim().toUpperCase() || null;
  return {
    id: entrada.id,
    data: entrada.data,
    itens,
    subtotalCentavos: entrada.resumo.subtotal,
    descontoCentavos: entrada.resumo.desconto,
    freteCentavos: entrada.resumo.frete,
    totalCentavos: entrada.resumo.total,
    cupom,
  };
}

function numeroFinito(valor: unknown, padrao = 0): number {
  return typeof valor === "number" && Number.isFinite(valor) ? valor : padrao;
}

function normalizarPedido(valor: unknown): Pedido | null {
  if (typeof valor !== "object" || valor === null) return null;
  const bruto = valor as Record<string, unknown>;
  if (typeof bruto.id !== "string" || !bruto.id) return null;
  if (typeof bruto.data !== "string" || !bruto.data) return null;
  if (!Array.isArray(bruto.itens)) return null;

  const itens: ItemPedido[] = [];
  for (const item of bruto.itens) {
    if (typeof item !== "object" || item === null) return null;
    const i = item as Record<string, unknown>;
    if (typeof i.id !== "string" || !i.id) return null;
    const quantidade = numeroFinito(i.quantidade, 0);
    if (quantidade <= 0) return null;
    itens.push({
      id: i.id,
      nome: typeof i.nome === "string" && i.nome ? i.nome : i.id,
      quantidade,
      precoCentavos: Math.max(0, numeroFinito(i.precoCentavos, 0)),
    });
  }

  return {
    id: bruto.id,
    data: bruto.data,
    itens,
    subtotalCentavos: Math.max(0, numeroFinito(bruto.subtotalCentavos)),
    descontoCentavos: Math.max(0, numeroFinito(bruto.descontoCentavos)),
    freteCentavos: Math.max(0, numeroFinito(bruto.freteCentavos)),
    totalCentavos: Math.max(0, numeroFinito(bruto.totalCentavos)),
    cupom: typeof bruto.cupom === "string" && bruto.cupom ? bruto.cupom : null,
  };
}

/**
 * Leitura segura do conteúdo do localStorage: aceita o bruto (`string | null`),
 * devolve `[]` para JSON inválido, não-array, entradas malformadas ou vazio —
 * nunca lança. Também aplica o teto de {@link LIMITE_PEDIDOS}.
 */
export function lerPedidos(bruto: string | null | undefined): Pedido[] {
  if (!bruto) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(bruto);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const pedidos: Pedido[] = [];
  for (const item of parsed) {
    const normalizado = normalizarPedido(item);
    if (normalizado) pedidos.push(normalizado);
  }
  return pedidos.slice(0, LIMITE_PEDIDOS);
}
