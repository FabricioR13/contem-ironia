/* =========================================================
   Contém Ironia — dados do catálogo (DEMONSTRAÇÃO TF Solutions)
   Itens marcados com  palpite: true  têm preço ESTIMADO
   (não aparece no catálogo da loja) — confirmar com a cliente.
   ========================================================= */

const LOJA = {
  nome: "Contém Ironia",
  whatsapp: "5551994137481",              // tirado do perfil do WhatsApp da loja
  whatsappFmt: "(51) 99413-7481",
  instagram: "lojacontemironia",
  endereco: "Estrada dos Caetanos, 2210, loja 3 — Meu Rincão, Cachoeirinha/RS",
  cidade: "Cachoeirinha",
  taxaTele: 10.00,                         // PALPITE — confirmar valor da tele
  tfWhats: "5551982165186",
};

/* Firebase: deixe vazio para modo demonstração.
   Em modo demonstração o link do design abre só no mesmo aparelho
   em que o pedido foi feito. Com o Firebase configurado, o link
   abre em qualquer celular (fotos no Storage, pedido no Firestore). */
const FIREBASE_CONFIG = null;
/* Exemplo:
const FIREBASE_CONFIG = {
  apiKey: "...", authDomain: "contem-ironia.firebaseapp.com",
  projectId: "contem-ironia", storageBucket: "contem-ironia.appspot.com",
  messagingSenderId: "...", appId: "..."
};
*/

const CATEGORIAS = [
  { id: "todos", nome: "Tudo", icone: "🦇" },
  { id: "personalizados", nome: "Personalizados", icone: "🎨" },
  { id: "camisetas", nome: "Camisetas", icone: "👕" },
  { id: "canecas", nome: "Canecas", icone: "☕" },
  { id: "almofadas", nome: "Almofadas", icone: "🛋️" },
  { id: "looks", nome: "Looks alternativos", icone: "🖤" },
  { id: "acessorios", nome: "Acessórios", icone: "💀" },
];

const TAM_ROUPA = ["P", "M", "G", "GG"];

const PRODUTOS_PADRAO = [
  { id: "camiseta-personalizada", nome: "Camiseta personalizada", cats: ["personalizados", "camisetas"],
    foto: "img/produtos/estampa.jpg", preco: 79.90, aPartir: true, montar: "camiseta", destaque: true,
    desc: "Sua ideia vira estampa: do dia a dia ao logo do uniforme. Monte e veja como fica antes de pedir." },
  { id: "caneca-personalizada", nome: "Caneca personalizada", cats: ["personalizados", "canecas"],
    foto: "img/produtos/canecas.jpg", preco: 49.90, aPartir: true, montar: "caneca", destaque: true,
    desc: "Caneca de cerâmica com a sua arte. Escolha o tamanho, a cor e envie o design." },
  { id: "almofada-personalizada", nome: "Almofada personalizada", cats: ["personalizados", "almofadas"],
    foto: "img/produtos/almofada.jpg", preco: 49.90, aPartir: true, montar: "almofada", destaque: true, palpite: true,
    desc: "Almofada com a estampa que você quiser: banda, pet, frase, foto…" },
  { id: "camiseta-crew-370", nome: "Camiseta Basic Algodão Crew 370", cats: ["camisetas"],
    foto: "img/produtos/crew370.jpg", preco: 79.90, de: 89.00, tamanhos: TAM_ROUPA,
    desc: "Camiseta básica 100% algodão com estampa Crew 370." },
  { id: "camisetas-masculinas", nome: "Camisetas masculinas", cats: ["camisetas"],
    foto: "img/produtos/motorhead.jpg", preco: 49.90, aPartir: true, tamanhos: TAM_ROUPA, pedeModelo: true,
    desc: "Estampas de rock e muito mais. Diga qual estampa você quer." },
  { id: "camisetas-bandas", nome: "Camisetas de bandas, k-pop, séries e animes", cats: ["camisetas"],
    foto: "img/produtos/bandas.jpg", preco: 59.90, aPartir: true, palpite: true, tamanhos: TAM_ROUPA, pedeModelo: true,
    desc: "Do P ao GG. Diga a banda, grupo, série ou anime que você curte." },
  { id: "canecas-diversas", nome: "Canecas diversas", cats: ["canecas"],
    foto: "img/produtos/canecas.jpg", preco: 49.90, pedeModelo: true,
    desc: "Canecas de bandas, filmes e séries a pronta entrega." },
  { id: "almofadas-personalizadas", nome: "Almofadas estampadas", cats: ["almofadas"],
    foto: "img/produtos/almofada.jpg", preco: 49.90, aPartir: true, palpite: true, pedeModelo: true,
    tamanhos: ["30 × 30 cm", "40 × 40 cm"],
    desc: "Almofadas com estampas de rock e cultura pop." },
  { id: "itens-personalizados", nome: "Jeans customizado", cats: ["looks", "personalizados"],
    foto: "img/produtos/personalizados.jpg", preco: 79.90, aPartir: true, tamanhos: ["36", "38", "40", "42", "44"], pedeModelo: true,
    desc: "Peças jeans customizadas à mão, com correntes, rebites e detalhes." },
  { id: "cropped-mistico", nome: "Cropped místico", cats: ["looks"],
    foto: "img/produtos/cropped.jpg", preco: 39.90, de: 49.90, tamanhos: ["P", "M"],
    desc: "Cropped preto com estampa de sol e lua." },
  { id: "regatas", nome: "Regatas estampas diversas", cats: ["looks"],
    foto: "img/produtos/regatas.jpg", preco: 49.90, aPartir: true, tamanhos: TAM_ROUPA, pedeModelo: true,
    desc: "Regatas com estampas de bandas e muito mais." },
  { id: "vestidos", nome: "Vestidos", cats: ["looks"],
    foto: "img/produtos/vestidos.jpg", preco: 69.90, aPartir: true, tamanhos: TAM_ROUPA, pedeModelo: true,
    desc: "Vestidos alternativos estampados." },
  { id: "saia-courino", nome: "Saia courino", cats: ["looks"],
    foto: "img/produtos/saia.jpg", preco: 59.90, de: 79.90, tamanhos: ["P", "M", "G"],
    desc: "Saia de courino preta. Combina com tudo." },
  { id: "jeans", nome: "Shorts, saias e tomara que caia jeans", cats: ["looks"],
    foto: "img/produtos/jeans.jpg", preco: 49.90, aPartir: true, tamanhos: ["36", "38", "40", "42", "44"], pedeModelo: true,
    desc: "Peças jeans em vários modelos." },
  { id: "aneis", nome: "Anéis diversos modelos", cats: ["acessorios"],
    foto: "img/produtos/aneis.jpg", preco: 15.00, aPartir: true, pedeModelo: true,
    desc: "Caveiras, serpentes e muito mais." },
  { id: "pulseiras", nome: "Pulseiras, spikes e mais", cats: ["acessorios"],
    foto: "img/produtos/pulseiras.jpg", preco: 25.00, aPartir: true, pedeModelo: true,
    desc: "Braceletes de couro, spikes, correntes e rebites." },
];

