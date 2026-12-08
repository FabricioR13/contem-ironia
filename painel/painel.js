/* =========================================================
   Painel da loja — Contém Ironia (demonstração)
   Dados no navegador (localStorage). Na versão final: Firebase
   (Auth + Firestore com regras isAdmin()).
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 2400); }

const CAT_ENT = ["Venda balcão", "Venda site/WhatsApp", "Encomenda (sinal)", "Outros"];
const CAT_SAI = ["Material/insumos", "Fornecedor/mercadoria", "Aluguel", "Contas (luz, água, internet)", "Embalagem", "Entrega/tele", "Outros"];

let L = lerLoja();
L.produtos = (L.produtos || clone(PRODUTOS_PADRAO)).map(normalizar);
if (!L.caixa) L.caixa = [];
if (L.aberta == null) L.aberta = true;
if (!L.senha) L.senha = "ironia";
const gravar = () => salvarLoja(L);

const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
let mes = hoje().slice(0, 7);
const nomeMes = (m) => { const [a, n] = m.split("-"); return new Date(a, n - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }); };
const src = (f) => (/^(data:|https?:|\/)/.test(f) ? f : "../" + f);
const foto = (p, extra) => fotoHTML({ ...p, foto: src(p.foto) }, extra);
const pedidos = () => { try { return JSON.parse(localStorage.getItem("ci-pedidos") || "[]"); } catch { return []; } };
const salvarPedidos = (l) => localStorage.setItem("ci-pedidos", JSON.stringify(l));
const temEstoque = (p) => controla(p);
const fmtPeso = (g) => (g >= 1000 ? (g / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " kg" : g + " g");

/* ---------------- Login ---------------- */
function entrar() { $("#login").hidden = true; $("#app").hidden = false; render(); }
$("#form-login").onsubmit = (e) => {
  e.preventDefault();
  if ($("#senha").value === L.senha) { sessionStorage.setItem("ci-painel", "1"); entrar(); }
  else { toast("Senha incorreta"); $("#senha").select(); }
};

/* ---------------- Navegação ---------------- */
let vwAtual = "inicio";
$(".p-nav").onclick = (e) => { const b = e.target.closest("button"); if (b) irPara(b.dataset.vw); };
function irPara(v) {
  vwAtual = v;
  $$(".p-nav button").forEach((b) => b.classList.toggle("on", b.dataset.vw === v));
  $$(".vw").forEach((m) => (m.hidden = m.id !== "vw-" + v));
  window.scrollTo(0, 0); render();
}
$$("[data-mes]").forEach((b) => (b.onclick = () => {
  const [a, n] = mes.split("-").map(Number), d = new Date(a, n - 1 + +b.dataset.mes, 1);
  mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; render();
}));

function totaisMes(m = mes) {
  const l = L.caixa.filter((c) => c.data.startsWith(m));
  const ent = l.filter((c) => c.tipo === "entrada").reduce((s, c) => s + c.valor, 0);
  const sai = l.filter((c) => c.tipo === "saida").reduce((s, c) => s + c.valor, 0);
  return { l, ent, sai, saldo: ent - sai };
}

function render() {
  $$(".mes-nome").forEach((e) => (e.textContent = nomeMes(mes)));
  const novos = pedidos().filter((p) => p.status === "novo").length;
  $("#nav-novos").hidden = !novos; $("#nav-novos").textContent = novos;
  ({ inicio: rInicio, pedidos: rPedidos, produtos: rProdutos, caixa: rCaixa, loja: rLoja })[vwAtual]();
}

