/* =========================================================
   Contém Ironia — catálogo, carrinho e pedido no WhatsApp
   ========================================================= */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 2600);
}

/* ---------------- Catálogo ---------------- */
let catAtual = "todos";

function precoHTML(p) {
  return `${p.aPartir ? '<small class="apartir">a partir de</small>' : ""}${p.de ? `<s>${brl(p.de)}</s>` : ""}<b>${brl(p.preco)}</b>`;
}

function renderAbas() {
  $("#abas").innerHTML = CATEGORIAS.map((c) =>
    `<button class="aba${c.id === catAtual ? " on" : ""}" data-cat="${c.id}">${c.icone} ${c.nome}</button>`).join("") +
    `<a class="aba aba-montar" href="#montar">🎨 Monte a sua</a>`;
}

function renderGrade() {
  const q = slug($("#busca").value || "");
  const lista = PRODUTOS.filter((p) => (catAtual === "todos" || p.cats.includes(catAtual)) &&
    (!q || slug(p.nome + " " + p.desc).includes(q)));
  const cat = CATEGORIAS.find((c) => c.id === catAtual);
  $("#titulo-cat").textContent = q ? `Resultados para "${$("#busca").value}"` : `${cat.icone} ${cat.nome}`;
  $("#grade").innerHTML = lista.map((p) => `
    <article class="card" data-id="${p.id}" tabindex="0">
      <div class="foto">${fotoHTML(p)}
        ${esgotado(p) ? '<span class="tag tag-esg">Esgotado</span>' : p.montar ? '<span class="tag tag-perso">🎨 Personalize</span>' : p.de ? '<span class="tag tag-promo">Promo</span>' : ""}</div>
      <div class="info"><h3>${esc(p.nome)}</h3><div class="preco">${precoHTML(p)}</div></div>
      <button class="add" aria-label="Ver ${esc(p.nome)}">${p.montar ? "🎨" : "+"}</button>
    </article>`).join("");
  $("#vazio").hidden = lista.length > 0;
}

/* ---------------- Produto ---------------- */
function abrirProduto(p) {
  let tam = p.tamanhos ? null : "-", qtd = 1;
  const link = location.href.split("#")[0] + "#produto/" + p.id;
  $("#mp-conteudo").innerHTML = `
    ${fotoHTML(p, 'class="fotoaj mp-foto"')}
    <div class="mp-corpo">
      <h2 id="mp-nome">${esc(p.nome)}</h2>
      <div class="preco grande">${precoHTML(p)}</div>
      <p>${esc(p.desc)}</p>
      ${p.medidas || p.peso ? `<p class="mini">${p.medidas ? "📏 " + esc(p.medidas) : ""}${p.medidas && p.peso ? " · " : ""}${p.peso ? "⚖️ " + esc(p.peso) + " g" : ""}</p>` : ""}
      ${esgotado(p) ? '<p class="esg-aviso">😢 Esgotado no momento. Chama no WhatsApp para saber quando chega.</p>' : !p.variacoes && controla(p) && +p.estoque <= 2 ? `<p class="ult">🔥 Últimas ${+p.estoque} unidade${+p.estoque > 1 ? "s" : ""}!</p>` : ""}
      ${p.montar ? `<a class="btn btn-grad largo" href="#montar/${p.montar}">🎨 Montar a minha e ver a prévia</a><p class="mini centro">Escolha tamanho, cor e envie sua arte.</p>` : `
        ${p.tamanhos ? `<h4>Tamanho</h4><div class="chips" id="mp-tam">${p.tamanhos.map((t) => { const v = variacao(p, t), esg = varEsgotada(v);
          return `<button type="button" class="chip${esg ? " esg" : ""}" data-t="${esc(t)}" ${esg ? "disabled" : ""}>${esc(t)}${esg ? " <em>esgotado</em>" : controla(v) && +v.estoque <= 2 ? ` <em>últ. ${+v.estoque}</em>` : ""}</button>`; }).join("")}</div>` : ""}
        ${p.pedeModelo ? `<label class="campo">Qual estampa/modelo você quer?<input id="mp-modelo" placeholder="Ex.: Nirvana, caveira, preto…"></label>` : ""}
        ${p.aPartir ? '<p class="mini">O valor final depende do modelo escolhido. A loja confirma pelo WhatsApp.</p>' : ""}
        <div class="mt-fecha"><div class="qtd"><button type="button" id="mp-menos">−</button><span id="mp-qtd">1</span><button type="button" id="mp-mais">+</button></div>
        <button class="btn btn-grad" id="mp-add" ${esgotado(p) ? "disabled" : ""}>${esgotado(p) ? "Esgotado" : "Adicionar 🛒"}</button></div>`}
      <button class="btn-link" id="mp-share">🔗 Copiar link deste produto</button>
    </div>`;
  $("#modal-produto").hidden = false; document.body.classList.add("travado");
  $("#mp-share").onclick = () => {
    (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast("Link copiado!"), () => prompt("Copie o link:", link));
  };
  if (p.montar) return;
  const tamEl = $("#mp-tam");
  if (tamEl) tamEl.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; tam = b.dataset.t;
    tamEl.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); };
  $("#mp-menos").onclick = () => { qtd = Math.max(1, qtd - 1); $("#mp-qtd").textContent = qtd; };
  $("#mp-mais").onclick = () => { qtd = Math.min(99, qtd + 1); $("#mp-qtd").textContent = qtd; };
  $("#mp-add").onclick = () => {
    if (!tam) { toast("Escolha o tamanho 😉"); return; }
    if (esgotado(p)) return;
    const modelo = ($("#mp-modelo")?.value || "").trim();
    const opcoes = [];
    if (tam !== "-") opcoes.push(["Tamanho", tam]);
    if (modelo) opcoes.push(["Estampa/modelo", modelo]);
    Carrinho.add({ id: p.id, nome: p.nome, thumb: p.foto, preco: p.preco, aPartir: !!p.aPartir, opcoes, qtd, tam: tam !== "-" ? tam : undefined });
    fecharModais(); toast("Adicionado ao carrinho! 🤘");
  };
}

