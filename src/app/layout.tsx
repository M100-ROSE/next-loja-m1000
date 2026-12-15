import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cabecalho } from "@/componentes/Cabecalho";
import { LojaProvider } from "@/lib/LojaContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loja M-1000 — Next.js",
  description: "Loja virtual demonstrativa construída com Next.js (exportação estática), carrinho, cupons e favoritos.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <LojaProvider>
          <Cabecalho />
          <main className="conteudo">{children}</main>
          <footer className="rodape">
            <p>Loja M-1000 · Next.js + exportação estática · Cupom de teste: <strong>M1000</strong> (10% off)</p>
          </footer>
        </LojaProvider>
      </body>
    </html>
  );
}