/* ---------------- Início ---------------- */
function rInicio() {
  const b = $("#btn-status");
  b.className = "status-loja " + (L.aberta ? "aberta" : "fechada");
  b.innerHTML = L.aberta ? "<span>🟢 Loja ABERTA</span><small>Toque para fechar</small>" : "<span>🔴 Loja FECHADA</span><small>Toque para abrir</small>";
  $("#aviso-wrap").hidden = L.aberta; $("#aviso-fechada").value = L.avisoFechada || "";
  const t = totaisMes();
  $("#k-vendas").textContent = brl(t.ent); $("#k-desp").textContent = brl(t.sai); $("#k-saldo").textContent = brl(t.saldo);
  $("#k-saldo").parentElement.classList.toggle("neg", t.saldo < 0);
  const novos = pedidos().filter((p) => p.status === "novo").length;
  $("#btn-novos").textContent = novos ? `🧾 ${novos} pedido${novos > 1 ? "s" : ""} novo${novos > 1 ? "s" : ""} para conferir` : "🧾 Nenhum pedido novo";
  const baixo = [];
  L.produtos.filter((p) => p.ativo !== false).forEach((p) => {
    if (p.variacoes) p.variacoes.forEach((v) => { if (controla(v) && +v.estoque <= 2) baixo.push({ p, nome: `${p.nome} — ${v.t}`, est: +v.estoque }); });
    else if (temEstoque(p) && +p.estoque <= 2) baixo.push({ p, nome: p.nome, est: +p.estoque });
  });
  $("#estoque-baixo").innerHTML = baixo.length ? baixo.map(({ p, nome, est }) => `
    <div class="linha-prod" data-id="${p.id}"><div class="mini-foto">${foto(p)}</div><span>${esc(nome)}</span><b class="${est <= 0 ? "zero" : "pouco"}">${est <= 0 ? "Esgotado" : est + " un."}</b></div>`).join("")
    : '<p class="mini">Tudo certo com o estoque 👍</p>';
}
$("#btn-status").onclick = () => { L.aberta = !L.aberta; gravar(); render(); toast(L.aberta ? "Loja aberta! O catálogo já aceita pedidos." : "Loja fechada. O catálogo não envia pedidos."); };
$("#aviso-fechada").onchange = (e) => { L.avisoFechada = e.target.value.trim(); gravar(); toast("Recado salvo"); };
$("#btn-novos").onclick = () => irPara("pedidos");
$("#estoque-baixo").onclick = (e) => { const r = e.target.closest("[data-id]"); if (r) abrirEditor(r.dataset.id); };
$$("[data-lanca]").forEach((b) => (b.onclick = () => { irPara("caixa"); $(`input[name=tipo][value=${b.dataset.lanca}]`).checked = true; catsCaixa(); $("#cx-valor").focus(); }));
$("#btn-resumo").onclick = () => {
  const t = totaisMes();
  const porCat = {};
  t.l.filter((c) => c.tipo === "saida").forEach((c) => (porCat[c.cat] = (porCat[c.cat] || 0) + c.valor));
  const txt = [`*Resumo Contém Ironia — ${nomeMes(mes)}*`, "", `💰 Vendas: ${brl(t.ent)}`, `💸 Despesas: ${brl(t.sai)}`,
    ...Object.entries(porCat).map(([k, v]) => `   • ${k}: ${brl(v)}`), `📊 Saldo: *${brl(t.saldo)}*`, "",
    `Lançamentos: ${t.l.length}`].join("\n");
  window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
};

