/* =========================================================
   "Monte sua personalização" — prévia ao vivo em canvas
   ========================================================= */
const Montador = (() => {
  const W = 1000, H = 1000;
  const novaArte = () => ({ img: null, imgSrc: null, x: 0, y: 0, escala: 1, rot: 0,
    texto: "", fonte: "Bebas Neue", corTexto: "#ffffff", corManual: false, tamTexto: 70, tx: 0, ty: 120 });
  const st = {
    tipo: "camiseta", tam: "M", modelo: "trad", lado: "frente", cor: "preta", interna: "vermelha",
    arte: { frente: novaArte(), verso: novaArte() },
    camada: "img", semArte: false, obs: "", qtd: 1,
  };
  /* cada lado (frente/verso) tem sua própria arte e texto; st.img, st.texto… apontam para o lado atual */
  Object.keys(novaArte()).forEach((k) => Object.defineProperty(st, k, {
    get: () => st.arte[st.lado][k], set: (v) => { st.arte[st.lado][k] = v; } }));
  const temArte = (l) => !!(st.arte[l].img || st.arte[l].texto.trim());
  let cv, ctx, logo;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ---------- cores ---------- */
  function tom(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
    return "#" + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, "0")).join("");
  }
  const cfg = () => MONTADOR[st.tipo];
  const corHex = () => (cfg().cores.find((c) => c.id === st.cor) || cfg().cores[0]).hex;
  const internaHex = () => (MONTADOR.caneca.internas.find((c) => c.id === st.interna) || MONTADOR.caneca.internas[0]).hex;
  /* enquanto o cliente não escolhe uma cor, o texto contrasta com a peça */
  const corDoTexto = () => st.corManual ? st.corTexto : (escuro(corHex()) ? "#ffffff" : "#1b1a1d");
  const escuro = (hex) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16) < 300;

  /* ---------- formas ---------- */
  function caminhoCamiseta(c) {
    const baby = st.modelo === "baby";
    c.beginPath();
    c.moveTo(380, 160);
    if (st.lado === "verso") c.quadraticCurveTo(500, 190, 620, 160);
    else c.quadraticCurveTo(500, 240, 620, 160);
    if (baby) {
      c.lineTo(755, 195); c.lineTo(860, 330); c.lineTo(790, 385); c.lineTo(730, 335);
      c.quadraticCurveTo(680, 580, 725, 860); c.quadraticCurveTo(500, 880, 275, 860);
      c.quadraticCurveTo(320, 580, 270, 335); c.lineTo(210, 385); c.lineTo(140, 330); c.lineTo(245, 195);
    } else {
      c.lineTo(770, 195); c.lineTo(905, 360); c.lineTo(815, 425); c.lineTo(745, 350);
      c.lineTo(745, 870); c.quadraticCurveTo(500, 885, 255, 870);
      c.lineTo(255, 350); c.lineTo(185, 425); c.lineTo(95, 360); c.lineTo(230, 195);
    }
    c.closePath();
  }
  function medidasCaneca() {
    return st.tam === "450" ? { L: 265, R: 675, top: 255, bot: 785, ry: 36 } : { L: 290, R: 650, top: 300, bot: 760, ry: 32 };
  }
  function caminhoCorpoCaneca(c) {
    const { L, R, top, bot, ry } = medidasCaneca(), cx = (L + R) / 2, rx = (R - L) / 2;
    c.beginPath();
    c.moveTo(L, top); c.lineTo(L, bot);
    c.ellipse(cx, bot, rx, ry, 0, Math.PI, 0, true);
    c.lineTo(R, top);
    c.ellipse(cx, top, rx, ry, 0, 0, Math.PI, false);
    c.closePath();
  }
  function medidasAlmofada() { return st.tam === "40" ? { a: 175, b: 825 } : { a: 230, b: 770 }; }
  function caminhoAlmofada(c, enc = 18) {
    const { a, b } = medidasAlmofada(), m = (a + b) / 2;
    c.beginPath();
    c.moveTo(a, a);
    c.quadraticCurveTo(m, a + enc, b, a); c.quadraticCurveTo(b - enc, m, b, b);
    c.quadraticCurveTo(m, b - enc, a, b); c.quadraticCurveTo(a + enc, m, a, a);
    c.closePath();
  }

  /* área de estampa: centro, largura/altura e recorte */
  function area() {
    if (st.tipo === "camiseta") {
      const baby = st.modelo === "baby";
      const y0 = st.lado === "verso" ? 235 : 285;
      const w = baby ? 250 : 290, h = baby ? 320 : 370;
      return { cx: 500, cy: y0 + h / 2, w, h, clip: (c) => { c.beginPath(); c.rect(500 - w / 2, y0, w, h); } };
    }
    if (st.tipo === "caneca") {
      const { L, R, top, bot, ry } = medidasCaneca();
      const y0 = top + ry + 18, y1 = bot - 10;
      return { cx: (L + R) / 2, cy: (y0 + y1) / 2, w: R - L - 40, h: y1 - y0,
        clip: (c) => { caminhoCorpoCaneca(c); } };
    }
    const { a, b } = medidasAlmofada();
    return { cx: 500, cy: 500, w: b - a - 30, h: b - a - 30, clip: (c) => caminhoAlmofada(c) };
  }

  /* ---------- desenho ---------- */
  function fundo(c) {
    const g = c.createRadialGradient(500, 420, 80, 500, 500, 720);
    g.addColorStop(0, "#f6f1fb"); g.addColorStop(1, "#d9cde6");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const s = c.createRadialGradient(500, 900, 10, 500, 900, 330);
    s.addColorStop(0, "rgba(40,20,60,.28)"); s.addColorStop(1, "rgba(40,20,60,0)");
    c.fillStyle = s; c.beginPath(); c.ellipse(500, 900, 360, 45, 0, 0, Math.PI * 2); c.fill();
  }

  function desenharDesign(c) {
    const ar = area();
    c.save(); ar.clip(c); c.clip();
    if (st.img) {
      const fit = Math.min(ar.w / st.img.width, ar.h / st.img.height) * 0.92 * st.escala;
      const w = st.img.width * fit, h = st.img.height * fit;
      c.save();
      c.translate(ar.cx + st.x, ar.cy + st.y); c.rotate((st.rot * Math.PI) / 180);
      c.drawImage(st.img, -w / 2, -h / 2, w, h);
      c.restore();
    }
    if (st.texto.trim()) {
      c.save();
      c.translate(ar.cx + st.tx, ar.cy + st.ty);
      const linhas = st.texto.split("\n");
      c.font = `${st.tamTexto}px "${st.fonte}"`;
      const larg = Math.max(...linhas.map((l) => c.measureText(l).width));
      const tam = larg > ar.w * 0.94 ? st.tamTexto * (ar.w * 0.94) / larg : st.tamTexto; // encolhe para caber
      c.font = `${tam}px "${st.fonte}"`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = corDoTexto();
      linhas.forEach((l, i, arr) => c.fillText(l, 0, (i - (arr.length - 1) / 2) * tam * 1.05));
      c.restore();
    }
    c.restore();
  }

  function camiseta(c) {
    const cor = corHex();
    c.save(); c.shadowColor = "rgba(30,10,50,.35)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
    caminhoCamiseta(c); c.fillStyle = cor; c.fill(); c.restore();
    // interior da gola
    c.beginPath(); c.moveTo(380, 160);
    if (st.lado === "verso") c.quadraticCurveTo(500, 190, 620, 160); else c.quadraticCurveTo(500, 240, 620, 160);
    c.quadraticCurveTo(500, 175, 380, 160); c.fillStyle = tom(cor, escuro(cor) ? 0.12 : -0.22); c.fill();
    desenharDesign(c);
    // sombreamento
    c.save(); caminhoCamiseta(c); c.clip();
    const g = c.createLinearGradient(95, 0, 905, 0);
    g.addColorStop(0, "rgba(0,0,0,.28)"); g.addColorStop(0.3, "rgba(0,0,0,0)");
    g.addColorStop(0.45, "rgba(255,255,255,.07)"); g.addColorStop(0.7, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.3)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 3;
    [[255, 350, 300, 700], [745, 350, 700, 700]].forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + 20, (y1 + y2) / 2, x2, y2); c.stroke(); });
    c.restore();
    // gola (ribana)
    c.beginPath(); c.moveTo(380, 160);
    if (st.lado === "verso") c.quadraticCurveTo(500, 190, 620, 160); else c.quadraticCurveTo(500, 240, 620, 160);
    c.strokeStyle = tom(cor, escuro(cor) ? 0.18 : -0.15); c.lineWidth = 16; c.stroke();
    caminhoCamiseta(c); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 2; c.stroke();
  }

  function caneca(c) {
    const cor = corHex(), inter = internaHex();
    const { L, R, top, bot, ry } = medidasCaneca(), cx = (L + R) / 2, rx = (R - L) / 2;
    const verso = st.lado === "verso";
    const espelhar = () => { if (verso) { c.translate(2 * cx, 0); c.scale(-1, 1); } };
    // alça (no verso ela fica do outro lado)
    c.save(); espelhar(); c.lineCap = "round";
    c.beginPath(); c.moveTo(R - 6, top + 95);
    c.bezierCurveTo(R + 165, top + 70, R + 165, bot - 120, R - 6, bot - 140);
    c.strokeStyle = tom(inter, -0.25); c.lineWidth = 50; c.stroke();
    c.strokeStyle = inter; c.lineWidth = 40; c.stroke();
    c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 8; c.stroke();
    c.restore();
    // corpo
    c.save(); c.shadowColor = "rgba(30,10,50,.35)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
    caminhoCorpoCaneca(c); c.fillStyle = cor; c.fill(); c.restore();
    desenharDesign(c);
    c.save(); caminhoCorpoCaneca(c); c.clip(); espelhar();
    const g = c.createLinearGradient(L, 0, R, 0);
    g.addColorStop(0, "rgba(0,0,0,.35)"); g.addColorStop(0.18, "rgba(0,0,0,.05)");
    g.addColorStop(0.28, "rgba(255,255,255,.35)"); g.addColorStop(0.36, "rgba(255,255,255,0)");
    g.addColorStop(0.8, "rgba(0,0,0,.08)"); g.addColorStop(1, "rgba(0,0,0,.38)");
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    // boca
    c.beginPath(); c.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = tom(cor, escuro(cor) ? 0.15 : -0.08); c.fill();
    c.beginPath(); c.ellipse(cx, top + 2, rx - 12, ry - 8, 0, 0, Math.PI * 2);
    const gi = c.createLinearGradient(0, top - ry, 0, top + ry);
    gi.addColorStop(0, tom(inter, -0.45)); gi.addColorStop(1, tom(inter, -0.05));
    c.fillStyle = gi; c.fill();
    caminhoCorpoCaneca(c); c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = 2; c.stroke();
  }

  function almofada(c) {
    const cor = corHex();
    c.save(); c.shadowColor = "rgba(30,10,50,.35)"; c.shadowBlur = 36; c.shadowOffsetY = 18;
    caminhoAlmofada(c); c.fillStyle = cor; c.fill(); c.restore();
    desenharDesign(c);
    c.save(); caminhoAlmofada(c); c.clip();
    const g = c.createRadialGradient(470, 450, 60, 500, 500, 430);
    g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(0.55, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.38)");
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    caminhoAlmofada(c); c.strokeStyle = tom(cor, escuro(cor) ? 0.2 : -0.25); c.lineWidth = 4; c.stroke();
  }

  function marcaDagua(c) {
    c.save();
    c.globalAlpha = 0.14; c.fillStyle = "#2a0f3d";
    c.translate(W / 2, H / 2); c.rotate(-Math.PI / 6);
    c.font = '54px "Bebas Neue"'; c.textAlign = "center";
    for (let y = -900; y <= 900; y += 150)
      for (let x = -1000; x <= 1000; x += 430) c.fillText("[ CONTÉM IRONIA ]", x + ((y / 150) % 2 ? 215 : 0), y);
    c.restore();
    c.save();
    if (logo && logo.complete) { c.globalAlpha = 0.95; c.drawImage(logo, W - 150, H - 150, 120, 120); }
    c.globalAlpha = 0.85; c.fillStyle = "#2a0f3d"; c.font = '30px "Bebas Neue"'; c.textAlign = "left";
    c.fillText("PRÉVIA ILUSTRATIVA • @LOJACONTEMIRONIA", 34, H - 40);
    c.restore();
  }

  function desenhar(c = ctx, comMarca = true, lado) {
    if (lado && lado !== st.lado) { const a = st.lado; st.lado = lado; desenhar(c, comMarca); st.lado = a; return; }
    c.clearRect(0, 0, W, H);
    fundo(c);
    ({ camiseta, caneca, almofada })[st.tipo](c);
    if (comMarca) marcaDagua(c);
  }

  /* imagem final: só a frente, ou frente + verso lado a lado quando o verso tem arte */
  const comVerso = () => temArte("verso");
  function gerar(comMarca, tipo = "image/png", q) {
    const off = document.createElement("canvas"), dois = comVerso();
    off.width = dois ? W * 2 : W; off.height = H;
    const c = off.getContext("2d");
    ["frente", "verso"].slice(0, dois ? 2 : 1).forEach((l, i) => {
      const t = document.createElement("canvas"); t.width = W; t.height = H;
      desenhar(t.getContext("2d"), comMarca, l);
      c.drawImage(t, i * W, 0);
      if (dois) {
        c.save(); c.fillStyle = "rgba(14,11,18,.85)"; c.beginPath(); c.roundRect(i * W + 30, 26, 170, 58, 29); c.fill();
        c.fillStyle = "#fff"; c.font = '40px "Bebas Neue"'; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(l === "frente" ? "FRENTE" : st.tipo === "camiseta" ? "COSTAS" : "VERSO", i * W + 115, 57); c.restore();
      }
    });
    return off.toDataURL(tipo, q);
  }

  /* produto do catálogo ligado a esta peça (estoque e peso por tamanho vêm do painel) */
  const produtoBase = () => (typeof PRODUTOS_LOJA !== "undefined" ? PRODUTOS_LOJA : []).find((p) => p.montar === st.tipo);
  const nomeTam = () => cfg().tamanhos.find((t) => t.id === st.tam).nome;

  /* ---------- preço / resumo ---------- */
  function precoUnit() {
    const c = cfg();
    let p = c.preco + ((c.tamanhos.find((t) => t.id === st.tam) || {}).extra || 0);
    if (temArte("frente") && temArte("verso")) p += c.extraVerso || 0;
    return p;
  }
  function opcoesTexto() {
    const c = cfg(), o = [];
    o.push([st.tipo === "caneca" ? "Capacidade" : "Tamanho", c.tamanhos.find((t) => t.id === st.tam).nome]);
    if (st.tipo === "camiseta") {
      o.push(["Modelo", c.modelos.find((m) => m.id === st.modelo).nome]);
    }
    o.push(["Cor", c.cores.find((x) => x.id === st.cor).nome]);
    if (st.tipo === "caneca") o.push(["Interna e alça", MONTADOR.caneca.internas.find((x) => x.id === st.interna).nome]);
    const desc = (a) => [a.img ? "arte enviada" : "", a.texto.trim() ? `texto "${a.texto.trim().replace(/\n/g, " / ")}" (${a.fonte})` : ""].filter(Boolean).join(" + ");
    const nomeL = st.tipo === "camiseta" ? { frente: "Frente", verso: "Costas" } : { frente: "Frente", verso: "Verso" };
    ["frente", "verso"].forEach((l) => { if (temArte(l)) o.push([nomeL[l], desc(st.arte[l])]); });
    if (temArte("frente") && temArte("verso") && c.extraVerso) o.push(["Dois lados", `+${brl(c.extraVerso)}`]);
    if (st.semArte) o.push(["Arte", "Cliente quer ajuda da loja para criar"]);
    return o;
  }

  /* ---------- interface ---------- */
  function chips(el, lista, atual, onPick, swatch, esgotados = []) {
    el.innerHTML = lista.map((o) => esgotados.includes(o.id)
      ? `<button type="button" class="chip esg" disabled>${o.nome} <em>esgotado</em></button>`
      : swatch
        ? `<button type="button" class="swatch${o.id === atual ? " on" : ""}" data-id="${o.id}" title="${o.nome}" aria-label="${o.nome}" style="--c:${o.hex}"><span></span><small>${o.nome}</small></button>`
        : `<button type="button" class="chip${o.id === atual ? " on" : ""}" data-id="${o.id}">${o.nome}${o.extra ? ` <em>+${brl(o.extra)}</em>` : ""}</button>`
    ).join("");
    el.onclick = (e) => { const b = e.target.closest("button"); if (b) { onPick(b.dataset.id); montarUI(); } };
  }

  function montarUI() {
    const c = cfg();
    document.querySelectorAll(".mt-tipo button").forEach((b) => b.classList.toggle("on", b.dataset.tipo === st.tipo));
    const prod = produtoBase();
    const esgTam = prod ? c.tamanhos.filter((t) => varEsgotada(variacao(prod, t.nome))).map((t) => t.id) : [];
    if (!c.tamanhos.some((t) => t.id === st.tam) || esgTam.includes(st.tam)) {
      const livres = c.tamanhos.filter((t) => !esgTam.includes(t.id));
      st.tam = (livres[st.tipo === "camiseta" && livres.length > 1 ? 1 : 0] || c.tamanhos[0]).id;
    }
    if (!c.cores.some((t) => t.id === st.cor)) st.cor = c.cores[0].id;
    $("#mt-lbl-tam").textContent = st.tipo === "caneca" ? "Capacidade (ml)" : "Tamanho";
    chips($("#mt-tam"), c.tamanhos, st.tam, (v) => (st.tam = v), false, esgTam);
    $("#mt-bloco-modelo").hidden = st.tipo !== "camiseta";
    if (st.tipo === "camiseta") {
      chips($("#mt-modelo"), c.modelos, st.modelo, (v) => (st.modelo = v));
    }
    chips($("#mt-cor"), c.cores, st.cor, (v) => (st.cor = v), true);
    $("#mt-bloco-interna").hidden = st.tipo !== "caneca";
    if (st.tipo === "caneca") chips($("#mt-interna"), MONTADOR.caneca.internas, st.interna, (v) => (st.interna = v), true);
    const nomes = st.tipo === "camiseta" ? ["Frente", "Costas"] : ["Frente", "Verso"];
    $$("#mt-lados [data-lado]").forEach((b, i) => { b.classList.toggle("on", b.dataset.lado === st.lado);
      b.innerHTML = nomes[i] + (temArte(b.dataset.lado) ? " ✓" : ""); });
    $("#mt-lado-nome").textContent = nomes[st.lado === "frente" ? 0 : 1].toLowerCase();
    $("#mt-extra-verso").textContent = c.extraVerso ? `Arte nos dois lados: +${brl(c.extraVerso)}` : "Arte nos dois lados sem custo extra";
    const setv = (sel, v) => { const el = $(sel); if (el.value != v) el.value = v; };
    setv("#mt-texto", st.texto); setv("#mt-fonte", st.fonte); setv("#mt-cortexto", st.corManual ? st.corTexto : "#ffffff");
    setv("#mt-tamtexto", st.tamTexto); setv("#mt-zoom", Math.round(st.escala * 100)); setv("#mt-rot", st.rot);
    $("#mt-ajustes").hidden = !st.img;
    $("#mt-upload-lbl").textContent = st.img ? "Trocar imagem" : "Enviar meu design";
    $("#mt-mover").hidden = !(st.img && st.texto.trim());
    document.querySelectorAll("#mt-mover button").forEach((b) => b.classList.toggle("on", b.dataset.c === st.camada));
    cv.style.touchAction = st.img || st.texto.trim() ? "none" : "auto";
    const p = precoUnit();
    $("#mt-preco").textContent = brl(p * st.qtd);
    $("#mt-qtd").textContent = st.qtd;
    $("#mt-resumo").innerHTML = `<b>${c.icone} ${c.nome} personalizada</b> · ` + opcoesTexto().filter(([k]) => !["Arte", "Frente", "Verso", "Costas", "Dois lados"].includes(k)).map(([, v]) => v).join(" · ");
    desenhar();
  }

  function carregarImagem(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("Envie uma imagem (PNG ou JPG)."); return; }
    if (file.size > 15 * 1024 * 1024) { toast("Imagem muito grande (máx. 15 MB)."); return; }
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const max = 1600, f = Math.min(1, max / Math.max(im.width, im.height));
        const off = document.createElement("canvas");
        off.width = Math.round(im.width * f); off.height = Math.round(im.height * f);
        off.getContext("2d").drawImage(im, 0, 0, off.width, off.height);
        st.imgSrc = off.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/png", 0.92);
        const fin = new Image();
        fin.onload = () => { st.img = fin; st.x = st.y = st.rot = 0; st.escala = 1; st.camada = "img"; st.semArte = false;
          $("#mt-semarte").checked = false; $("#mt-zoom").value = 100; $("#mt-rot").value = 0; montarUI(); };
        fin.src = st.imgSrc;
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }

  function ligarArraste() {
    let ini = null;
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; };
    cv.addEventListener("pointerdown", (e) => {
      if (!st.img && !st.texto.trim()) return;
      if (!st.img) st.camada = "txt";
      cv.setPointerCapture(e.pointerId);
      const p = pt(e);
      ini = { p, x: st.camada === "img" ? st.x : st.tx, y: st.camada === "img" ? st.y : st.ty };
    });
    cv.addEventListener("pointermove", (e) => {
      if (!ini) return;
      const p = pt(e), dx = p.x - ini.p.x, dy = p.y - ini.p.y;
      if (st.camada === "img") { st.x = ini.x + dx; st.y = ini.y + dy; } else { st.tx = ini.x + dx; st.ty = ini.y + dy; }
      desenhar();
    });
    const fim = () => (ini = null);
    cv.addEventListener("pointerup", fim); cv.addEventListener("pointercancel", fim);
  }

  function nomeArquivo(ext) { return `contem-ironia-${st.tipo}-previa.${ext}`; }

  function baixarPNG() {
    const a = document.createElement("a");
    a.href = gerar(true); a.download = nomeArquivo("png"); a.click();
  }

  async function baixarPDF() {
    if (!window.jspdf) {
      try {
        await new Promise((ok, erro) => { const s = document.createElement("script");
          s.src = "js/lib/jspdf.umd.min.js"; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
      } catch { toast("Não foi possível gerar o PDF agora. Verifique a internet."); return; }
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "mm", format: "a4" });
    pdf.setFillColor(14, 11, 18); pdf.rect(0, 0, 210, 34, "F");
    if (logo && logo.complete) {
      const lc = document.createElement("canvas"); lc.width = lc.height = 256;
      lc.getContext("2d").drawImage(logo, 0, 0, 256, 256);
      pdf.addImage(lc.toDataURL("image/png"), "PNG", 12, 5, 24, 24);
    }
    pdf.setTextColor(255, 255, 255); pdf.setFont("helvetica", "bold"); pdf.setFontSize(18);
    pdf.text("[ CONTÉM IRONIA ]", 42, 16);
    pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.setTextColor(200, 170, 230);
    pdf.text("Prévia da sua personalização", 42, 23);
    const dois = comVerso();
    if (dois) pdf.addImage(gerar(true, "image/jpeg", 0.9), "JPEG", 15, 50, 180, 90);
    else pdf.addImage(gerar(true, "image/jpeg", 0.9), "JPEG", 30, 42, 150, 150);
    let y = dois ? 156 : 204;
    pdf.setTextColor(20, 20, 20); pdf.setFont("helvetica", "bold"); pdf.setFontSize(14);
    pdf.text(`${cfg().nome} personalizada`, 20, y); y += 8;
    pdf.setFontSize(11);
    opcoesTexto().forEach(([k, v]) => { pdf.setFont("helvetica", "bold"); pdf.text(`${k}:`, 20, y);
      pdf.setFont("helvetica", "normal"); pdf.text(pdf.splitTextToSize(String(v), 130), 60, y); y += 7; });
    pdf.setFont("helvetica", "bold"); pdf.text("Quantidade:", 20, y); pdf.setFont("helvetica", "normal"); pdf.text(String(st.qtd), 60, y); y += 7;
    pdf.setFont("helvetica", "bold"); pdf.setFontSize(13); pdf.setTextColor(179, 23, 43);
    pdf.text(`Valor: ${brl(precoUnit() * st.qtd)}`, 20, y + 3);
    pdf.setFontSize(9); pdf.setTextColor(110, 110, 110); pdf.setFont("helvetica", "normal");
    pdf.text("Prévia ilustrativa: cores e posição podem variar levemente na peça final.", 20, 283);
    pdf.text(`WhatsApp ${LOJA.whatsappFmt} · @${LOJA.instagram} · ${LOJA.endereco}`, 20, 288);
    pdf.save(nomeArquivo("pdf"));
  }

  function adicionar() {
    if (!temArte("frente") && !temArte("verso") && !st.semArte) {
      toast("Envie seu design, escreva um texto ou marque que quer ajuda com a arte.");
      $("#mt-upload-lbl").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const pb = produtoBase();
    if (pb && varEsgotada(variacao(pb, nomeTam()))) { toast("Esse tamanho está esgotado. Escolha outro."); return; }
    if (st.semArte && !st.obs.trim()) { toast("Conte nas observações como você imagina a arte."); $("#mt-obs").focus(); return; }
    const thumbC = document.createElement("canvas"); thumbC.width = thumbC.height = 240;
    const full = document.createElement("canvas"); full.width = W; full.height = H;
    desenhar(full.getContext("2d"), false, temArte("frente") || !temArte("verso") ? "frente" : "verso");
    thumbC.getContext("2d").drawImage(full, 0, 0, 240, 240);
    Carrinho.add({
      personalizado: true, tipo: st.tipo, nome: `${cfg().nome} personalizada`, id: (produtoBase() || {}).id, tam: nomeTam(),
      opcoes: opcoesTexto(), obs: st.obs.trim(), preco: precoUnit(), qtd: st.qtd,
      thumb: thumbC.toDataURL("image/jpeg", 0.8), mockup: gerar(false, "image/jpeg", 0.88),
      original: st.arte.frente.imgSrc, originalVerso: st.arte.verso.imgSrc,
    });
    toast("Adicionado ao carrinho! 🤘");
  }

  function iniciar() {
    cv = $("#mt-canvas"); cv.width = W; cv.height = H; ctx = cv.getContext("2d");
    logo = new Image(); logo.onload = () => desenhar(); logo.src = "img/logo.png";
    document.querySelectorAll(".mt-tipo button").forEach((b) => (b.onclick = () => { st.tipo = b.dataset.tipo; montarUI(); }));
    $("#mt-file").onchange = (e) => { carregarImagem(e.target.files[0]); e.target.value = ""; };
    $("#mt-zoom").oninput = (e) => { st.escala = e.target.value / 100; desenhar(); };
    $("#mt-rot").oninput = (e) => { st.rot = +e.target.value; desenhar(); };
    $("#mt-lados").onclick = (e) => { const b = e.target.closest("[data-lado]"); if (!b) return; st.lado = b.dataset.lado; st.camada = st.img ? "img" : "txt"; montarUI(); };
    $("#mt-virar").onclick = () => { st.lado = st.lado === "frente" ? "verso" : "frente"; st.camada = st.img ? "img" : "txt";
      cv.classList.remove("vira"); void cv.offsetWidth; cv.classList.add("vira"); montarUI(); };
    $("#mt-centro").onclick = () => { st.x = st.y = 0; desenhar(); };
    $("#mt-remover").onclick = () => { st.img = st.imgSrc = null; montarUI(); };
    $("#mt-semarte").onchange = (e) => { st.semArte = e.target.checked; montarUI(); };
    $("#mt-texto").oninput = (e) => { st.texto = e.target.value; if (!st.img) st.camada = "txt"; montarUI(); };
    $("#mt-fonte").onchange = (e) => { st.fonte = e.target.value; document.fonts.load(`40px "${st.fonte}"`).then(() => desenhar()); };
    $("#mt-cortexto").oninput = (e) => { st.corTexto = e.target.value; st.corManual = true; desenhar(); };
    $("#mt-texto").onchange = () => montarUI();
    $("#mt-tamtexto").oninput = (e) => { st.tamTexto = +e.target.value; desenhar(); };
    $("#mt-obs").oninput = (e) => (st.obs = e.target.value);
    $("#mt-mover").onclick = (e) => { const b = e.target.closest("button"); if (b) { st.camada = b.dataset.c; montarUI(); } };
    $("#mt-menos").onclick = () => { st.qtd = Math.max(1, st.qtd - 1); montarUI(); };
    $("#mt-mais").onclick = () => { st.qtd = Math.min(99, st.qtd + 1); montarUI(); };
    $("#mt-png").onclick = baixarPNG; $("#mt-pdf").onclick = baixarPDF; $("#mt-add").onclick = adicionar;
    const drop = $("#mt-palco");
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("drag"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("drag"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("drag"); carregarImagem(e.dataTransfer.files[0]); });
    ligarArraste();
    document.fonts.ready.then(() => desenhar());
    ["Bebas Neue", "Permanent Marker", "Pirata One", "Poppins"].forEach((f) => document.fonts.load(`40px "${f}"`).then(() => desenhar()));
    montarUI();
  }

  function abrir(tipo) { if (tipo && MONTADOR[tipo]) st.tipo = tipo; montarUI(); }

  return { iniciar, abrir };
})();
