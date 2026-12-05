/* Site Express */
// Número do WhatsApp: só números, com 55 + DDD (ex.: "5511999999999"). Vazio = o WhatsApp abre pra escolher o contato.
const WHATSAPP = "5519998565950";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- WhatsApp ---------- */
$$(".js-zap").forEach(a => {
  const msg = a.dataset.msg || "Oi! Quero saber mais sobre o Site Express.";
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  a.target = "_blank"; a.rel = "noopener";
});

/* ---------- menu ---------- */
const menu = $("#menu");
$("#menuAbrir").addEventListener("click", () => menu.classList.toggle("aberto"));
$$(".menu-links a").forEach(a => a.addEventListener("click", () => menu.classList.remove("aberto")));

/* ---------- estrelas ---------- */
$$(".estrelas").forEach(box => {
  const n = Math.round(box.parentElement.offsetWidth / 9);
  let html = "";
  for (let i = 0; i < n; i++) {
    const t = Math.random() < .2 ? 2 : 1 + Math.random() * .6;
    html += `<i style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 100).toFixed(2)}%;width:${t}px;height:${t}px;animation-delay:${(-Math.random() * 4).toFixed(2)}s;animation-duration:${(3 + Math.random() * 4).toFixed(1)}s"></i>`;
  }
  box.innerHTML = html;
});


/* ---------- cilindro 3D do topo (igual à ref): cartões em pé vistos de dentro de um anel,
   os das pontas maiores e virados pra gente; gira só com a rolagem ---------- */
(() => {
  const arco = $('#arco');
  const anel = document.createElement('div');
  anel.className = 'anel';
  arco.appendChild(anel);
  // cada cartão em pé mostra 3 banners INTEIROS empilhados (nada cortado); sem o de Natal (b08)
  const ordem = [5, 12, 3, 10, 19, 14, 2, 13, 9, 16, 1, 18, 7, 20, 4, 11, 21, 15, 6, 17, 22];
  const n = 15, passo = 360 / n;
  const cards = Array.from({ length: n }, (_, i) => {
    const c = document.createElement('div');
    c.className = 'arco-card';
    c.innerHTML = [0, 1, 2].map(k => {
      const b = ordem[(i * 4 + k) % ordem.length];   // cartões vizinhos nunca repetem banner
      return `<img src="assets/banners/b${String(b).padStart(2, "0")}.webp" alt="">`;
    }).join("");
    anel.appendChild(c);
    return { c, ang: i * passo };
  });
  function desenha() {
    const cel = arco.offsetWidth < 760;
    const R = cel ? 470 : 900, P = cel ? 340 : 650;    // raio do anel e distância da câmera
    arco.style.perspective = P + 'px';
    const giro = -scrollY * .03;                        // graus por px rolado
    anel.style.transform = `translateZ(${P}px) rotateY(${giro}deg)`;
    cards.forEach(({ c, ang }) => {
      let a = ((ang + giro) % 360 + 540) % 360 - 180;     // ângulo visto da câmera
      c.style.transform = `rotateY(${ang}deg) translateZ(${-R}px)`;
      c.style.visibility = Math.abs(a) < 64 ? 'visible' : 'hidden';
    });
  }
  let pedido = false;
  const quadro = () => { pedido = false; desenha(); };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  addEventListener('resize', quadro);
  quadro();

  /* loja dentro da janela: parada; só desce com o mouse em cima (como na ref) e volta ao sair */
  const janelaEl = $('#janelaHero'), img = $('#janelaImg'), tela = img.parentElement;
  janelaEl.addEventListener('mouseenter', () => {
    const max = Math.max(0, Math.min(img.offsetHeight - tela.offsetHeight, 3200));
    img.style.transition = `transform ${Math.max(4, max / 380).toFixed(1)}s cubic-bezier(.45,0,.55,1)`;
    img.style.transform = `translateY(${-max}px)`;
  });
  janelaEl.addEventListener('mouseleave', () => {
    img.style.transition = 'transform 1.2s cubic-bezier(.4,0,.2,1)';
    img.style.transform = 'translateY(0)';
  });
})();

/* ---------- faixas de banners ---------- */
(() => {
  const todos = Array.from({ length: 22 }, (_, i) => `assets/banners/b${String(i + 1).padStart(2, "0")}.webp`);
  const metades = [todos.filter((_, i) => i % 2 === 0), todos.filter((_, i) => i % 2 === 1)];
  $$(".faixa").forEach((f, k) => {
    const lista = metades[k];
    f.innerHTML = [...lista, ...lista].map(s => `<img src="${s}" alt="Banner criado pela equipe" loading="lazy">`).join("");
    if (calmo) return;
    const dir = +f.dataset.dir;
    f.animate(
      dir > 0 ? [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }] : [{ transform: "translateX(-50%)" }, { transform: "translateX(0)" }],
      { duration: 70000, iterations: Infinity }
    );
  });
})();