/* ---------------- Pedidos ---------------- */
let filtroPed = "novo";
$("#filtro-ped").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; filtroPed = b.dataset.f; $$("#filtro-ped button").forEach((x) => x.classList.toggle("on", x === b)); rPedidos(); };
function rPedidos() {
  const l = pedidos().filter((p) => filtroPed === "todos" || p.status === filtroPed);
  const st = { novo: "🆕 Novo", vendido: "✅ Confirmado", cancelado: "✖ Cancelado" };
  $("#lista-pedidos").innerHTML = l.length ? l.map((p) => `
    <article class="cartao ped ${p.status}">
      <div class="ped-topo"><b>${esc(p.codigo)}</b><span class="st">${st[p.status] || p.status}</span></div>
      <small>${new Date(p.criadoEm).toLocaleString("pt-BR")}</small>
      <p><b>${esc(p.cliente.nome)}</b> · <a href="https://wa.me/55${soDigitos(p.cliente.fone)}" target="_blank" rel="noopener">${esc(p.cliente.fone)}</a><br>
      ${p.entrega.tipo === "tele" ? `🛵 Tele: ${esc(p.entrega.rua)}, ${esc(p.entrega.num)} — ${esc(p.entrega.bairro)}` : "📍 Retirada na loja"} · ${esc(p.pagamento)}</p>
      <ul>${p.itens.map((i) => `<li>${i.qtd}x ${esc(i.nome)} <small>${i.opcoes.map(([k, v]) => esc(v)).join(" · ")}</small></li>`).join("")}</ul>
      ${p.pesoTotal ? `<small>⚖️ Peso aproximado: ${fmtPeso(p.pesoTotal)}</small>` : ""}
      <div class="ped-tot">Total <b>${brl(p.total)}</b></div>
      ${p.itens.some((i) => i.personalizado) ? `<a class="btn-sec largo centro" href="../design.html?p=${encodeURIComponent(p.codigo)}" target="_blank">🎨 Ver design</a>` : ""}
      ${p.status === "novo" ? `<div class="linha"><button class="btn btn-grad" data-ok="${p.codigo}">✅ Confirmar venda</button><button class="btn-sec" data-cancel="${p.codigo}">Cancelar</button></div>` : ""}
    </article>`).join("") : '<p class="mini centro">Nenhum pedido aqui.</p>';
}
$("#lista-pedidos").onclick = (e) => {
  const ok = e.target.closest("[data-ok]"), cc = e.target.closest("[data-cancel]");
  if (!ok && !cc) return;
  const l = pedidos(), p = l.find((x) => x.codigo === (ok || cc).dataset[ok ? "ok" : "cancel"]);
  if (!p) return;
  if (cc) { if (!confirm(`Cancelar o pedido ${p.codigo}?`)) return; p.status = "cancelado"; salvarPedidos(l); render(); return; }
  p.status = "vendido";
  L.caixa.unshift({ id: Date.now(), tipo: "entrada", valor: p.total, desc: `Pedido ${p.codigo} — ${p.cliente.nome}`, cat: "Venda site/WhatsApp", forma: p.pagamento.split(" ")[0], data: hoje() });
  let baixou = 0;
  p.itens.forEach((i) => {
    const pr = L.produtos.find((x) => x.id === i.id); if (!pr) return;
    const v = pr.variacoes && i.tam ? variacao(pr, i.tam) : null;
    if (v && controla(v)) { v.estoque = Math.max(0, +v.estoque - i.qtd); baixou++; }
    else if (!pr.variacoes && temEstoque(pr)) { pr.estoque = Math.max(0, +pr.estoque - i.qtd); baixou++; }
  });
  gravar(); salvarPedidos(l); render();
  toast(`Venda lançada no caixa${baixou ? " e estoque atualizado" : ""} ✅`);
};

/* ---------------- Produtos ---------------- */
$("#busca-prod").oninput = () => rProdutos();
const abertos = new Set();
function estBtns(est, attrs) {
  return est == null || est === "" ? `<button type="button" class="sem" ${attrs} data-d="ativar">controlar</button>`
    : `<button type="button" ${attrs} data-d="-1">−</button><b class="${+est <= 0 ? "zero" : +est <= 2 ? "pouco" : ""}">${est}</b><button type="button" ${attrs} data-d="1">+</button>`;
}
function rProdutos() {
  const q = slug($("#busca-prod").value || "");
  const l = L.produtos.filter((p) => !q || slug(p.nome).includes(q));
  $("#lista-prod").innerHTML = l.map((p) => `
    <div class="cartao prod ${p.ativo === false ? "inativo" : ""}" data-id="${p.id}">
      <div class="mini-foto" data-edit>${foto(p)}</div>
      <div class="prod-info" data-edit><b>${esc(p.nome)}</b>
        <small>${p.aPartir ? "a partir de " : ""}${brl(+p.preco)}${p.de ? ` <s>${brl(+p.de)}</s>` : ""}${p.ativo === false ? " · oculto" : ""}</small>
        <small>${[p.medidas, p.peso ? p.peso + " g" : ""].filter(Boolean).map(esc).join(" · ")}</small></div>
      ${p.variacoes
        ? `<button type="button" class="btn-tams" data-abrir>${(() => { const t = estoqueTotal(p); return t == null ? "Tamanhos" : t + " un."; })()} ${abertos.has(p.id) ? "▴" : "▾"}</button>`
        : `<div class="est">${estBtns(p.estoque, "data-est")}</div>`}
      ${p.variacoes && abertos.has(p.id) ? `<div class="tams">${p.variacoes.map((v, i) => `
        <div class="tam-linha"><b>${esc(v.t)}</b><div class="est">${estBtns(v.estoque, `data-vest="${i}"`)}</div>
        <label class="peso-mini"><input type="number" min="0" inputmode="numeric" data-vpeso="${i}" value="${v.peso ?? ""}" placeholder="${p.peso || "peso"}"> g</label></div>`).join("")}</div>` : ""}
    </div>`).join("");
}
$("#lista-prod").onclick = (e) => {
  const card = e.target.closest("[data-id]"); if (!card) return;
  const p = L.produtos.find((x) => x.id === card.dataset.id);
  const muda = (obj, d) => { obj.estoque = d === "ativar" ? 0 : Math.max(0, +obj.estoque + +d); };
  const b = e.target.closest("[data-est]");
  if (b) { muda(p, b.dataset.d); gravar(); rProdutos(); return; }
  const bv = e.target.closest("[data-vest]");
  if (bv) { muda(p.variacoes[+bv.dataset.vest], bv.dataset.d); gravar(); rProdutos(); return; }
  if (e.target.closest("[data-abrir]")) { abertos.has(p.id) ? abertos.delete(p.id) : abertos.add(p.id); rProdutos(); return; }
  if (e.target.closest(".tams")) return;
  if (e.target.closest("[data-edit]")) abrirEditor(p.id);
};
$("#lista-prod").onchange = (e) => {
  const i = e.target.dataset.vpeso; if (i == null) return;
  const p = L.produtos.find((x) => x.id === e.target.closest("[data-id]").dataset.id);
  p.variacoes[+i].peso = e.target.value === "" ? null : +e.target.value; gravar(); toast("Peso salvo");
};
$("#btn-novo-prod").onclick = () => abrirEditor(null);

