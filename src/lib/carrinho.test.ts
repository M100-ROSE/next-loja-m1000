import { describe, expect, it } from "vitest";
import {
  adicionarItem,
  definirQuantidade,
  quantidadeItens,
  removerItem,
  resumirCarrinho,
} from "./carrinho";
import { PRODUTOS, produtoPorId } from "./produtos";

describe("catálogo", () => {
  it("tem pelo menos 12 produtos com preços válidos", () => {
    expect(PRODUTOS.length).toBeGreaterThanOrEqual(12);
    for (const p of PRODUTOS) {
      expect(p.precoCentavos).toBeGreaterThan(0);
      expect(p.estoque).toBeGreaterThan(0);
    }
  });

  it("busca produto por id", () => {
    expect(produtoPorId("ssd-1tb")?.nome).toContain("SSD");
    expect(produtoPorId("inexistente")).toBeUndefined();
  });
});

describe("carrinho", () => {
  it("adiciona item novo e soma repetido respeitando o estoque", () => {
    const mouse = PRODUTOS.find((p) => p.id === "mouse-sem-fio")!;
    let itens = adicionarItem([], mouse.id, 2);
    expect(quantidadeItens(itens)).toBe(2);
    itens = adicionarItem(itens, mouse.id, 1000);
    expect(itens[0].quantidade).toBe(mouse.estoque);
  });

  it("ignora produto desconhecido e quantidade zero", () => {
    expect(adicionarItem([], "nao-existe")).toEqual([]);
    expect(adicionarItem([], "ssd-1tb", 0)).toEqual([]);
  });

  it("define quantidade, remove ao zerar e remove item", () => {
    let itens = adicionarItem([], "hub-usb-c", 1);
    itens = definirQuantidade(itens, "hub-usb-c", 3);
    expect(itens[0].quantidade).toBe(3);
    itens = definirQuantidade(itens, "hub-usb-c", 0);
    expect(itens).toEqual([]);
    itens = adicionarItem(itens, "hub-usb-c", 1);
    expect(removerItem(itens, "hub-usb-c")).toEqual([]);
  });

  it("calcula subtotal em centavos", () => {
    const itens = [{ id: "mouse-sem-fio", quantidade: 2 }];
    const resumo = resumirCarrinho(itens, null);
    expect(resumo.subtotal).toBe(12990 * 2);
  });

  it("aplica cupom M1000 de 10% e reconhece cupom inválido", () => {
    const itens = [{ id: "ssd-1tb", quantidade: 1 }]; // 44990
    const comCupom = resumirCarrinho(itens, "m1000");
    expect(comCupom.cupomValido).toBe(true);
    expect(comCupom.desconto).toBe(4499);
    const invalido = resumirCarrinho(itens, "BLACKFRIDAY");
    expect(invalido.cupomValido).toBe(false);
    expect(invalido.desconto).toBe(0);
  });

  it("frete grátis acima de R$ 199 e cobrado abaixo", () => {
    const caro = resumirCarrinho([{ id: "ssd-1tb", quantidade: 1 }], null);
    expect(caro.frete).toBe(0);
    const barato = resumirCarrinho([{ id: "mouse-sem-fio", quantidade: 1 }], null);
    expect(barato.frete).toBe(1990);
    expect(barato.total).toBe(12990 + 1990);
    const vazio = resumirCarrinho([], null);
    expect(vazio.frete).toBe(0);
    expect(vazio.total).toBe(0);
  });
});
