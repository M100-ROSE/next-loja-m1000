/**
 * Ordenação pura do catálogo — sem efeitos colaterais, não muta a lista de entrada.
 * Critérios de desempate determinísticos: primeiro o nome (A–Z, pt-BR sem
 * diferenciar maiúsculas/acentos) e, persistindo o empate, a ordem original
 * (ordenação estável), para o resultado nunca depender do motor de sort.
 */
export interface ProdutoOrdenavel {
  nome: string;
  precoCentavos: number;
  avaliacao?: number;
}

export type CriterioOrdenacao = "relevancia" | "menor-preco" | "maior-preco" | "nome-az" | "avaliacao";

function compararNomes(a: string, b: string): number {
  return a.localeCompare(b, "pt-BR", { sensitivity: "base", numeric: true });
}

export function ordenarProdutos<T extends ProdutoOrdenavel>(
  lista: readonly T[],
  criterio: CriterioOrdenacao,
): T[] {
  const decorado = lista.map((item, indice) => ({ item, indice }));
  const porNomeEstavel = (
    a: (typeof decorado)[number],
    b: (typeof decorado)[number],
  ): number => compararNomes(a.item.nome, b.item.nome) || a.indice - b.indice;

  switch (criterio) {
    case "menor-preco":
      decorado.sort((a, b) => a.item.precoCentavos - b.item.precoCentavos || porNomeEstavel(a, b));
      break;
    case "maior-preco":
      decorado.sort((a, b) => b.item.precoCentavos - a.item.precoCentavos || porNomeEstavel(a, b));
      break;
    case "nome-az":
      decorado.sort(porNomeEstavel);
      break;
    case "avaliacao":
      decorado.sort(
        (a, b) => (b.item.avaliacao ?? 0) - (a.item.avaliacao ?? 0) || porNomeEstavel(a, b),
      );
      break;
    case "relevancia":
    default:
      // Relevância = ordem original recebida (já filtrada pela busca/categoria).
      break;
  }

  return decorado.map(({ item }) => item);
}