let ed = null;
function abrirEditor(id) {
  const p = id ? L.produtos.find((x) => x.id === id) : null;
  ed = p ? clone(p) : { id: null, nome: "", cats: [], foto: "img/logo.png", fotoAjuste: { modo: "inteira", zoom: 100, x: 50, y: 50 }, preco: "", ativo: true };
  ed.fotoAjuste = ed.fotoAjuste || { modo: "recorte", zoom: 100, x: 50, y: 50 };
  $("#ed-titulo").textContent = p ? "Editar produto" : "Novo produto";
  $("#ed-nome").value = ed.nome; $("#ed-preco").value = ed.preco; $("#ed-de").value = ed.de || "";
  $("#ed-apartir").checked = !!ed.aPartir; $("#ed-estoque").value = temEstoque(ed) ? ed.estoque : "";
  $("#ed-peso").value = ed.peso || ""; $("#ed-medidas").value = ed.medidas || "";
  ed.variacoes = ed.variacoes ? clone(ed.variacoes) : [];
  rVars(); $("#ed-desc").value = ed.desc || "";
  $("#ed-modelo").checked = !!ed.pedeModelo; $("#ed-ativo").checked = ed.ativo !== false;
  $("#ed-cats").innerHTML = CATEGORIAS.filter((c) => c.id !== "todos").map((c) =>
    `<button type="button" class="chip ${ed.cats.includes(c.id) ? "on" : ""}" data-cat="${c.id}">${c.icone} ${c.nome}</button>`).join("");
  $("#ed-excluir").hidden = !p;
  $("#ed-ajuste").hidden = !!p;
  if (ed.montar) $("#ed-excluir").hidden = true;
  rPrev();
  $("#modal-prod").hidden = false; document.body.classList.add("travado");
}
function rVars() {
  const tem = ed.variacoes.length > 0;
  $("#ed-sem-tam").hidden = tem;
  $("#ed-vars").innerHTML = tem ? `<div class="var-cab"><span>Tamanho</span><span>Estoque</span><span>Peso (g)</span><span></span></div>` +
    ed.variacoes.map((v, i) => `<div class="var-linha">
      <input data-vi="${i}" data-k="t" value="${esc(v.t)}" aria-label="Tamanho">
      <input data-vi="${i}" data-k="estoque" type="number" min="0" inputmode="numeric" value="${v.estoque ?? ""}" placeholder="—" aria-label="Estoque ${esc(v.t)}">
      <input data-vi="${i}" data-k="peso" type="number" min="0" inputmode="numeric" value="${v.peso ?? ""}" placeholder="—" aria-label="Peso ${esc(v.t)}">
      <button type="button" data-vdel="${i}" aria-label="Remover tamanho">✕</button></div>`).join("")
    : '<p class="mini">Sem tamanhos. Use os botões abaixo se o produto tiver tamanhos.</p>';
}
$("#ed-vars").oninput = (e) => { const i = e.target.dataset.vi; if (i == null) return; const k = e.target.dataset.k, v = e.target.value;
  ed.variacoes[+i][k] = k === "t" ? v : v === "" ? null : +v; };
