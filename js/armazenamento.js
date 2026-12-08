/* Guarda os designs do pedido para a loja abrir pelo link.
   - Com FIREBASE_CONFIG: envia imagens ao Storage e o pedido ao Firestore (abre em qualquer aparelho).
   - Sem FIREBASE_CONFIG (demonstração): guarda no IndexedDB deste navegador. */

const Armazem = (() => {
  const usaFirebase = () => !!(typeof FIREBASE_CONFIG !== "undefined" && FIREBASE_CONFIG);
  let fb = null;

  async function carregarFirebase() {
    if (fb) return fb;
    const v = "10.12.2";
    for (const m of ["app", "firestore", "storage"]) {
      await new Promise((ok, erro) => {
        const s = document.createElement("script");
        s.src = `https://www.gstatic.com/firebasejs/${v}/firebase-${m}-compat.js`;
        s.onload = ok; s.onerror = erro; document.head.appendChild(s);
      });
    }
    firebase.initializeApp(FIREBASE_CONFIG);
    fb = { db: firebase.firestore(), st: firebase.storage() };
    return fb;
  }

  function idb() {
    return new Promise((ok, erro) => {
      const r = indexedDB.open("contem-ironia", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("pedidos", { keyPath: "codigo" });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error);
    });
  }

  async function salvar(pedido) {
    if (usaFirebase()) {
      const { db, st } = await carregarFirebase();
      const copia = JSON.parse(JSON.stringify(pedido));
      for (let i = 0; i < copia.itens.length; i++) {
        const it = copia.itens[i];
        if (!it.personalizado) continue;
        for (const campo of ["mockup", "original", "originalVerso"]) {
          if (!it[campo]) continue;
          const ref = st.ref(`pedidos/${pedido.codigo}/item${i + 1}-${campo}.png`);
          await ref.putString(it[campo], "data_url");
          it[campo] = await ref.getDownloadURL();
        }
      }
      copia.criadoEm = new Date().toISOString();
      await db.collection("pedidos").doc(pedido.codigo).set(copia);
      return;
    }
    const db = await idb();
    await new Promise((ok, erro) => {
      const tx = db.transaction("pedidos", "readwrite");
      tx.objectStore("pedidos").put({ ...pedido, criadoEm: new Date().toISOString() });
      tx.oncomplete = ok; tx.onerror = () => erro(tx.error);
    });
  }

  async function buscar(codigo) {
    if (usaFirebase()) {
      const { db } = await carregarFirebase();
      const d = await db.collection("pedidos").doc(codigo).get();
      return d.exists ? d.data() : null;
    }
    const db = await idb();
    return new Promise((ok, erro) => {
      const r = db.transaction("pedidos").objectStore("pedidos").get(codigo);
      r.onsuccess = () => ok(r.result || null);
      r.onerror = () => erro(r.error);
    });
  }

  return { salvar, buscar, modoDemo: () => !usaFirebase() };
})();
