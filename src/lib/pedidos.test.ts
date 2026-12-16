import { describe, expect, it } from "vitest";
import { resumirCarrinho } from "./carrinho";
import {
  CHAVE_PEDIDOS,
  LIMITE_PEDIDOS,
  criarPedido,
  lerPedidos,
  ordenarPedidosRecentes,
  registrarPedido,
} from "./pedidos";
import type { Pedido } from "./pedidos";

function pedidoExemplo(id: string, data = "2026-01-01T10:00:00.000Z"): Pedido {
  return {
    id,
    data,
    itens: [{ id: "mouse-sem-fio", nome: "Mouse Sem Fio Ergonômico", quantidade: 1, precoCentavos: 12990 }],
    subtotalCentavos: 12990,
    descontoCentavos: 0,
    freteCentavos: 1990,
    totalCentavos: 14980,
    cupom: null,
  };
}

describe("registrarPedido", () => {
  it("coloca o pedido novo primeiro (mais recente) sem mutar a lista original", () => {
    const lista = [pedidoExemplo("antigo")];
    const resultado = registrarPedido(lista, pedidoExemplo("novo"));
    expect(resultado.map((p) => p.id)).toEqual(["novo", "antigo"]);
    expect(lista.map((p) => p.id)).toEqual(["antigo"]);
    expect(resultado).not.toBe(lista);
  });

  it("respeita o teto de pedidos descartando os mais antigos", () => {
    expect(LIMITE_PEDIDOS).toBe(50);
    let lista: Pedido[] = [];
    for (let n = 0; n < LIMITE_PEDIDOS + 5; n++) {
      lista = registrarPedido(lista, pedidoExemplo(`pedido-${n}`));
    }
    expect(lista).toHaveLength(LIMITE_PEDIDOS);
    expect(lista[0].id).toBe(`pedido-${LIMITE_PEDIDOS + 4}`);
    expect(lista[lista.length - 1].id).toBe("pedido-5");
  });
});

describe("ordenarPedidosRecentes", () => {
  it("ordena por data descrescente sem mutar a entrada", () => {
    const lista = [
      pedidoExemplo("meio", "2026-02-01T10:00:00.000Z"),
      pedidoExemplo("velho", "2026-01-01T10:00:00.000Z"),
      pedidoExemplo("novo", "2026-03-01T10:00:00.000Z"),
    ];
    expect(ordenarPedidosRecentes(lista).map((p) => p.id)).toEqual(["novo", "meio", "velho"]);
    expect(lista.map((p) => p.id)).toEqual(["meio", "velho", "novo"]);
  });
});

describe("criarPedido", () => {
  it("fotografa itens, totais, frete e cupom do carrinho no momento da compra", () => {
    const itens = [
      { id: "mouse-sem-fio", quantidade: 2 },
      { id: "inexistente", quantidade: 1 },
    ];
    const resumo = resumirCarrinho(itens, "m1000");
    const pedido = criarPedido({ id: "M1000-123456", data: "2026-01-02T12:00:00.000Z", itens, resumo, cupom: "m1000" });

    expect(pedido.id).toBe("M1000-123456");
    expect(pedido.data).toBe("2026-01-02T12:00:00.000Z");
    expect(pedido.cupom).toBe("M1000");
    expect(pedido.itens).toEqual([
      { id: "mouse-sem-fio", nome: "Mouse Sem Fio Ergonômico", quantidade: 2, precoCentavos: 12990 },
    ]);
    expect(pedido.subtotalCentavos).toBe(resumo.subtotal);
    expect(pedido.descontoCentavos).toBe(resumo.desconto);
    expect(pedido.freteCentavos).toBe(resumo.frete);
    expect(pedido.totalCentavos).toBe(resumo.total);
  });
});

describe("lerPedidos (leitura segura do localStorage)", () => {
  it("usa a chave própria do projeto", () => {
    expect(CHAVE_PEDIDOS).toBe("loja-m1000-pedidos");
  });

  it("devolve [] para vazio, nulo ou JSON inválido", () => {
    expect(lerPedidos(null)).toEqual([]);
    expect(lerPedidos(undefined)).toEqual([]);
    expect(lerPedidos("")).toEqual([]);
    expect(lerPedidos("{json invalido")).toEqual([]);
    expect(lerPedidos("nao-e-json")).toEqual([]);
  });

  it("devolve [] quando o JSON não é uma lista", () => {
    expect(lerPedidos(JSON.stringify({ id: "x" }))).toEqual([]);
    expect(lerPedidos(JSON.stringify("texto"))).toEqual([]);
    expect(lerPedidos(JSON.stringify(42))).toEqual([]);
  });

  it("ignora pedidos malformados e preserva os válidos", () => {
    const bruto = JSON.stringify([pedidoExemplo("ok"), { id: 123 }, null, "lixo", { id: "sem-data" }]);
    expect(lerPedidos(bruto).map((p) => p.id)).toEqual(["ok"]);
  });

  it("faz round-trip com JSON.stringify(registrarPedido(...))", () => {
    const lista = registrarPedido([], pedidoExemplo("pedido-1"));
    expect(lerPedidos(JSON.stringify(lista))).toEqual(lista);
  });
});
