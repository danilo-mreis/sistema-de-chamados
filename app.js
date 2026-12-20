// Sistema de Chamados — Danilo Machado Reis
// Os chamados ficam salvos no navegador (localStorage),
// então não somem quando a página é fechada.

const CHAVE = "chamados-suporte";
let chamados = JSON.parse(localStorage.getItem(CHAVE) || "[]");

// Exemplos para a primeira visita não ficar vazia
if (!localStorage.getItem(CHAVE)) {
  chamados = [
    { id: 1, solicitante: "Maria (Financeiro)", assunto: "Impressora não imprime", prioridade: "Alta", status: "Aberto", data: "19/12/2026" },
    { id: 2, solicitante: "Carlos (Vendas)", assunto: "Computador muito lento ao ligar", prioridade: "Média", status: "Em atendimento", data: "19/12/2026" },
    { id: 3, solicitante: "Ana (RH)", assunto: "Instalar Microsoft Office", prioridade: "Baixa", status: "Resolvido", data: "18/12/2026" }
  ];
  salvar();
}

const lista = document.getElementById("lista");
const busca = document.getElementById("busca");
const filtro = document.getElementById("filtro");

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(chamados));
}

function classeStatus(status) {
  if (status === "Em atendimento") return "atendimento";
  if (status === "Resolvido") return "resolvido";
  return "";
}

function desenhar() {
  const termo = busca.value.toLowerCase();
  const statusFiltro = filtro.value;

  document.getElementById("total").textContent = chamados.length;
  document.getElementById("qtd-aberto").textContent =
    chamados.filter(c => c.status === "Aberto").length;
  document.getElementById("qtd-atendimento").textContent =
    chamados.filter(c => c.status === "Em atendimento").length;
  document.getElementById("qtd-resolvido").textContent =
    chamados.filter(c => c.status === "Resolvido").length;

  const visiveis = chamados.filter(c =>
    (!statusFiltro || c.status === statusFiltro) &&
    (c.solicitante.toLowerCase().includes(termo) ||
     c.assunto.toLowerCase().includes(termo))
  );

  lista.innerHTML = "";
  document.getElementById("vazio").style.display = visiveis.length ? "none" : "block";

  for (const c of visiveis) {
    const item = document.createElement("li");
    item.className = "chamado " + classeStatus(c.status);
    item.innerHTML = `
      <div class="info">
        <div class="assunto">#${c.id} — ${c.assunto}</div>
        <div class="meta">${c.solicitante} · aberto em ${c.data} · ${c.status}</div>
      </div>
      <span class="etiqueta ${c.prioridade}">${c.prioridade}</span>`;

    if (c.status === "Aberto") {
      item.appendChild(botao("Atender", () => mudarStatus(c.id, "Em atendimento")));
    }
    if (c.status !== "Resolvido") {
      item.appendChild(botao("Resolver", () => mudarStatus(c.id, "Resolvido")));
    }
    const excluir = botao("Excluir", () => {
      chamados = chamados.filter(x => x.id !== c.id);
      salvar(); desenhar();
    });
    excluir.className = "excluir";
    item.appendChild(excluir);
    lista.appendChild(item);
  }
}

function botao(texto, acao) {
  const b = document.createElement("button");
  b.textContent = texto;
  b.onclick = acao;
  return b;
}

function mudarStatus(id, status) {
  const chamado = chamados.find(c => c.id === id);
  if (chamado) chamado.status = status;
  salvar(); desenhar();
}

document.getElementById("form-chamado").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const proximoId = chamados.length ? Math.max(...chamados.map(c => c.id)) + 1 : 1;
  chamados.unshift({
    id: proximoId,
    solicitante: document.getElementById("solicitante").value.trim(),
    assunto: document.getElementById("assunto").value.trim(),
    prioridade: document.getElementById("prioridade").value,
    status: "Aberto",
    data: new Date().toLocaleDateString("pt-BR")
  });
  evento.target.reset();
  document.getElementById("prioridade").value = "Média";
  salvar(); desenhar();
});

busca.addEventListener("input", desenhar);
filtro.addEventListener("change", desenhar);
desenhar();
