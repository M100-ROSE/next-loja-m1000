import { describe, expect, it } from "vitest";
import { ordenarProdutos } from "./ordenacao";
import type { ProdutoOrdenavel } from "./ordenacao";

interface ItemTeste extends ProdutoOrdenavel {
  id: string;
}

const base: ItemTeste[] = [
  { id: "mouse", nome: "Mouse", precoCentavos: 12990, avaliacao: 4.6 },
  { id: "teclado", nome: "Teclado", precoCentavos: 34990, avaliacao: 4.8 },
  { id: "monitor", nome: "Monitor", precoCentavos: 149900, avaliacao: 4.9 },
  { id: "hub", nome: "Hub USB-C", precoCentavos: 15990, avaliacao: 4.5 },
];

const ids = (lista: { id: string }[]) => lista.map((i) => i.id);

describe("ordenarProdutos", () => {
  it("relevância mantém a ordem recebida e devolve uma cópia nova", () => {
    const resultado = ordenarProdutos(base, "relevancia");
    expect(ids(resultado)).toEqual(["mouse", "teclado", "monitor", "hub"]);
    expect(resultado).not.toBe(base);
  });

  it("menor preço ordena do mais barato para o mais caro", () => {
    expect(ids(ordenarProdutos(base, "menor-preco"))).toEqual(["mouse", "hub", "teclado", "monitor"]);
  });

  it("maior preço ordena do mais caro para o mais barato", () => {
    expect(ids(ordenarProdutos(base, "maior-preco"))).toEqual(["monitor", "teclado", "hub", "mouse"]);
  });

  it("nome A–Z ordena ignorando maiúsculas e acentos", () => {
    const lista: ItemTeste[] = [
      { id: "casa", nome: "casa", precoCentavos: 100 },
      { id: "abaco", nome: "Ábaco", precoCentavos: 100 },
      { id: "banana", nome: "Banana", precoCentavos: 100 },
    ];
    expect(ids(ordenarProdutos(lista, "nome-az"))).toEqual(["abaco", "banana", "casa"]);
  });

  it("melhor avaliação ordena da maior nota para a menor", () => {
    expect(ids(ordenarProdutos(base, "avaliacao"))).toEqual(["monitor", "teclado", "mouse", "hub"]);
  });

  it("desempate estável: mesmo preço e mesmo nome preservam a ordem original", () => {
    const lista: ItemTeste[] = [
      { id: "primeiro", nome: "Cabo", precoCentavos: 1000, avaliacao: 4 },
      { id: "segundo", nome: "Cabo", precoCentavos: 1000, avaliacao: 4 },
      { id: "terceiro", nome: "Cabo", precoCentavos: 1000, avaliacao: 4 },
    ];
    expect(ids(ordenarProdutos(lista, "menor-preco"))).toEqual(["primeiro", "segundo", "terceiro"]);
    expect(ids(ordenarProdutos(lista, "nome-az"))).toEqual(["primeiro", "segundo", "terceiro"]);
  });

  it("desempate por nome quando o preço empata", () => {
    const lista: ItemTeste[] = [
      { id: "z", nome: "Zebra", precoCentavos: 5000 },
      { id: "a", nome: "Abelha", precoCentavos: 5000 },
    ];
    expect(ids(ordenarProdutos(lista, "menor-preco"))).toEqual(["a", "z"]);
    expect(ids(ordenarProdutos(lista, "maior-preco"))).toEqual(["a", "z"]);
  });

  it("não muta a lista de entrada", () => {
    const lista = [...base];
    ordenarProdutos(lista, "menor-preco");
    ordenarProdutos(lista, "nome-az");
    expect(ids(lista)).toEqual(["mouse", "teclado", "monitor", "hub"]);
  });

  it("lista vazia devolve lista vazia", () => {
    expect(ordenarProdutos([], "menor-preco")).toEqual([]);
    expect(ordenarProdutos([], "relevancia")).toEqual([]);
  });
});