function fecharModais() {
  $("#modal-produto").hidden = true; $("#carrinho").hidden = true; document.body.classList.remove("travado");
  if (location.hash.startsWith("#produto/")) history.replaceState(null, "", location.pathname + location.search);
}

/* ---------------- Carrinho ---------------- */
const Carrinho = (() => {
  let itens = [];
  try { itens = JSON.parse(localStorage.getItem("ci-carrinho") || "[]"); } catch { itens = []; }
  const salvar = () => {
    try { localStorage.setItem("ci-carrinho", JSON.stringify(itens)); }
    catch { try { localStorage.setItem("ci-carrinho", JSON.stringify(itens.filter((i) => !i.personalizado))); } catch {} }
    badge();
  };
  const badge = () => { const n = itens.reduce((s, i) => s + i.qtd, 0); $("#badge").hidden = !n; $("#badge").textContent = n;
    $("#badge").classList.remove("pula"); void $("#badge").offsetWidth; $("#badge").classList.add("pula"); };
  const subtotal = () => itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  return {
    get itens() { return itens; }, subtotal,
    add(i) { itens.push({ ...i, uid: Date.now() + Math.random() }); salvar(); },
    qtd(uid, d) { const i = itens.find((x) => x.uid === uid); if (!i) return; i.qtd += d; if (i.qtd < 1) itens = itens.filter((x) => x !== i); salvar(); },
    remover(uid) { itens = itens.filter((x) => x.uid !== uid); salvar(); },
    limpar() { itens = []; salvar(); },
    badge,
  };
})();

function entregaAtual() { return document.querySelector('input[name="entrega"]:checked').value; }
function taxa() { return entregaAtual() === "tele" ? LOJA.taxaTele : 0; }

