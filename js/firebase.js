import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Cada página usa um nome de app, para o login do barbeiro não se misturar com o do cliente.
export function iniciar(nome) {
  const app = initializeApp(firebaseConfig, nome);
  return { auth: getAuth(app), db: getFirestore(app) };
}

export function ouvirFila(db, aoMudar, aoFalhar) {
  return onSnapshot(query(collection(db, "fila"), orderBy("ordem")),
    s => aoMudar(s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))),
    aoFalhar);
}

export function el(tag, texto, classe) {
  const e = document.createElement(tag);
  if (texto != null) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") location.reload();
});