$("#ed-vars").onclick = (e) => { const b = e.target.closest("[data-vdel]"); if (b) { ed.variacoes.splice(+b.dataset.vdel, 1); rVars(); } };
$("#ed-add-tams").onclick = (e) => {
  const b = e.target.closest("[data-tams]"); if (!b) return;
  const lista = b.dataset.tams === "+" ? [prompt("Nome do tamanho (ex.: XG, 50 × 50 cm):") || ""] : b.dataset.tams.split("|");
  lista.map((t) => t.trim()).filter((t) => t && !ed.variacoes.some((v) => v.t === t)).forEach((t) => ed.variacoes.push({ t, estoque: null, peso: null }));
  rVars();
};
function rPrev() {
  const a = ed.fotoAjuste;
  $("#ed-prev").innerHTML = foto(ed);
  $$("#ed-ajuste [data-modo]").forEach((b) => b.classList.toggle("on", b.dataset.modo === a.modo));
  $("#ed-recorte").hidden = a.modo !== "recorte";
  $("#ed-zoom").value = a.zoom; $("#ed-x").value = a.x; $("#ed-y").value = a.y;
}
$("#ed-cats").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const c = b.dataset.cat;
  ed.cats = ed.cats.includes(c) ? ed.cats.filter((x) => x !== c) : [...ed.cats, c]; b.classList.toggle("on"); };