function renderCarrinho() {
  const it = Carrinho.itens;
  $("#car-form").hidden = !it.length;
  $("#car-fechada").hidden = LOJA.aberta || !it.length;
  $("#car-enviar").disabled = !LOJA.aberta;
  $("#car-itens").innerHTML = it.length ? it.map((i) => `
    <div class="ci">
      <img src="${i.thumb}" alt="">
      <div class="ci-info">
        <b>${esc(i.nome)}</b>
        <small>${i.opcoes.map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(" · ")}</small>
        ${i.obs ? `<small>Obs.: ${esc(i.obs)}</small>` : ""}
        <span class="ci-preco">${i.aPartir ? "a partir de " : ""}${brl(i.preco * i.qtd)}</span>
      </div>
      <div class="ci-ac">
        <div class="qtd peq"><button data-q="-1" data-u="${i.uid}">−</button><span>${i.qtd}</span><button data-q="1" data-u="${i.uid}">+</button></div>
        <button class="btn-link" data-r="${i.uid}">remover</button>
      </div>
    </div>`).join("") : `<div class="car-vazio"><p>Seu carrinho está vazio 🦇</p><a href="#montar" class="btn btn-grad">🎨 Monte sua personalização</a></div>`;
  const temAPartir = it.some((i) => i.aPartir);
  $("#taxa-tele").textContent = brl(LOJA.taxaTele);
  $("#car-totais").innerHTML = `
    <div><span>Subtotal</span><span>${brl(Carrinho.subtotal())}</span></div>
    <div><span>${entregaAtual() === "tele" ? "Tele" : "Retirada"}</span><span>${taxa() ? brl(taxa()) : "Grátis"}</span></div>
    <div class="tot"><span>Total</span><span>${brl(Carrinho.subtotal() + taxa())}</span></div>
    ${temAPartir ? '<p class="mini">Itens "a partir de": a loja confirma o valor final no WhatsApp.</p>' : ""}`;
}

function abrirCarrinho() { renderCarrinho(); $("#carrinho").hidden = false; document.body.classList.add("travado"); }

function baseURL() { return location.href.split("#")[0].split("?")[0].replace(/index\.html?$/, ""); }