/* ---------- carrossel das versões de celular ---------- */
(() => {
  const trilho = $("#trilho");
  const lojas = ["simple", "helm", "noblespaw", "taylor", "bremont", "vos", "elsp"];
  trilho.innerHTML = lojas.map(n => `<span class="cel-card"><img src="assets/demos/${n}-cel.jpg" alt="Versão de celular" loading="lazy"></span>`).join("");
  requestAnimationFrame(() => { trilho.scrollLeft = (trilho.scrollWidth - trilho.clientWidth) / 2; });
  const anda = d => trilho.scrollBy({ left: d * 248, behavior: "smooth" });
  $(".seta-e").addEventListener("click", () => anda(-1));
  $(".seta-d").addEventListener("click", () => anda(1));
})();

/* ---------- números contando ---------- */
(() => {
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    obs.unobserve(e.target);
    const el = e.target, fim = +el.dataset.conta, ini = performance.now(), dur = 1600;
    (function f(t) {
      const p = Math.min((t - ini) / dur, 1), v = Math.round(fim * (1 - Math.pow(1 - p, 3)));
      el.textContent = v;
      if (p < 1) requestAnimationFrame(f);
    })(ini);
  }), { threshold: .6 });
  $$("[data-conta]").forEach(el => obs.observe(el));
})();

/* ---------- entrada das seções ---------- */
(() => {
  const alvos = $$(".cab, .srv, .demo, .banners-cab, .passo, .cta, .plano-unico, .aviso, .faq-card, .faq-lista details");
  alvos.forEach(el => el.classList.add("revela"));
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const irmaos = [...e.target.parentElement.children].filter(x => x.classList.contains("revela"));
    e.target.style.transitionDelay = Math.max(0, irmaos.indexOf(e.target)) * 70 + "ms";
    e.target.classList.add("on");
    obs.unobserve(e.target);
  }), { threshold: .15, rootMargin: "0px 0px -40px 0px" });
  alvos.forEach(el => obs.observe(el));
})();

/* ---------- janela de demo ---------- */
(() => {
  const modal = $("#modal");
  $$(".demo, .ver-demo").forEach(d => d.addEventListener("click", ev => {
    ev.preventDefault();
    $("#modalImg").src = `assets/demos/${d.dataset.demo}-pc.jpg`;
    $("#modalNome").textContent = d.dataset.nome;
    $(".modal-tela").scrollTop = 0;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }));
  const fecha = () => { modal.hidden = true; document.body.style.overflow = ""; };
  $$("[data-fechar]", modal).forEach(b => b.addEventListener("click", fecha));
  addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) fecha(); });
})();

/* ---------- vídeo de vendas (VSL) ----------
   Começa sozinho sem som; "clique para ouvir" volta pro início com som.
   Não dá pra avançar nem voltar (sem controles; qualquer pulo é desfeito).
   Clique no vídeo só pausa/continua. A barra corre rápido no começo e devagar depois. */
(() => {
  const box = $("#vsl"), v = $("#vslVideo"), barra = $("#vslBarra");
  if (!box || !v) return;
  let ok = 0; // último tempo "legítimo"
  const prog = (p) => Math.pow(Math.min(1, Math.max(0, p)), 0.4); // 10% do vídeo = 40% da barra
  const tique = () => {
    if (v.duration) barra.style.width = (prog(v.currentTime / v.duration) * 100).toFixed(2) + "%";
    if (!v.seeking && Math.abs(v.currentTime - ok) < 1.5) ok = v.currentTime;
    requestAnimationFrame(tique);
  };
  requestAnimationFrame(tique);
  v.addEventListener("seeking", () => { if (Math.abs(v.currentTime - ok) > 0.5) v.currentTime = ok; });
  v.addEventListener("ratechange", () => { if (v.playbackRate !== 1) v.playbackRate = 1; });
  v.addEventListener("contextmenu", (e) => e.preventDefault());
  v.addEventListener("keydown", (e) => e.preventDefault());
  v.addEventListener("ended", () => { box.classList.add("acabou"); box.classList.remove("pausado"); });

  // começa mudo quando aparece na tela
  const tocar = () => v.play().catch(() => {});
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !box.classList.contains("com-som") && v.paused && !box.classList.contains("acabou")) tocar();
  }), { threshold: 0.4 }).observe(box);

  $("#vslSom").addEventListener("click", () => {
    ok = 0; v.currentTime = 0; v.muted = false; box.classList.add("com-som"); tocar();
  });
  const alterna = () => {
    if (!box.classList.contains("com-som") || box.classList.contains("acabou")) return;
    if (v.paused) { tocar(); box.classList.remove("pausado"); } else { v.pause(); box.classList.add("pausado"); }
  };
  v.addEventListener("click", alterna);
  $("#vslPausa").addEventListener("click", alterna);
})();