$("#ed-ajustar").onclick = () => ($("#ed-ajuste").hidden = !$("#ed-ajuste").hidden);
$("#ed-ajuste").onclick = (e) => { const b = e.target.closest("[data-modo]"); if (b) { ed.fotoAjuste.modo = b.dataset.modo; rPrev(); } };
["zoom", "x", "y"].forEach((k) => ($("#ed-" + k).oninput = (e) => { ed.fotoAjuste[k] = +e.target.value; rPrev(); }));
(() => { // arrastar a prévia para posicionar o recorte
  let ini = null; const el = $("#ed-prev");
  el.addEventListener("pointerdown", (e) => { if (ed.fotoAjuste.modo !== "recorte") return; ini = { x: e.clientX, y: e.clientY, ax: ed.fotoAjuste.x, ay: ed.fotoAjuste.y }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!ini) return; const r = el.getBoundingClientRect();
    ed.fotoAjuste.x = Math.max(0, Math.min(100, ini.ax - ((e.clientX - ini.x) / r.width) * 100));
    ed.fotoAjuste.y = Math.max(0, Math.min(100, ini.ay - ((e.clientY - ini.y) / r.height) * 100)); rPrev(); });
  el.addEventListener("pointerup", () => (ini = null));
})();
$("#ed-file").onchange = (e) => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    ed.foto = c.toDataURL("image/jpeg", 0.85);
    ed.fotoAjuste = { modo: "inteira", zoom: 100, x: 50, y: 50 }; // foto nova entra inteira e o ajuste abre sozinho
    $("#ed-ajuste").hidden = false; rPrev(); }; im.src = r.result; };
  r.readAsDataURL(f); e.target.value = "";
};
$("#form-prod").onsubmit = (e) => {
  e.preventDefault();
  const nome = $("#ed-nome").value.trim(), preco = parseFloat($("#ed-preco").value);
  if (!nome || isNaN(preco)) { toast("Preencha nome e preço"); return; }
  if (!ed.cats.length) { toast("Escolha pelo menos uma categoria"); return; }
  const de = parseFloat($("#ed-de").value), est = $("#ed-estoque").value, peso = $("#ed-peso").value;
  Object.assign(ed, { nome, preco, de: de > preco ? de : undefined, aPartir: $("#ed-apartir").checked,
    estoque: est === "" ? null : Math.max(0, parseInt(est)), peso: peso === "" ? undefined : +peso,
    medidas: $("#ed-medidas").value.trim() || undefined, desc: $("#ed-desc").value.trim(),
    variacoes: ed.variacoes.filter((v) => String(v.t).trim()).map((v) => ({ ...v, t: String(v.t).trim() })),
    pedeModelo: $("#ed-modelo").checked, ativo: $("#ed-ativo").checked });
  if (!ed.variacoes.length) { delete ed.variacoes; delete ed.tamanhos; } else { ed.tamanhos = ed.variacoes.map((v) => v.t); ed.estoque = null; }
  if (!ed.id) { let id = slug(nome) || "produto", n = 2; while (L.produtos.some((p) => p.id === id)) id = slug(nome) + "-" + n++; ed.id = id; L.produtos.unshift(ed); }
  else L.produtos[L.produtos.findIndex((p) => p.id === ed.id)] = ed;
  try { gravar(); } catch { toast("Sem espaço para a foto. Use uma imagem menor."); return; }
  fechar(); render(); toast("Produto salvo ✅");
};
$("#ed-excluir").onclick = () => {
  if (!confirm(`Excluir "${ed.nome}"? Isso não pode ser desfeito.`)) return;
  L.produtos = L.produtos.filter((p) => p.id !== ed.id); gravar(); fechar(); render(); toast("Produto excluído");
};
function fechar() { $("#modal-prod").hidden = true; document.body.classList.remove("travado"); }
document.addEventListener("click", (e) => { if (e.target.matches("[data-fechar]") || e.target.id === "modal-prod") fechar(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });

/* ---------------- Caixa ---------------- */
function catsCaixa() {
  const t = $("input[name=tipo]:checked").value;
  $("#cx-cat").innerHTML = (t === "entrada" ? CAT_ENT : CAT_SAI).map((c) => `<option>${c}</option>`).join("");
}
$$("input[name=tipo]").forEach((r) => (r.onchange = catsCaixa));
function rCaixa() {
  if (!$("#cx-cat").options.length) catsCaixa();
  if (!$("#cx-data").value) $("#cx-data").value = hoje();
  const t = totaisMes();
  $("#c-ent").textContent = brl(t.ent); $("#c-sai").textContent = brl(t.sai); $("#c-saldo").textContent = brl(t.saldo);
  $("#c-saldo").parentElement.classList.toggle("neg", t.saldo < 0);
  const l = [...t.l].sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  $("#lista-caixa").innerHTML = l.length ? l.map((c) => `
    <div class="lanc ${c.tipo}">
      <div><b>${esc(c.desc)}</b><small>${c.data.split("-").reverse().join("/")} · ${esc(c.cat)} · ${esc(c.forma)}</small></div>
      <span>${c.tipo === "entrada" ? "+" : "−"} ${brl(c.valor)}</span>
      <button data-del="${c.id}" aria-label="Apagar">🗑</button>
    </div>`).join("") : '<p class="mini centro">Nenhum lançamento neste mês.</p>';
}
$("#form-caixa").onsubmit = (e) => {
  e.preventDefault();
  const valor = parseFloat($("#cx-valor").value);
  if (!(valor > 0)) { toast("Informe o valor"); return; }
  L.caixa.unshift({ id: Date.now(), tipo: $("input[name=tipo]:checked").value, valor, desc: $("#cx-desc").value.trim(),
    cat: $("#cx-cat").value, forma: $("#cx-forma").value, data: $("#cx-data").value });
  gravar(); $("#cx-valor").value = ""; $("#cx-desc").value = "";
  mes = $("#cx-data").value.slice(0, 7); render(); toast("Lançado ✅");
};
$("#lista-caixa").onclick = (e) => { const b = e.target.closest("[data-del]"); if (!b || !confirm("Apagar este lançamento?")) return;
  L.caixa = L.caixa.filter((c) => c.id !== +b.dataset.del); gravar(); render(); };

/* ---------------- Loja ---------------- */
function rLoja() {
  $("#cfg-tele").value = LOJA.taxaTele;
  ["camiseta", "caneca", "almofada"].forEach((k) => ($("#cfg-" + k).value = MONTADOR[k].preco));
}
$("#form-config").onsubmit = (e) => {
  e.preventDefault();
  L.taxaTele = LOJA.taxaTele = parseFloat($("#cfg-tele").value) || 0;
  L.precosMontador = {};
  ["camiseta", "caneca", "almofada"].forEach((k) => (L.precosMontador[k] = MONTADOR[k].preco = parseFloat($("#cfg-" + k).value) || MONTADOR[k].preco));
  const s = $("#cfg-senha").value;
  if (s) { if (s.length < 6) { toast("A senha precisa de pelo menos 6 caracteres"); return; } L.senha = s; $("#cfg-senha").value = ""; }
  gravar(); toast("Configurações salvas ✅");
};
$("#btn-reset").onclick = () => {
  if (!confirm("Apagar produtos editados, caixa e pedidos deste aparelho e voltar ao catálogo original?")) return;
  localStorage.removeItem(LOJA_KEY); localStorage.removeItem("ci-pedidos"); location.reload();
};
$("#btn-sair").onclick = () => { sessionStorage.removeItem("ci-painel"); location.reload(); };

/* entra direto se já fez login nesta aba */
if (sessionStorage.getItem("ci-painel")) entrar();
