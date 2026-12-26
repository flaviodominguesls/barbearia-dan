import { iniciar, ouvirFila, el, signInAnonymously, doc, writeBatch, serverTimestamp, onSnapshot } from "./firebase.js";

const $ = id => document.getElementById(id);
const { auth, db } = iniciar("cliente");
let fila = [], codigo = null, uid;

function desenhar() {
  const i = fila.findIndex(c => c.id === uid), eu = fila[i];
  document.body.classList.toggle("vez", i === 0);
  $("entrar").hidden = !!eu;
  $("meu").hidden = !eu;
  if (!eu) return;
  const titulo = i === 0 ? (eu.emAtendimento ? "Você está em atendimento" : "É a sua vez! Fale a senha pro barbeiro!")
    : eu.ausencias ? "Você se atrasou e voltou para o modo de espera" : "Aguarde sua vez, " + eu.nome;  $("meu").replaceChildren(el("h2", titulo), el("p", "Guarde essa senha abaixo. Não mostre para ninguém. Sua posição atual é: " + (i + 1) + "º"),
    el("div", codigo ?? "…", "grande"));
  if (eu.ausencias) $("meu").append(el("p", "Na próxima ausência você sairá da fila.", "alerta-ausencia"));
}

const falhou = () => $("msg").textContent = "Não foi possível conectar. Recarregue a página.";

$("form-cliente").onsubmit = async ev => {
  ev.preventDefault();
  const nome = $("nome").value.trim();
  if (!nome) return;
  const botao = ev.submitter;
  botao.disabled = true;
  const novo = String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
  const lote = writeBatch(db);
  lote.set(doc(db, "codigos", uid), { codigo: novo });
  lote.set(doc(db, "fila", uid), { nome, ordem: serverTimestamp(), ausencias: 0, emAtendimento: false, especial: false });
  try { await lote.commit(); $("msg").textContent = ""; }
  catch { $("msg").textContent = "Não foi possível entrar na fila."; }
  botao.disabled = false;
};

try {
  await auth.authStateReady();
  uid = (auth.currentUser ?? (await signInAnonymously(auth)).user).uid;
  onSnapshot(doc(db, "codigos", uid), s => { codigo = s.data()?.codigo; desenhar(); }, falhou);
  ouvirFila(db, f => { fila = f; $("msg").textContent = ""; desenhar(); }, falhou);
} catch { falhou(); }

