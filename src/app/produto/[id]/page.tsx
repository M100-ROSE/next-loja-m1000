import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdicionarCarrinho } from "@/componentes/AdicionarCarrinho";
import { PRODUTOS, formatarReais, iniciais, produtoPorId } from "@/lib/produtos";

export function generateStaticParams() {
  return PRODUTOS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const produto = produtoPorId(id);
  return { title: produto ? `${produto.nome} · Loja M-1000` : "Produto · Loja M-1000" };
}

export default async function PaginaProduto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const produto = produtoPorId(id);
  if (!produto) notFound();

  const relacionados = PRODUTOS.filter((p) => p.categoria === produto.categoria && p.id !== produto.id).slice(0, 3);

  return (
    <>
      <Link href="/" className="voltar">← Voltar à vitrine</Link>
      <div className="produto-detalhe">
        <div className="produto-foto" style={{ background: produto.cor }} aria-hidden>
          <span>{iniciais(produto.nome)}</span>
        </div>
        <div>
          <p className="cartao-categoria">{produto.categoria}</p>
          <h1>{produto.nome}</h1>
          <p className="cartao-avaliacao">{"★".repeat(Math.round(produto.avaliacao))} {produto.avaliacao.toFixed(1)} · {produto.estoque} em estoque</p>
          <p>{produto.descricao}</p>
          <p className="preco-grande">
            {produto.precoAntigoCentavos && <s className="muted">{formatarReais(produto.precoAntigoCentavos)}</s>}{" "}
            <strong>{formatarReais(produto.precoCentavos)}</strong>
          </p>
          <p className="muted">ou 10x de {formatarReais(Math.round(produto.precoCentavos / 10))} sem juros</p>
          <AdicionarCarrinho id={produto.id} estoque={produto.estoque} />
        </div>
      </div>

      {relacionados.length > 0 && (
        <section>
          <h2>Da mesma categoria</h2>
          <ul className="relacionados">
            {relacionados.map((p) => (
              <li key={p.id}>
                <Link href={`/produto/${p.id}`}>{p.nome} — {formatarReais(p.precoCentavos)}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