/* ---------- Opções do "Monte sua personalização" (valores = PALPITE) ---------- */
const MONTADOR = {
  camiseta: {
    nome: "Camiseta", icone: "👕",
    tamanhos: [
      { id: "P", nome: "P", extra: 0 }, { id: "M", nome: "M", extra: 0 },
      { id: "G", nome: "G", extra: 0 }, { id: "GG", nome: "GG", extra: 0 },
      { id: "XG", nome: "XG", extra: 10 },
    ],
    modelos: [{ id: "trad", nome: "Tradicional" }, { id: "baby", nome: "Baby look" }],
    extraVerso: 15,   // PALPITE: estampa na frente e nas costas
    cores: [
      { id: "preta", nome: "Preta", hex: "#1b1a1d" }, { id: "branca", nome: "Branca", hex: "#f4f3f1" },
      { id: "mescla", nome: "Cinza mescla", hex: "#9c9ca2" }, { id: "roxa", nome: "Roxa", hex: "#5b2d86" },
      { id: "vermelha", nome: "Vermelha", hex: "#b3172b" }, { id: "marinho", nome: "Azul-marinho", hex: "#1d2747" },
    ],
    preco: 79.90,
  },
  caneca: {
    nome: "Caneca", icone: "☕",
    tamanhos: [
      { id: "325", nome: "325 ml", extra: 0 },
      { id: "450", nome: "450 ml", extra: 10 },
    ],
    extraVerso: 0,    // caneca: os dois lados na mesma sublimação
    cores: [
      { id: "branca", nome: "Branca", hex: "#f7f7f5" }, { id: "preta", nome: "Preta", hex: "#1b1a1d" },
    ],
    internas: [
      { id: "branca", nome: "Branca", hex: "#f7f7f5" }, { id: "preta", nome: "Preta", hex: "#1b1a1d" },
      { id: "vermelha", nome: "Vermelha", hex: "#c81d32" }, { id: "rosa", nome: "Rosa", hex: "#f06aa6" },
      { id: "roxa", nome: "Roxa", hex: "#7b3fb3" }, { id: "azul", nome: "Azul", hex: "#2f6fd6" },
    ],
    preco: 49.90,
  },
  almofada: {
    nome: "Almofada", icone: "🛋️",
    tamanhos: [
      { id: "30", nome: "30 × 30 cm", extra: 0 },
      { id: "40", nome: "40 × 40 cm", extra: 15 },
    ],
    extraVerso: 10,   // PALPITE: estampa nos dois lados
    cores: [
      { id: "branca", nome: "Branca", hex: "#f4f3f1" }, { id: "preta", nome: "Preta", hex: "#1b1a1d" },
    ],
    preco: 49.90,
  },
};

