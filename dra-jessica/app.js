// Dra. Jessy Vertu — interações do site
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ZAP = "5519991090106";

  // topo sólido ao rolar
  const topo = $("#topo");
  const flutua = $("#flutua");
  const agendar = $("#agendar");
  const rodape = $("#contato");
  const aoRolar = () => {
    const y = window.scrollY;
    topo.classList.toggle("solido", y > 40);
    const a = agendar.getBoundingClientRect(), r = rodape.getBoundingClientRect(), h = innerHeight;
    const perto = (a.top < h && a.bottom > 0) || r.top < h;
    flutua.classList.toggle("mostra", y > h * 0.9 && !perto);
  };
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  // menu do celular
  $("#hamb").addEventListener("click", () => document.body.classList.toggle("menu-aberto"));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-aberto")));

  // link ativo do menu
  const secoes = $$("#menu a[href^='#']:not(.bt)").map((a) => [a, $(a.getAttribute("href"))]).filter(([, s]) => s);
  const obsMenu = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (e.isIntersecting) secoes.forEach(([a, s]) => a.classList.toggle("ativo", s === e.target));
  }), { rootMargin: "-45% 0px -50% 0px" });
  secoes.forEach(([, s]) => obsMenu.observe(s));

  // aparecer ao rolar (com leve escalonamento entre irmãos)
  const obs = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const irmaos = $$(":scope > .aparece", e.target.parentElement);
    const i = Math.max(0, irmaos.indexOf(e.target));
    e.target.style.transitionDelay = Math.min(i * 90, 360) + "ms";
    e.target.classList.add("visto");
    obs.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".aparece").forEach((el) => obs.observe(el));

  // contadores
  const conta = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, fim = +el.dataset.conta, mais = el.textContent.trim().startsWith("+") ? "+" : "";
    const t0 = performance.now(), dur = 1600;
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(fim * (1 - Math.pow(1 - p, 3)));
      el.textContent = mais + v;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    conta.unobserve(el);
  }), { threshold: 0.6 });
  $$("[data-conta]").forEach((el) => conta.observe(el));

  // queixas
  const QX = [
    { img: "r-projecao", tag: "Volume e projeção", tit: "Mais volume na parte de cima, mais projeção no perfil.", txt: "O plano devolve sustentação à parte superior do glúteo e cria a curva que faltava de lado, sem exagero e sem perder a naturalidade." },
    { img: "r-caidinho", tag: "Sustentação", tit: "Um bumbum que volta a ficar no lugar.", txt: "Firmeza e sustentação trabalhadas juntas para levantar o contorno e tirar aquela sensação de bumbum caído." },
    { img: "r-triangulo", tag: "Formato", tit: "Do triângulo ao formato arredondado.", txt: "A doutora redistribui o volume onde ele faz falta, desenhando uma silhueta mais redonda e harmônica." },
    { img: "r-borboleta", tag: "Asa de borboleta", tit: "Menos efeito asa de borboleta, mais contorno.", txt: "As laterais ganham preenchimento na medida certa e o desenho do quadril fica contínuo e suave." },
    { img: "r-empinado", tag: "Redondo e empinado", tit: "Redondinho, empinado e com cara de seu.", txt: "Projeção e arredondamento combinados para um resultado que aparece na roupa e no biquíni, com naturalidade." },
    { img: "r-contorno", tag: "Contorno", tit: "Contorno marcado, do quadril à coxa.", txt: "A transição entre cintura, glúteo e coxa fica mais definida, valorizando a curva natural do seu corpo." },
  ];
  const qxImg = $("#qxImg"), qxTag = $("#qxTag"), qxTit = $("#qxTit"), qxTxt = $("#qxTxt");
  QX.forEach((q) => { const i = new Image(); i.src = `assets/fotos/${q.img}.jpg`; });
  $$(".qx__bt").forEach((bt) => bt.addEventListener("click", () => {
    if (bt.classList.contains("ativo")) return;
    $$(".qx__bt").forEach((b) => { b.classList.toggle("ativo", b === bt); b.setAttribute("aria-selected", b === bt); });
    const q = QX[+bt.dataset.i];
    qxImg.classList.add("troca");
    setTimeout(() => {
      qxImg.src = `assets/fotos/${q.img}.jpg`;
      qxImg.alt = `Antes e depois: ${q.tag.toLowerCase()}`;
      qxTag.textContent = q.tag; qxTit.textContent = q.tit; qxTxt.textContent = q.txt;
      qxImg.onload = () => qxImg.classList.remove("troca");
      if (qxImg.complete) qxImg.classList.remove("troca");
    }, 260);
    if (innerWidth <= 1024) $(".qx__painel").scrollIntoView({ behavior: "smooth", block: "start" });
  }));

  // carrossel de resultados
  const res = $("#res"), barra = $("#resBarra");
  const atualizaBarra = () => {
    const max = res.scrollWidth - res.clientWidth;
    const vis = res.clientWidth / res.scrollWidth;
    barra.style.width = vis * 100 + "%";
    barra.style.left = (max > 0 ? res.scrollLeft / max : 0) * (1 - vis) * 100 + "%";
  };
  res.addEventListener("scroll", atualizaBarra, { passive: true });
  addEventListener("resize", atualizaBarra);
  atualizaBarra();
  $$(".seta").forEach((s) => s.addEventListener("click", () => {
    const card = $(".res__card", res);
    res.scrollBy({ left: +s.dataset.dir * (card.offsetWidth + 22), behavior: "smooth" });
  }));
  // arrastar com o mouse
  let arr = null;
  res.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    arr = { x: e.clientX, s: res.scrollLeft, moveu: false };
  });
  addEventListener("pointermove", (e) => {
    if (!arr) return;
    const dx = e.clientX - arr.x;
    if (Math.abs(dx) > 4) { arr.moveu = true; res.classList.add("arrastando"); }
    res.scrollLeft = arr.s - dx;
  });
  addEventListener("pointerup", () => {
    if (!arr) return;
    arr = null;
    if (res.classList.contains("arrastando")) {
      const card = $(".res__card", res), w = card.offsetWidth + 22;
      res.classList.remove("arrastando");
      res.scrollTo({ left: Math.round(res.scrollLeft / w) * w, behavior: "smooth" });
    }
  });

  // imagem que acompanha o cursor nos tratamentos
  const flu = $("#ltFlutua"), fluImg = $("img", flu);
  let fx = 0, fy = 0, tx = 0, ty = 0, rodando = false;
  const anima = () => {
    fx += (tx - fx) * 0.16; fy += (ty - fy) * 0.16;
    flu.style.left = fx + "px"; flu.style.top = fy + "px";
    if (rodando) requestAnimationFrame(anima);
  };
  $$("#listaTrat li").forEach((li) => {
    const i = new Image(); i.src = li.dataset.img;
    li.addEventListener("mouseenter", (e) => {
      fluImg.src = li.dataset.img;
      if (!rodando) { fx = tx = e.clientX + 160; fy = ty = e.clientY; rodando = true; requestAnimationFrame(anima); }
      flu.classList.add("mostra");
    });
    li.addEventListener("mousemove", (e) => { tx = e.clientX + 160; ty = e.clientY; });
  });
  $("#listaTrat").addEventListener("mouseleave", () => { flu.classList.remove("mostra"); setTimeout(() => { if (!flu.classList.contains("mostra")) rodando = false; }, 400); });

  // FAQ: um aberto por vez
  $$("#faq details").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) $$("#faq details").forEach((o) => { if (o !== d) o.open = false; });
  }));

  // agendamento → WhatsApp
  const escolha = { interesse: "Avaliação Bumbum Slim™", cidade: "Rio Claro", periodo: "" };
  const nome = $("#nome"), zapMsg = $("#zapMsg"), zapEnviar = $("#zapEnviar");
  const monta = () => {
    const n = nome.value.trim();
    const ola = n ? `Olá! Meu nome é ${n}.` : "Olá!";
    const oque = escolha.interesse.startsWith("Avaliação") ? `uma ${escolha.interesse}` : `uma avaliação para ${escolha.interesse}`;
    const quando = escolha.periodo ? `, de preferência no período da ${escolha.periodo}` : "";
    const msg = `${ola} Gostaria de agendar ${oque} com a Dra. Jessy Vertu em ${escolha.cidade}${quando}.\n\nPode me passar os horários disponíveis?`;
    zapMsg.textContent = msg;
    zapMsg.style.animation = "none"; void zapMsg.offsetWidth; zapMsg.style.animation = "";
    zapEnviar.href = `https://wa.me/${ZAP}?text=${encodeURIComponent(msg + "\n(Enviado pelo site)")}`;
  };
  const marca = (campo, v) => {
    escolha[campo] = v;
    $$(`[data-campo="${campo}"] .opc`).forEach((o) => o.classList.toggle("ativo", o.dataset.v === v));
    monta();
  };
  $$(".opcoes").forEach((g) => $$(".opc", g).forEach((o) => o.addEventListener("click", () => marca(g.dataset.campo, o.dataset.v))));
  let tempo;
  nome.addEventListener("input", () => { clearTimeout(tempo); tempo = setTimeout(monta, 180); });
  monta();

  // botões que já escolhem o tratamento
  $$("[data-agendar]").forEach((a) => a.addEventListener("click", () => marca("interesse", a.dataset.agendar)));

  $("#ano").textContent = new Date().getFullYear();
})();