async function enviarPedido(e) {
  e.preventDefault();
  if (!LOJA.aberta) { toast("A loja está fechada agora. Tente mais tarde 🦇"); return; }
  const nome = $("#f-nome").value.trim(), fone = $("#f-fone").value;
  if (!nome) { toast("Informe seu nome."); $("#f-nome").focus(); return; }
  if (!foneValido(fone, true)) { toast("WhatsApp inválido. Use DDD + 9 dígitos."); $("#f-fone").focus(); return; }
  const tele = entregaAtual() === "tele";
  if (tele && (!$("#f-rua").value.trim() || !$("#f-num").value.trim() || !$("#f-bairro").value.trim())) {
    toast("Preencha rua, número e bairro para a tele."); return;
  }
  const btn = $("#car-enviar"); btn.disabled = true; btn.textContent = "Preparando pedido…";
  const codigo = codigoPedido();
  const itens = Carrinho.itens.map(({ uid, ...i }) => i);
  const pedido = { codigo, cliente: { nome, fone: formatarFone(fone) }, itens,
    entrega: tele ? { tipo: "tele", rua: $("#f-rua").value.trim(), num: $("#f-num").value.trim(), bairro: $("#f-bairro").value.trim(), comp: $("#f-comp").value.trim() } : { tipo: "retirada" },
    pagamento: $("#f-pag").value, troco: $("#f-troco").value.trim(), obs: $("#f-obs").value.trim(),
    subtotal: Carrinho.subtotal(), taxa: taxa(), total: Carrinho.subtotal() + taxa(),
    pesoTotal: itens.reduce((s, i) => { const p = PRODUTOS_LOJA.find((x) => x.id === i.id); return s + (p ? pesoDe(p, i.tam) * i.qtd : 0); }, 0) };

  const temPerso = itens.some((i) => i.personalizado);
  if (temPerso) {
    try { await Armazem.salvar(pedido); }
    catch (err) { console.error(err); toast("Não consegui salvar o design. Tente de novo."); btn.disabled = false; btn.textContent = "Enviar pedido no WhatsApp"; return; }
  }

  const L = [];
  L.push("*🦇 Novo pedido — Contém Ironia*");
  L.push(`Pedido: *${codigo}*`, "");
  itens.forEach((i, n) => {
    L.push(`*${i.qtd}x ${i.nome}* — ${i.aPartir ? "a partir de " : ""}${brl(i.preco * i.qtd)}`);
    i.opcoes.forEach(([k, v]) => L.push(`  • ${k}: ${v}`));
    if (i.obs) L.push(`  • Obs.: ${i.obs}`);
    if (i.personalizado) L.push(`  🎨 Ver design: ${baseURL()}design.html?p=${codigo}#item${n + 1}`);
    L.push("");
  });
  L.push(`Subtotal: ${brl(pedido.subtotal)}`);
  L.push(tele ? `Tele: ${brl(pedido.taxa)}` : "Retirada na loja: grátis");
  L.push(`*Total: ${brl(pedido.total)}*`, "");
  L.push(`*Cliente:* ${nome}`, `*WhatsApp:* ${pedido.cliente.fone}`);
  if (tele) { const en = pedido.entrega; L.push(`*Entrega:* Tele — ${en.rua}, ${en.num} — ${en.bairro}, Cachoeirinha${en.comp ? ` (${en.comp})` : ""}`); }
  else L.push("*Entrega:* Retirar na loja");
  L.push(`*Pagamento:* ${pedido.pagamento}${pedido.troco ? ` (troco para R$ ${pedido.troco})` : ""}`);
  if (pedido.obs) L.push(`*Obs.:* ${pedido.obs}`);

  registrarPedidoLocal({ ...pedido, criadoEm: new Date().toISOString(), status: "novo",
    itens: itens.map(({ mockup, original, ...i }) => i) });
  const url = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(L.join("\n"))}`;
  Carrinho.limpar(); renderCarrinho();
  btn.disabled = false; btn.textContent = "Enviar pedido no WhatsApp";
  fecharModais();
  toast("Pedido pronto! Abrindo o WhatsApp…");
  setTimeout(() => (location.href = url), 400);
}

/* ---------------- Rotas ---------------- */
function rota() {
  const h = decodeURIComponent(location.hash.slice(1));
  const montar = h.startsWith("montar");
  $("#v-catalogo").hidden = montar; $("#v-montador").hidden = !montar;
  if (montar) { fecharModais(); Montador.abrir(h.split("/")[1]); window.scrollTo(0, 0); return; }
  if (h.startsWith("produto/")) { const p = PRODUTOS.find((x) => x.id === h.slice(8)); if (p) abrirProduto(p); }
}

/* ---------------- Início ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  if (!LOJA.aberta) { $("#aviso-fechada").hidden = false; $("#aviso-fechada span").textContent = LOJA.avisoFechada || "Você pode montar sua peça e baixar a prévia. Os pedidos voltam assim que abrirmos."; }
  window.addEventListener("storage", (e) => { if (e.key === LOJA_KEY) location.reload(); });
  renderAbas(); renderGrade(); Carrinho.badge(); $("#badge").classList.remove("pula");
  $("#abas").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; catAtual = b.dataset.cat; $("#busca").value = ""; renderAbas(); renderGrade();
    $("#titulo-cat").scrollIntoView({ behavior: "smooth", block: "start" }); };
  $("#busca").oninput = () => renderGrade();
  $("#grade").onclick = (e) => { const c = e.target.closest(".card"); if (c) location.hash = "produto/" + c.dataset.id; };
  $("#grade").onkeydown = (e) => { if (e.key === "Enter") { const c = e.target.closest(".card"); if (c) location.hash = "produto/" + c.dataset.id; } };
  document.addEventListener("click", (e) => {
    if (e.target.matches("[data-fechar]") || e.target.classList.contains("modal") || e.target.classList.contains("gaveta")) fecharModais();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModais(); });
  $("#abrir-carrinho").onclick = abrirCarrinho;
  $("#car-itens").onclick = (e) => {
    const q = e.target.closest("[data-q]"), r = e.target.closest("[data-r]");
    if (q) Carrinho.qtd(+q.dataset.u, +q.dataset.q);
    if (r) Carrinho.remover(+r.dataset.r);
    if (q || r) renderCarrinho();
  };
  document.querySelectorAll('input[name="entrega"]').forEach((r) => (r.onchange = () => { $("#f-endereco").hidden = entregaAtual() !== "tele"; renderCarrinho(); }));
  $("#f-pag").onchange = () => ($("#f-troco-l").hidden = $("#f-pag").value !== "Dinheiro");
  mascaraFone($("#f-fone"));
  $("#car-form").onsubmit = enviarPedido;
  Montador.iniciar();
  window.addEventListener("hashchange", rota); rota();
});
