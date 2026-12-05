// Dr. Hudson Picelli — interações
const WHATSAPP = "5519998124140";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// topo sólido ao rolar + botão flutuante
const topo = $("#topo"), flutua = $(".zap-flutua");
const aoRolar = () => {
  const y = window.scrollY;
  topo.classList.toggle("solido", y > 40);
  const ag = $("#agendar").getBoundingClientRect();
  const rod = $("#onde").getBoundingClientRect();
  const naTela = r => r.top < window.innerHeight && r.bottom > 0;
  flutua.classList.toggle("mostra", y > window.innerHeight * 0.8 && !naTela(ag) && !naTela(rod));
};
addEventListener("scroll", aoRolar, { passive: true }); aoRolar();

// menu do celular
$("#hamburguer").addEventListener("click", () => document.body.classList.toggle("menu-aberto"));
$$("#menu a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-aberto")));

// link ativo no menu
const secoes = ["inicio", "tratamentos", "resultados", "sobre", "duvidas"].map(id => document.getElementById(id));
const ioMenu = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("#menu a").forEach(a => a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
secoes.forEach(s => s && ioMenu.observe(s));

// aparece ao rolar
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { threshold: 0.15 });
$$(".aparece").forEach(el => io.observe(el));
// o que já está na tela ao abrir aparece logo
requestAnimationFrame(() => $$(".hero .aparece").forEach((el, i) => setTimeout(() => el.classList.add("visto"), 150 + i * 140)));

// galeria correndo: duplica os cards para o laço não ter emenda
const faixa = $(".trilho__faixa");
faixa.innerHTML += faixa.innerHTML;

// carrossel de tratamentos
const car = $("#carrossel"), barra = $("#progresso");
const passoCar = () => car.querySelector(".trat").offsetWidth + 22;
$$(".seta-bt").forEach(b => b.addEventListener("click", () => car.scrollBy({ left: passoCar() * +b.dataset.dir, behavior: "smooth" })));
const atualizaBarra = () => {
  const max = car.scrollWidth - car.clientWidth;
  const vis = car.clientWidth / car.scrollWidth;
  barra.style.width = (vis * 100) + "%";
  barra.style.marginLeft = (max ? (car.scrollLeft / max) * (100 - vis * 100) : 0) + "%";
};
car.addEventListener("scroll", atualizaBarra, { passive: true }); addEventListener("resize", atualizaBarra); atualizaBarra();

// antes e depois
const ab = $("#ab"), range = $("#abRange");
const moveAB = v => ab.style.setProperty("--p", v + "%");
range.addEventListener("input", e => moveAB(e.target.value));
// pequena demonstração quando aparece
new IntersectionObserver((es, o) => es.forEach(e => {
  if (!e.isIntersecting) return; o.disconnect();
  let t = 0; const anim = () => { t += 0.025; const v = 50 + Math.sin(t * 2.2) * 28 * Math.max(0, 1 - t / 3); moveAB(v); range.value = v; if (t < 3) requestAnimationFrame(anim); };
  anim();
}), { threshold: 0.5 }).observe(ab);

// diferenciais (lista + foto)
const difImg = $("#difImg");
$$(".dif__item").forEach(b => b.addEventListener("click", () => {
  $$(".dif__item").forEach(x => x.classList.toggle("ativo", x === b));
  difImg.style.opacity = 0;
  setTimeout(() => { difImg.src = b.dataset.img; difImg.style.opacity = 1; }, 220);
}));

// FAQ: só um aberto por vez
$$("#faq details").forEach(d => d.addEventListener("toggle", () => { if (d.open) $$("#faq details").forEach(x => x !== d && (x.open = false)); }));

// ===== agendamento =====
const estado = { tratamento: "Avaliação", dia: "", periodo: "" };
$$(".opcoes").forEach(grupo => grupo.addEventListener("click", e => {
  const b = e.target.closest(".opc"); if (!b) return;
  $$(".opc", grupo).forEach(x => x.classList.toggle("ativo", x === b));
  estado[grupo.dataset.campo] = b.dataset.v;
  montaMsg();
}));
["#nome", "#obs"].forEach(s => $(s).addEventListener("input", montaMsg));

function montaMsg() {
  const nome = $("#nome").value.trim();
  const obs = $("#obs").value.trim();
  const t = estado.tratamento;
  let m = `Olá, Dr. Hudson! ${nome ? `Meu nome é ${nome} e g` : "G"}ostaria de agendar `;
  m += t === "Avaliação" ? "uma avaliação." : t.startsWith("Estou com dor") ? "um atendimento: estou com dor." : `uma consulta para ${t.toLowerCase()}.`;
  const quando = [estado.dia && `${estado.dia === "sábado" ? "no" : "na"} ${estado.dia}`, estado.periodo && `de ${estado.periodo}`].filter(Boolean).join(" ");
  m += quando ? `\nPrefiro ${quando}.` : "\nTenho disponibilidade em qualquer horário.";
  if (obs) m += `\nObservação: ${obs}`;
  m += "\n\n(Enviado pelo site)";
  const el = $("#zapMsg");
  el.textContent = m;
  el.style.animation = "none"; el.offsetHeight; el.style.animation = "";
  $("#zapEnviar").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
}
montaMsg();

// botões "Agendar este tratamento" já escolhem o tratamento
$$("[data-agendar]").forEach(b => b.addEventListener("click", e => {
  e.preventDefault();
  const v = b.dataset.agendar;
  const alvo = $$('[data-campo="tratamento"] .opc').find(x => x.dataset.v === v);
  if (alvo) alvo.click();
  $("#agendar").scrollIntoView({ behavior: "smooth" });
}));

$("#ano").textContent = new Date().getFullYear();
