# Fila da barbearia

`index.html` é a página do cliente; `barbeiro.html`, o painel do barbeiro.

## Configurar o Firebase
1. Crie um projeto em console.firebase.google.com e adicione um app Web.
2. Copie a configuração para `js/firebase-config.js`.
3. Em Authentication > Método de login, ative **Anônimo** e **E-mail/senha**.
4. Em Authentication > Usuários, crie a conta do barbeiro e copie o UID.
5. Crie o banco em Firestore Database.
6. No Firestore, crie a coleção `barbeiros` com um documento cujo ID é esse UID (um campo qualquer, ex.: `ativo: true`).
7. Em Firestore > Regras, cole o conteúdo de `firestore.rules` e publique.

## Testar no computador
    python -m http.server 8000
Abra http://localhost:8000 (abrir o arquivo com duplo clique não funciona).

## Publicar no GitHub Pages
Envie os arquivos para um repositório e, em Settings > Pages, escolha a branch `main` e a pasta `/ (root)`.