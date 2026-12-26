import { iniciar, ouvirFila, el, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  doc, collection, writeBatch, addDoc, updateDoc, serverTimestamp, onSnapshot } from "./firebase.js";

const $ = id => document.getElementById(id);
const { auth, db } = iniciar("barbeiro");
let fila = [], codigos = {}, parar = [];

const avisar = t => $("msg").textContent = t;
const executar = async acao => {
  try { await acao(); avisar(""); }
  catch { avisar("Ação recusada. Confira a conexão e se esta conta é a do barbeiro."); }
};

function botao(texto, acao, classe) {
  const b = el("button", texto, classe);
  b.onclick = () => { b.disabled = true; executar(acao).then(() => b.disabled = false); };
  return b;
}

function remover(id) {
  const lote = writeBatch(db);
  lote.delete(doc(db, "fila", id));
  lote.delete(doc(db, "codigos", id));
  return lote.commit();
}

// 1ª ausência: troca com o 2º. 2ª ausência: sai da fila.
function ausente() {
  const [a, b] = fila;
  if (a.ausencias >= 1) return remover(a.id);
  const lote = writeBatch(db);
  lote.update(doc(db, "fila", a.id), { ausencias: 1, ordem: b ? b.ordem : a.ordem });
  if (b) lote.update(doc(db, "fila", b.id), { ordem: a.ordem });
  return lote.commit();
}

function destaque(c) {
  const d = el("div", c.nome, "grande");
  if (!c.especial) d.append(" ", el("span", codigos[c.id] ?? "…", "senha"));
  return d;
}

function itemFila(c, i) {
  const li = el("li");
  li.append(el("span", (i + 1) + "º", "posicao"),
    el("span", c.nome + (c.especial ? " (especial)" : "") + (c.ausencias ? " · já se ausentou" : "")));
  return li;
}

function desenhar() {
  const a = fila[0], atual = $("atual");
  if (!a) atual.replaceChildren(el("h2", "Ninguém está na fila"));
  else {
    atual.replaceChildren(el("h2", a.emAtendimento ? "Em atendimento" : "Chame o próximo cliente"),
      destaque(a),
      el("p", a.especial ? "Cliente especial: confira apenas o nome." : "Confira o nome e o código."));
    if (a.emAtendimento) atual.append(botao("Concluir atendimento atual", () => remover(a.id), "ok"));
    else atual.append(botao("Iniciar o atendimento", () => updateDoc(doc(db, "fila", a.id), { emAtendimento: true }), "ok"),
      botao("Cliente ausente", ausente, "alerta"));
  }
  $("lista").replaceChildren(...fila.map(itemFila));
}

$("form-login").onsubmit = async ev => {
  ev.preventDefault();
  try { await signInWithEmailAndPassword(auth, $("email").value, $("senha").value); $("senha").value = ""; }
  catch { avisar("E-mail ou senha incorretos."); }
};
$("form-especial").onsubmit = ev => {
  ev.preventDefault();
  const nome = $("especial").value.trim();
  if (!nome) return;
  $("especial").value = "";
  executar(() => addDoc(collection(db, "fila"), { nome, ordem: serverTimestamp(), ausencias: 0, emAtendimento: false, especial: true }));
};
$("sair").onclick = () => signOut(auth);

onAuthStateChanged(auth, usuario => {
  parar.forEach(p => p());
  parar = [];
  $("login").hidden = !!usuario;
  $("painel").hidden = !usuario;
  avisar("");
  if (!usuario) return;
  const falhou = () => { avisar("Sem permissão. Esta conta está cadastrada como barbeiro?"); $("painel").hidden = true; };
  parar = [
    onSnapshot(collection(db, "codigos"), s => { codigos = {}; s.forEach(d => codigos[d.id] = d.data().codigo); desenhar(); }, () => { falhou(); signOut(auth); }),
    ouvirFila(db, f => { fila = f; desenhar(); }, falhou)
  ];
});
