export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  precoCentavos: number;
  precoAntigoCentavos?: number;
  estoque: number;
  avaliacao: number; // 0–5
  cor: string; // gradiente do cartão
  descricao: string;
}

export const PRODUTOS: Produto[] = [
  { id: "teclado-mecanico", nome: "Teclado Mecânico K87", categoria: "Periféricos", precoCentavos: 34990, precoAntigoCentavos: 42990, estoque: 12, avaliacao: 4.8, cor: "linear-gradient(135deg,#312e81,#7c3aed)", descricao: "Switches táteis, keycaps PBT e conexão USB-C. Ideal para digitar código por horas." },
  { id: "mouse-sem-fio", nome: "Mouse Sem Fio Ergonômico", categoria: "Periféricos", precoCentavos: 12990, estoque: 30, avaliacao: 4.6, cor: "linear-gradient(135deg,#0f766e,#14b8a6)", descricao: "Sensor de 4000 DPI, bateria para 18 meses e formato que poupa o pulso." },
  { id: "monitor-27", nome: "Monitor 27\" 165Hz", categoria: "Monitores", precoCentavos: 149900, precoAntigoCentavos: 179900, estoque: 6, avaliacao: 4.9, cor: "linear-gradient(135deg,#1e3a8a,#2563eb)", descricao: "Painel IPS QHD, 165Hz e 1ms. Espaço de sobra para código e jogos." },
  { id: "notebook-dev", nome: "Notebook DevBook 14", categoria: "Computadores", precoCentavos: 389900, estoque: 4, avaliacao: 4.7, cor: "linear-gradient(135deg,#7c2d12,#ea580c)", descricao: "16GB de RAM, SSD 512GB e tela 2.8K. Roda projetos grandes sem suar." },
  { id: "ssd-1tb", nome: "SSD NVMe 1TB", categoria: "Componentes", precoCentavos: 44990, estoque: 40, avaliacao: 4.8, cor: "linear-gradient(135deg,#713f12,#ca8a04)", descricao: "Leitura de 7000MB/s para boot e builds quase instantâneos." },
  { id: "memoria-16gb", nome: "Memória RAM 16GB DDR5", categoria: "Componentes", precoCentavos: 32990, estoque: 25, avaliacao: 4.7, cor: "linear-gradient(135deg,#065f46,#059669)", descricao: "5600MHz em módulo único — deixe um slot livre para expandir depois." },
  { id: "fone-bluetooth", nome: "Fone Bluetooth Noise Cancelling", categoria: "Áudio", precoCentavos: 59990, precoAntigoCentavos: 74990, estoque: 18, avaliacao: 4.5, cor: "linear-gradient(135deg,#831843,#db2777)", descricao: "Cancelamento ativo de ruído e 40h de bateria para estudar em qualquer lugar." },
  { id: "caixa-som", nome: "Caixa de Som Bookshelf 120W", categoria: "Áudio", precoCentavos: 89990, estoque: 8, avaliacao: 4.6, cor: "linear-gradient(135deg,#701a75,#a21caf)", descricao: "Par de caixas com tweeter de seda e graves limpos para o setup." },
  { id: "cadeira-ergonomica", nome: "Cadeira Ergonômica Mesh", categoria: "Móveis", precoCentavos: 119900, estoque: 7, avaliacao: 4.7, cor: "linear-gradient(135deg,#1e40af,#38bdf8)", descricao: "Encosto em tela, apoio lombar ajustável e braços 4D. Sua coluna agradece." },
  { id: "suporte-monitor", nome: "Suporte Articulado p/ Monitor", categoria: "Móveis", precoCentavos: 18990, estoque: 22, avaliacao: 4.4, cor: "linear-gradient(135deg,#374151,#6b7280)", descricao: "Braço articulado para monitores até 32 pol. Libera espaço na mesa." },
  { id: "hub-usb-c", nome: "Hub USB-C 7-em-1", categoria: "Acessórios", precoCentavos: 15990, precoAntigoCentavos: 21990, estoque: 35, avaliacao: 4.5, cor: "linear-gradient(135deg,#7f1d1d,#ef4444)", descricao: "HDMI 4K, 3 USB-A, leitor de cartão e carregamento PD de 100W." },
  { id: "webcam-full-hd", nome: "Webcam Full HD com Autofoco", categoria: "Periféricos", precoCentavos: 24990, estoque: 15, avaliacao: 4.3, cor: "linear-gradient(135deg,#134e4a,#0d9488)", descricao: "1080p a 30fps, microfone duplo e tampa de privacidade física." },
];

export const CATEGORIAS: string[] = [...new Set(PRODUTOS.map((p) => p.categoria))];

export function produtoPorId(id: string): Produto | undefined {
  return PRODUTOS.find((p) => p.id === id);
}

export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function iniciais(nome: string): string {
  const ignorar = new Set(["com", "sem", "para", "de", "da", "do"]);
  return nome
    .split(/\s+/)
    .filter((parte) => parte.length > 2 && !ignorar.has(parte.toLowerCase()))
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? "")
    .join("");
}
