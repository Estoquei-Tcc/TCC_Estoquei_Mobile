import { collection, getDocs, query, where } from "firebase/firestore";
import { db, autenticacao } from "./Firebase"; // ajuste o caminho se necessário

// ---------- utilitários ----------

export function moeda(valor: number): string {
  const [inteiro, centavos] = valor.toFixed(2).split(".");
  return "R$ " + inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + centavos;
}

async function pegar(nome: string): Promise<any[]> {
  const uid = autenticacao.currentUser?.uid;
  if (!uid) return [];
  const q = query(collection(db, nome), where("usuarioId", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

function paraData(ts: any): Date {
  return ts?.toDate ? ts.toDate() : new Date(ts);
}

function mesmoMes(d: Date, hoje: Date) {
  return d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear();
}

function mesmoDia(d: Date, hoje: Date) {
  return mesmoMes(d, hoje) && d.getDate() === hoje.getDate();
}

const DIAS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

// ---------- DASHBOARD ----------

export async function carregarDashboard() {
  const [produtos, categorias, historico] = await Promise.all([
    pegar("produtos"),
    pegar("categorias"),
    pegar("historico"),
  ]);

  const hoje = new Date();
  const saidas = historico.filter((h) => h.entrasai === "saida");

  // vendas de hoje
  const saidasHoje = saidas.filter((h) => mesmoDia(paraData(h.data), hoje));
  const vendasHoje = saidasHoje.reduce((s, h) => s + (h.precoTotal || 0), 0);
  const itensHoje = saidasHoje.reduce((s, h) => s + (h.quantidade || 0), 0);

  // produto em destaque = mais vendido no mês
  const porProduto: Record<string, { nome: string; qtd: number }> = {};
  saidas
    .filter((h) => mesmoMes(paraData(h.data), hoje))
    .forEach((h) => {
      const chave = h.produtoId;
      if (!porProduto[chave]) porProduto[chave] = { nome: h.nomeProduto, qtd: 0 };
      porProduto[chave].qtd += h.quantidade || 0;
    });
  const destaque = Object.values(porProduto).sort((a, b) => b.qtd - a.qtd)[0];

  // alertas de estoque
  const zerados = produtos.filter((p) => (p.estoque || 0) === 0).length;
  const baixos = produtos.filter(
    (p) => (p.estoque || 0) > 0 && (p.estoque || 0) <= (p.qtdMin || 0)
  ).length;

  return {
    totalProdutos: produtos.length,
    totalCategorias: categorias.length,
    vendasHoje, // use moeda(vendasHoje)
    itensVendidosHoje: itensHoje,
    produtoDestaque: destaque ? destaque.nome : "Nenhum",
    alertas: zerados + baixos,
    zerados,
    baixos,
  };
}

// ---------- RELATÓRIO (mês atual) ----------

export async function carregarRelatorio() {
  const [produtos, historico] = await Promise.all([
    pegar("produtos"),
    pegar("historico"),
  ]);

  const hoje = new Date();
  const doMes = historico.filter((h) => mesmoMes(paraData(h.data), hoje));
  const saidas = doMes.filter((h) => h.entrasai === "saida");
  const entradas = doMes.filter((h) => h.entrasai === "entrada");

  const receita = saidas.reduce((s, h) => s + (h.precoTotal || 0), 0);
  const gastosFornecedores = entradas.reduce((s, h) => s + (h.precoTotal || 0), 0);
  const lucro = receita - gastosFornecedores;

  const produtosVendidos = saidas.reduce((s, h) => s + (h.quantidade || 0), 0);
  const ticketMedio = saidas.length > 0 ? receita / saidas.length : 0;

  // categoria líder (por valor vendido)
  const categoriaDoProduto: Record<string, string> = {};
  produtos.forEach((p) => (categoriaDoProduto[p.id] = p.categoria));
  const porCategoria: Record<string, number> = {};
  saidas.forEach((h) => {
    const cat = categoriaDoProduto[h.produtoId] || "Sem categoria";
    porCategoria[cat] = (porCategoria[cat] || 0) + (h.precoTotal || 0);
  });
  const categoriaLider =
    Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

  // melhor dia da semana (por valor vendido)
  const porDia: Record<number, number> = {};
  saidas.forEach((h) => {
    const dia = paraData(h.data).getDay();
    porDia[dia] = (porDia[dia] || 0) + (h.precoTotal || 0);
  });
  const melhor = Object.entries(porDia).sort((a, b) => b[1] - a[1])[0];
  const melhorDia = melhor ? DIAS[Number(melhor[0])] : "-";

  // pendências
  const produtosZerados = produtos.filter((p) => (p.estoque || 0) === 0).length;
  const estoqueBaixo = produtos.filter(
    (p) => (p.estoque || 0) > 0 && (p.estoque || 0) <= (p.qtdMin || 0)
  ).length;

  return {
    gastos: gastosFornecedores,
    gastosFornecedores,
    receita,
    lucro,
    produtosVendidos,
    ticketMedio,
    categoriaLider,
    melhorDia,
    produtosZerados,
    estoqueBaixo,
  };
}