/* ---------- Utilidades ---------- */
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function soDigitos(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return d.slice(0, 11);
}
function formatarFone(v) {
  const d = soDigitos(v);
  if (d.length <= 2) return d ? "(" + d : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
/* celular=true exige 11 dígitos com 9 após o DDD (WhatsApp do cliente) */
function foneValido(v, celular = true) {
  const d = soDigitos(v);
  if (celular) return d.length === 11 && d[2] === "9";
  return d.length === 10 || (d.length === 11 && d[2] === "9");
}
function mascaraFone(input) {
  input.setAttribute("inputmode", "numeric");
  input.addEventListener("input", () => { input.value = formatarFone(input.value); });
  input.addEventListener("paste", (e) => {
    e.preventDefault();
    input.value = formatarFone((e.clipboardData || window.clipboardData).getData("text"));
  });
}
function slug(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function codigoPedido() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
  return "CI-" + s;
}

/* ---------- Dados editados no Painel da loja ----------
   Na demonstração ficam no navegador (localStorage).
   Na versão final vão para o Firestore. */
const LOJA_KEY = "ci-loja";
function lerLoja() { try { return JSON.parse(localStorage.getItem(LOJA_KEY)) || {}; } catch { return {}; } }
function salvarLoja(d) { localStorage.setItem(LOJA_KEY, JSON.stringify(d)); }
const _loja = lerLoja();
/* Tamanhos: cada um com estoque e peso próprios -> p.variacoes = [{ t, estoque, peso }]
   (personalizados usam os tamanhos do montador: P…XG, 325/450 ml, 30×30/40×40) */
function normalizar(p) {
  if (!p.variacoes) {
    const base = p.montar && MONTADOR[p.montar] ? MONTADOR[p.montar].tamanhos.map((t) => t.nome) : p.tamanhos;
    if (base && base.length) p.variacoes = base.map((t) => ({ t, estoque: null, peso: null }));
  }
  if (p.variacoes && !p.variacoes.length) delete p.variacoes;
  if (p.variacoes) p.tamanhos = p.variacoes.map((v) => v.t);
  return p;
}
const controla = (v) => v && v.estoque != null && v.estoque !== "";
const varEsgotada = (v) => controla(v) && +v.estoque <= 0;
const variacao = (p, t) => (p.variacoes || []).find((v) => v.t === t);
function estoqueTotal(p) {
  if (p.variacoes) { const c = p.variacoes.filter(controla); return c.length ? c.reduce((s, v) => s + +v.estoque, 0) : null; }
  return controla(p) ? +p.estoque : null;
}
function esgotado(p) {
  if (p.variacoes) return p.variacoes.every(varEsgotada);
  return controla(p) && +p.estoque <= 0;
}
function pesoDe(p, t) { const v = variacao(p, t); return +((v && v.peso) || p.peso || 0); }
const PRODUTOS_LOJA = (_loja.produtos || PRODUTOS_PADRAO).map(normalizar);
let PRODUTOS = PRODUTOS_LOJA.filter((p) => p.ativo !== false);
if (_loja.taxaTele != null) LOJA.taxaTele = _loja.taxaTele;
LOJA.aberta = _loja.aberta !== false;
LOJA.avisoFechada = _loja.avisoFechada || "";
if (_loja.precosMontador) for (const k in _loja.precosMontador) if (MONTADOR[k]) MONTADOR[k].preco = _loja.precosMontador[k];

/* Foto com ajuste: "inteira" (sem cortar, laterais com fundo desfocado) ou "recorte" (zoom + posição) */
function fotoHTML(p, extra = "") {
  const a = p.fotoAjuste || { modo: "recorte", zoom: 100, x: 50, y: 50 };
  const src = String(p.foto).replace(/"/g, "&quot;");
  if (a.modo === "inteira")
    return `<div class="fotoaj inteira" ${extra}><img class="fundo" src="${src}" alt="" aria-hidden="true"><img class="frente" src="${src}" alt="" loading="lazy"></div>`;
  const z = (a.zoom || 100) / 100;
  return `<div class="fotoaj" ${extra}><img src="${src}" alt="" loading="lazy" style="object-position:${a.x}% ${a.y}%;transform:scale(${z});transform-origin:${a.x}% ${a.y}%"></div>`;
}

/* Pedidos feitos pelo site (para o painel; na demo ficam neste navegador) */
function registrarPedidoLocal(ped) {
  try {
    const lista = JSON.parse(localStorage.getItem("ci-pedidos") || "[]");
    lista.unshift(ped);
    localStorage.setItem("ci-pedidos", JSON.stringify(lista.slice(0, 100)));
  } catch (e) { console.warn(e); }
}
