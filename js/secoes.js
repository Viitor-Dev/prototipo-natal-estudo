// Seções 2 a 6: bolhas viram neve, bebidas, lata com nome e estampa, presente a caminho, contagem final.
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pequeno = matchMedia('(max-width: 900px)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const G = window.gsap, ST = window.ScrollTrigger;
  const anima = !!G && !reduz;
  if (G && ST) G.registerPlugin(ST);

  // Liga um loop de desenho só enquanto o elemento está visível.
  function quandoVisivel(el, fn) {
    let id = 0, on = false;
    const passo = t => { fn(t); if (on) id = requestAnimationFrame(passo); };
    new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !reduz) id = requestAnimationFrame(passo); else cancelAnimationFrame(id);
    }).observe(el);
    if (reduz) requestAnimationFrame(() => fn(0));
  }
  function telaCanvas(cv) {
    const c = cv.getContext('2d'); const o = { c, w: 1, h: 1 };
    const ajusta = () => { o.w = cv.width = Math.max(1, cv.clientWidth * dpr); o.h = cv.height = Math.max(1, cv.clientHeight * dpr); };
    ajusta(); addEventListener('resize', ajusta); o.ajusta = ajusta; return o;
  }

  // ---------- Divisa: silhueta chapada de pinheiros entre o hero e a história ----------
  if (anima && ST) {
    // a silhueta nasce escondida atrás do fim do hero e sobe com a rolagem
    // degradê que costura o fim do hero com a história; nasce invisível pra não escurecer os botões
    G.fromTo('.divisa', { '--emenda': 0 }, { '--emenda': 1, ease: 'none',
      scrollTrigger: { trigger: '.divisa', start: 'top 98%', end: 'top 60%', scrub: true } });
  }

  // ---------- 2 · Bolhas viram neve ----------
  const historia = $('.historia');
  const estatico = pequeno || !anima || !ST;
  if (estatico) historia.classList.add('estatico');
  const tb = telaCanvas($('.bolhas'));
  const nB = pequeno ? 70 : 150;
  const parts = Array.from({ length: nB }, () => ({ x: Math.random(), y: Math.random() * 1.1, r: 1.5 + Math.random() * 6, v: .0012 + Math.random() * .0028, o: Math.random() * 6, neve: false, pop: 0 }));
  let prog = 0;
  function bolhas(t) {
    const { c, w, h } = tb; c.clearRect(0, 0, w, h);
    const linha = .15 + prog * 1.05; // acima da linha, bolha vira neve
    for (const p of parts) {
      if (!p.neve) {
        p.y -= p.v; p.x += Math.sin(t * .003 + p.o) * .0007;
        if (p.y < linha) { p.neve = true; p.pop = 1; }
      } else {
        p.y += p.v * .3; p.x += Math.sin(t * .0012 + p.o) * .0005;
        if (p.y > 1.05) { if (linha < 1) { p.y = 1.05; p.neve = false; } else p.y = -.03; p.x = Math.random(); }
      }
      if (p.y < -.05) { p.y = 1.05; p.neve = false; p.x = Math.random(); }
      const x = p.x * w, y = p.y * h, r = p.r * dpr;
      if (p.neve) {
        p.pop *= .9;
        c.globalAlpha = .85; c.fillStyle = '#fff';
        c.beginPath(); c.arc(x, y, r * (.55 + p.pop * .8), 0, 6.283); c.fill();
      } else {
        c.globalAlpha = .55; c.strokeStyle = '#fff'; c.lineWidth = 1.2 * dpr;
        c.beginPath(); c.arc(x, y, r, 0, 6.283); c.stroke();
        c.globalAlpha = .8; c.fillStyle = '#fff';
        c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, 6.283); c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  quandoVisivel(historia, bolhas);

  if (!estatico) {
    const tl = G.timeline({ scrollTrigger: { trigger: historia, start: 'top top', end: '+=260%', pin: true, scrub: 1, onUpdate: s => { prog = s.progress; }, onRefresh: () => tb.ajusta() } });
    tl.from('.frase-1', { opacity: 0, yPercent: 40, duration: 1 })
      .from('.painel-1', { xPercent: -160, rotate: -24, duration: 1.4, ease: 'power3.out' }, .2)
      .to('.frase-1', { opacity: 0, yPercent: -40, duration: .8 }, 1.8)
      .fromTo('.frase-2', { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: .9 }, 2.2)
      .from('.painel-2', { xPercent: 160, rotate: 24, duration: 1.4, ease: 'power3.out' }, 2.3)
      .to('.painel-1', { y: '-12svh', rotate: -12, duration: 1.6 }, 2.3)
      .to('.frase-2', { opacity: 0, yPercent: -40, duration: .8 }, 4)
      .to('.painel-1', { xPercent: -170, duration: 1.1, ease: 'power2.in' }, 4)
      .to('.painel-2', { xPercent: 170, duration: 1.1, ease: 'power2.in' }, 4.1)
      .fromTo('.frase-3', { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: 1 }, 4.6)
      .to({}, { duration: .8 });
  } else if (ST && G) {
    ST.create({ trigger: historia, start: 'top bottom', end: 'bottom top', onUpdate: s => { prog = s.progress; } });
  } else prog = 1;

  // ---------- 3 · Bebidas ----------
  const bebidas = [
    { nome: 'Original', giga: 'ORIGINAL', linha: 'A clássica, gelada, no centro da mesa.', img: 'img/lata-original.webp', alt: 'Lata vermelha gelada', fundo: '#E10915', tinta: '#ffffff', cor: '#ffffff', alt_: .74 },
    { nome: 'Sem Açúcar', giga: 'SEM AÇÚCAR', linha: 'O mesmo brinde, sem açúcar.', img: 'img/lata-sem-acucar.webp', alt: 'Lata preta gelada', fundo: '#121212', tinta: '#ffffff', cor: '#E10915', alt_: .74 },
    { nome: 'Garrafa de vidro', giga: 'VIDRO', linha: 'Aquela que todo mundo disputa na geladeira.', img: 'img/garrafa-limpa.webp', alt: 'Garrafa de vidro gelada', fundo: '#C9CDD2', tinta: '#1a0204', cor: '#E10915', alt_: 1 }
  ];
  const secB = $('.bebidas'), gigaP = $('.bebida-gigante'), giga = $('.bebida-gigante span'), imgB = $('.bebida-img'), palcoB = $('.bebida-palco');
  bebidas.forEach(b => { const i = new Image(); i.src = b.img; });
  let atual = 0, ocupado = false;
  function ajustaGiga() {
    gigaP.style.fontSize = '100px';
    const larg = gigaP.scrollWidth || 1;
    gigaP.style.fontSize = Math.min(100 * innerWidth * .9 / larg, innerHeight * .5) + 'px';
  }
  // pílula que escorrega entre as abas esticando como líquido, e o ícone ativo dá um pulinho
  const pilula = $('.bebidas-pilula'), tabs = $$('.bebida-tab');
  let pilulaIdx = -1;
  function movePilula(i, seco) {
    const t = tabs[i]; if (!t || !pilula) return;
    const ax = t.offsetLeft - 5, aw = t.offsetWidth;
    if (!anima || seco || pilulaIdx < 0) {
      if (anima) G.set(pilula, { x: ax, width: aw }); else { pilula.style.width = aw + 'px'; pilula.style.transform = `translateX(${ax}px)`; }
      pilulaIdx = i; return;
    }
    if (i === pilulaIdx) return;
    const de = tabs[pilulaIdx], dx0 = de.offsetLeft - 5, dw = de.offsetWidth, indo = i > pilulaIdx;
    G.killTweensOf(pilula, 'x,width,scaleY');
    G.timeline()
      .to(pilula, { x: indo ? dx0 : ax, width: indo ? ax + aw - dx0 : dx0 + dw - ax, scaleY: .84, duration: .26, ease: 'power2.in' })
      .to(pilula, { x: ax, width: aw, scaleY: 1, duration: .7, ease: 'elastic.out(1,.55)' });
    const ic = t.querySelector('img');
    G.timeline()
      .to(ic, { y: -16, scaleX: .88, scaleY: 1.14, rotate: indo ? 16 : -16, duration: .22, ease: 'power2.out' }, .12)
      .to(ic, { y: 0, scaleX: 1.14, scaleY: .86, rotate: 0, duration: .22, ease: 'power2.in' })
      .to(ic, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1,.4)', clearProps: 'transform' });
    pilulaIdx = i;
  }
  addEventListener('resize', () => movePilula(atual, true));
  if (document.fonts) document.fonts.ready.then(() => movePilula(atual, true));
  function aplica(b) {
    secB.style.setProperty('--fundo', b.fundo); secB.style.setProperty('--tinta', b.tinta);
    giga.innerHTML = [...b.giga].map(c => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join(''); giga.style.color = b.cor; ajustaGiga();
    imgB.src = b.img; imgB.alt = b.alt; imgB.style.height = (b.alt_ * 100) + '%';
    $('.bebida-nome').textContent = b.nome; $('.bebida-linha').textContent = b.linha;
    const i = bebidas.indexOf(b), prox = bebidas[(i + 1) % bebidas.length];
    $('.bebidas-contador b').textContent = String(i + 1).padStart(2, '0');
    $$('.bebida-tab').forEach((t, k) => { t.classList.toggle('ativo', k === i); t.setAttribute('aria-selected', k === i); });
    movePilula(i);
    $('.bebida-prox img').src = prox.img; $('.bebida-prox').setAttribute('aria-label', 'Ver ' + prox.nome);
    navCor();
  }
  const nav = $('.nav'); let naBebida = false;
  const rolouNav = () => nav.classList.toggle('rolou', scrollY > 40);
  addEventListener('scroll', rolouNav, { passive: true }); rolouNav();
  function navCor() { nav.classList.toggle('nav-escura', naBebida && bebidas[atual].tinta !== '#ffffff'); }
  if (ST) ST.create({ trigger: secB, start: 'top 60px', end: 'bottom 60px', onToggle: s => { naBebida = s.isActive; navCor(); } });
  function vai(dir, para) {
    if (ocupado) return;
    secB.classList.add('mexeu');
    const novo = para !== undefined ? para : (atual + dir + bebidas.length) % bebidas.length;
    if (novo === atual) return;
    if (para !== undefined) dir = para > atual ? 1 : -1;
    const b = bebidas[atual = novo];
    if (!anima) { aplica(b); return; }
    ocupado = true;
    // a bebida que sai vira um fantasma e cruza a tela enquanto a nova já entra: nunca fica vazio
    const fant = imgB.cloneNode(); fant.className = 'bebida-img bebida-fantasma'; fant.alt = '';
    palcoB.appendChild(fant);
    G.set(fant, { x: G.getProperty(imgB, 'x'), y: G.getProperty(imgB, 'y'), rotate: G.getProperty(imgB, 'rotate') });
    aplica(b);
    G.timeline({ onComplete: () => { ocupado = false; fant.remove(); } })
      .to(fant, { x: () => -dir * innerWidth * .62, rotate: -dir * 22, scale: .82, opacity: 0, duration: .8, ease: 'power3.inOut' }, 0)
      .fromTo(imgB, { x: () => dir * innerWidth * .62, rotate: dir * 22, scale: .82, opacity: 0 }, { x: 0, rotate: 0, scale: 1, opacity: 1, duration: 1, ease: 'expo.out' }, .1)
      .fromTo('.bebida-gigante span i', { xPercent: dir * 60, yPercent: 0, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .8, stagger: { each: .035, from: dir > 0 ? 'start' : 'end' }, ease: 'expo.out' }, .15)
      .fromTo('.bebida-prox img', { opacity: 0 }, { opacity: .45, duration: .5, clearProps: 'opacity' }, .5)
      .fromTo('.bebidas-base > div:first-child', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5 }, .35);
  }
  $$('.seta').forEach(s => s.addEventListener('click', () => vai(+s.dataset.dir)));
  $$('.bebida-tab').forEach(t => t.addEventListener('click', () => vai(1, +t.dataset.i)));
  $('.bebida-prox').addEventListener('click', () => vai(1));
  if (anima) {
    G.to(imgB, { y: -16, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    if (ST) ST.create({ trigger: secB, start: 'top 70%', once: true, onEnter: () => {
      G.fromTo('.bebida-gigante i', { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, stagger: .05, ease: 'back.out(1.5)' });
      G.fromTo(imgB, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out' });
      G.fromTo(pilula, { opacity: 0 }, { opacity: 1, duration: .6, delay: .6, onStart: () => movePilula(atual, true) });
      G.fromTo('.bebidas-lista .bebida-tab', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .08, delay: .4, clearProps: 'transform,opacity' });
    } });
  }
  // arrastar de lado: a bebida acompanha o ponteiro e troca ao soltar
  let x0 = null, dxB = 0;
  imgB.addEventListener('dragstart', e => e.preventDefault());
  secB.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button, a, input') || ocupado) return;
    x0 = e.clientX; dxB = 0; secB.classList.add('arrastando');
  });
  addEventListener('pointermove', e => {
    if (x0 === null) return; dxB = e.clientX - x0;
    if (anima) G.set(imgB, { x: dxB * .7, rotate: dxB * .025 });
  });
  const solta = () => {
    if (x0 === null) return; x0 = null; secB.classList.remove('arrastando');
    if (Math.abs(dxB) > 70) vai(dxB < 0 ? 1 : -1);
    else if (anima) G.to(imgB, { x: 0, rotate: 0, duration: .7, ease: 'elastic.out(1,.5)' });
  };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  // scroll lateral do trackpad (ou shift + roda) também troca; um gesto = uma troca
  let somaW = 0, travaW = false, zeraW;
  secB.addEventListener('wheel', e => {
    const lat = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (!lat) return;
    e.preventDefault(); clearTimeout(zeraW); zeraW = setTimeout(() => { somaW = 0; travaW = false; }, 260);
    if (travaW) return;
    somaW += lat;
    if (Math.abs(somaW) > 60 && !ocupado) { vai(somaW > 0 ? 1 : -1); travaW = true; }
  }, { passive: false });
  addEventListener('resize', ajustaGiga);
  aplica(bebidas[0]);
  if (document.fonts) document.fonts.ready.then(ajustaGiga);

  // ---------- 4 · Lata com nome ----------
  const nomeEl = $('.lata-nome'), campo = $('#lata-campo');
  const exemplos = ['Mãe', 'Vó', 'Tio', 'Amor', 'Você'];
  let ie = 0, ciclo = null;
  // A lata é montada num canvas (lata-arte.js): lata pronta da estampa + logo + nome impresso no metal
  const lataEl = $('.lata'), lataImg = $('.lata > img:first-child');
  const LOGO = 'img/marca/logo-branco.svg', baseDe = e => e ? `img/lata-${e}.webp` : 'img/lata-nome.webp';
  let estampa = '', pedido = 0;
  function cabe() {}
  async function pintaLata(nome = nomeEl.textContent, est = estampa, largura = 0) {
    const cv = await montaLata({ base: baseDe(est), logo: LOGO, nome, fonte: 'script', largura });
    // toBlob codifica fora da thread principal (toDataURL travava a página)
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/webp', .9));
    return URL.createObjectURL(blob);
  }
  async function trocaLata(muda) {
    const id = ++pedido; muda();
    const url = await pintaLata(); if (id !== pedido) return;
    const im = new Image(); im.src = url; try { await im.decode(); } catch (e) {}
    if (id !== pedido) return;
    const troca = () => { const velho = lataImg.src; lataImg.src = url; lataImg.alt = `Lata com o nome ${nomeEl.textContent}`; if (velho.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(velho), 2000); };
    if (!anima) { troca(); return; }
    G.killTweensOf(lataEl, 'scaleX');
    G.timeline()
      .to(lataEl, { scaleX: .04, duration: .2, ease: 'power2.in' })
      .add(troca)
      .to(lataEl, { scaleX: 1, duration: .55, ease: 'back.out(1.7)' })
      .fromTo('.lata-brilho', { opacity: 1, backgroundPosition: '120% 0' }, { backgroundPosition: '-30% 0', duration: .9, ease: 'power2.inOut' }, '<')
      .to('.lata-brilho', { opacity: 0, duration: .3 });
  }
  function gira(nome) { trocaLata(() => { nomeEl.textContent = nome; }); }
  function iniciaCiclo() { if (!ciclo && !reduz) ciclo = setInterval(() => gira(exemplos[ie = (ie + 1) % exemplos.length]), 2200); }
  function paraCiclo() { clearInterval(ciclo); ciclo = null; }
  new IntersectionObserver(([e]) => e.isIntersecting && !campo.value ? iniciaCiclo() : paraCiclo()).observe($('.lata-sec'));
  campo.addEventListener('focus', paraCiclo);
  campo.addEventListener('blur', () => { if (!campo.value.trim()) iniciaCiclo(); });
  $('.lata-form').addEventListener('submit', e => { e.preventDefault(); paraCiclo(); gira(campo.value.trim() || 'Você'); });
  pintaLata().then(url => { lataImg.src = url; lataImg.alt = `Lata com o nome ${nomeEl.textContent}`; });
  // latinhas do fundo: cada uma com uma estampa e um nome
  const ocioso = window.requestIdleCallback || (f => setTimeout(f, 600));
  ocioso(() => $$('.mini').forEach(mi => pintaLata(mi.dataset.nome, mi.dataset.e, 320).then(url => { mi.querySelector('img').src = url; })));

  // Estampas: cada uma é uma lata pronta, gerada com a arte impressa
  $$('.estampa').forEach(bt => bt.addEventListener('click', () => trocaLata(() => {
    estampa = bt.dataset.e;
    $$('.estampa').forEach(o => { o.classList.toggle('ativo', o === bt); o.setAttribute('aria-checked', o === bt); });
  })));
  ['ursos', 'flocos', 'noel', 'caminhao'].forEach(e => { const i = new Image(); i.src = baseDe(e); });

  // Rolagem: eco de nomes, latinhas em camadas e a lata girando
  if (anima && ST) {
    const secL = $('.lata-sec');
    G.timeline({ scrollTrigger: { trigger: secL, start: 'top bottom', end: 'bottom top', scrub: .6 } })
      .fromTo('.lata-eco p:nth-child(1)', { xPercent: 0 }, { xPercent: -35, ease: 'none' }, 0)
      .fromTo('.lata-eco p:nth-child(2)', { xPercent: -40 }, { xPercent: -5, ease: 'none' }, 0)
      .fromTo('.m1', { y: 260 }, { y: -320, ease: 'none' }, 0)
      .fromTo('.m2', { y: 140 }, { y: -160, ease: 'none' }, 0)
      .fromTo('.m3', { y: 380 }, { y: -420, ease: 'none' }, 0)
      .fromTo('.m4', { y: 100 }, { y: -120, ease: 'none' }, 0)
      .fromTo('.lata-palco', { y: 120, rotate: -10, scale: .86 }, { y: -60, rotate: 5, scale: 1, ease: 'none' }, 0)
      .fromTo('.lata-halo', { scale: .6, opacity: .3 }, { scale: 1.25, opacity: 1, ease: 'none' }, 0);
    ST.create({ trigger: secL, start: 'top 65%', once: true, onEnter: () => {
      G.fromTo('.lata-texto > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .08, ease: 'power3.out', clearProps: 'transform,opacity' });
    } });
  }

  // ---------- 5 · Presente a caminho ----------
  const carrega = src => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
  async function compoeLata() { return pintaLata(); }

  const secP = $('.presente'), statusP = $('.presente-status'), pacote = $('.pacote'), pLata = $('.pacote-lata');
  const pFechado = $('.pacote-fechado'), cartaoP = $('.pacote .cartao'), pAbertos = $$('.pacote-aberto, .pacote-frente');
  const mapa = $('.mapa'), veuP = $('.presente-veu'), linha = $('.rota-linha'), sombra = $('.rota-sombra');
  const pinos = $$('.pino'), rider = $('.mapa-pacote'), finalP = $$('.presente-final .marca-texto'), flocosP = $('.flocos');
  const btPlay = $('#presente-play'), btDeNovo = $('#presente-denovo'), btOutra = $('#presente-outra');
  const TXT0 = statusP.innerHTML;
  let nomeP = 'você', tocando = false, filmeP = null, boia = null;

  // A rota é um caminho SVG sobre o mapa; cada pino fica numa fração do caminho
  const L = linha.getTotalLength();
  const fr = pinos.map(p => {
    const x = +p.dataset.x, y = +p.dataset.y; let melhor = 0, dist = 1e9;
    for (let s = 0; s <= 500; s++) { const q = linha.getPointAtLength(L * s / 500), d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < dist) { dist = d; melhor = s / 500; } }
    return melhor;
  });
  fr[0] = 0; fr[fr.length - 1] = 1;
  function poeRota(p) {
    const d = L * p;
    linha.style.strokeDasharray = sombra.style.strokeDasharray = `${d} ${L + 10}`;
    const q = linha.getPointAtLength(d);
    rider.style.left = (q.x / 12) + '%'; rider.style.top = (q.y / 6.7) + '%';
  }

  async function enviar() {
    paraCiclo();
    if (campo.value.trim() && nomeEl.textContent !== campo.value.trim()) { nomeEl.textContent = campo.value.trim(); cabe(); }
    let url; try { url = await compoeLata(); } catch (e) { url = 'img/lata-original.webp'; }
    return { url, nome: nomeEl.textContent };
  }
  async function preparaPresente() {
    const { url, nome } = await enviar(); nomeP = nome;
    if (pLata.src.indexOf(url) < 0) pLata.src = url;
    $('.cartao-para').textContent = 'Para ' + nome; $('.final-nome').textContent = nome;
  }
  if (ST) ST.create({ trigger: secP, start: 'top 90%', onEnter: () => { if (!tocando) preparaPresente(); } });

  const mostra = (el, sim) => { el.hidden = !sim; };
  // Estado de repouso: mapa de perto e desfocado, caixa aberta e a lata flutuando em cima
  function repouso() {
    if (filmeP) { filmeP.kill(); filmeP = null; }
    tocando = false; flocosP.innerHTML = ''; secP.classList.remove('acabou'); statusP.innerHTML = TXT0;
    mostra(btPlay, true); mostra(btDeNovo, false); mostra(btOutra, false);
    if (!anima) return;
    G.killTweensOf([mapa, pacote, pLata, rider, cartaoP, pFechado, veuP, btPlay, btDeNovo, btOutra, ...finalP, ...pinos.map(p => p.firstElementChild)]);
    G.set(mapa, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1.4, rotate: -2 });
    G.set(veuP, { autoAlpha: 1 });
    G.set(pacote, { x: 0, y: 0, scale: 1, rotate: 0, autoAlpha: 1 });
    G.set(pAbertos, { autoAlpha: 1 });
    G.set([pFechado, cartaoP], { autoAlpha: 0 });
    G.set(pLata, { autoAlpha: 1, y: () => -pacote.offsetWidth * .5, rotate: -8 });
    G.set(rider, { xPercent: -50, yPercent: -78, x: 0, y: 0, scale: 1, rotate: 0, autoAlpha: 0 });
    pinos.forEach(p => { G.set(p.querySelector('i'), { scale: 0 }); G.set(p.querySelector('span'), { clipPath: 'inset(0% 100% 0% 0%)' }); });
    G.set(finalP, { autoAlpha: 0, '--m': 0 });
    G.set([btPlay, btDeNovo, btOutra], { autoAlpha: 1, scale: 1, y: 0 });
    poeRota(0);
    boia = G.to(pLata, { rotate: 8, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }

  function flocos() {
    const n = innerWidth < 700 ? 22 : 40;
    for (let k = 0; k < n; k++) {
      const f = document.createElement('i'); f.style.left = (Math.random() * 100) + '%'; f.style.setProperty('--t', (8 + Math.random() * 16) + 'px');
      flocosP.appendChild(f);
      G.fromTo(f, { y: 0, rotate: Math.random() * 180 }, { y: () => innerHeight + 60, x: (Math.random() - .5) * 160, rotate: '+=' + (180 + Math.random() * 360), duration: 2.6 + Math.random() * 2, delay: Math.random() * 1.2, ease: 'none', onComplete: () => f.remove() });
    }
  }

  function monta() {
    const tl = G.timeline({ onComplete: () => { tocando = false; } });
    const pin = i => pinos[i].querySelector('i'), tag = i => pinos[i].querySelector('span');
    const chega = (i, t) => tl
      .fromTo(pin(i), { scale: 0 }, { scale: 1, duration: .45, ease: 'back.out(3)' }, t)
      .to(tag(i), { clipPath: 'inset(0% 0% 0% 0%)', duration: .35, ease: 'steps(7)' }, t + .1)
      .call(() => { statusP.innerHTML = i === pinos.length - 1 ? `Chegando no <b>${tag(i).textContent}</b>…` : `Passando pelo <b>${tag(i).textContent}</b>`; }, null, t);

    // 1 · embrulho: a lata cai, a tampa fecha, o cartão cola como adesivo
    tl.call(() => { if (boia) boia.kill(); statusP.innerHTML = `Embrulhando a lata de <b>${nomeP}</b>…`; })
      .to(btPlay, { autoAlpha: 0, scale: .85, duration: .25, ease: 'power2.in' }, 0)
      .to(pLata, { y: 0, rotate: 0, duration: .55, ease: 'power3.in' }, .1)
      .to(pacote, { scaleY: .92, scaleX: 1.05, duration: .1, yoyo: true, repeat: 1, ease: 'power1.out' }, .65)
      .fromTo(pFechado, { autoAlpha: 1, y: () => -innerHeight * .55, rotate: -6 }, { y: 0, rotate: 0, duration: .45, ease: 'power3.in', immediateRender: false }, .95)
      .set([...pAbertos, pLata], { autoAlpha: 0 }, 1.4)
      .to(pacote, { scaleY: .9, scaleX: 1.06, duration: .1, yoyo: true, repeat: 1, ease: 'power1.out' }, 1.4)
      .fromTo(cartaoP, { autoAlpha: 0, scale: 1.7, rotate: -24 }, { autoAlpha: 1, scale: 1, rotate: 6, duration: .32, ease: 'back.out(2.5)' }, 1.65)
      .to(pacote, { keyframes: { rotate: [0, -3, 3, -2, 0] }, duration: .5, ease: 'steps(5)' }, 1.95)
    // 2 · câmera abre o mapa
      .call(() => { statusP.innerHTML = 'Saiu pra entrega'; }, null, 2.5)
      .to(veuP, { autoAlpha: 0, duration: .7 }, 2.5)
      .to(mapa, { scale: 1, rotate: 0, duration: 1.3, ease: 'power3.inOut' }, 2.5)
    // 3 · o pacote voa até o Norte e vira o adesivo do mapa
      .to(pacote, {
        x: () => { const a = pinos[0].getBoundingClientRect(), b = pacote.getBoundingClientRect(); return a.left - (b.left + b.width / 2) + 4; },
        y: () => { const a = pinos[0].getBoundingClientRect(), b = pacote.getBoundingClientRect(); return a.top - (b.top + b.height / 2) - rider.offsetWidth * .3; },
        scale: () => rider.offsetWidth / pacote.offsetWidth, rotate: -10, duration: .6, ease: 'power3.in' }, 3.65)
      .set(pacote, { autoAlpha: 0 }, 4.25)
      .fromTo(rider, { autoAlpha: 1, scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(3)', immediateRender: false }, 4.25);
    chega(0, 4.25);
    // 4 · a rota é traçada à caneta e o pacote segue a linha
    const prog = { p: 0 }; let t = 4.75;
    for (let i = 1; i < pinos.length; i++) {
      tl.to(prog, { p: fr[i], duration: .85, ease: 'power2.inOut', onUpdate: () => poeRota(prog.p) }, t)
        .to(rider, { keyframes: { y: [0, -14, 0] }, duration: .85, ease: 'sine.inOut' }, t);
      chega(i, t + .8); t += 1.05;
    }
    tl.to(mapa, { scale: 1.03, duration: t - 4.25, ease: 'none' }, 4.25);
    // 5 · entregue: marca-texto, adesivo pulando e flocos de papel
    tl.call(() => { statusP.innerHTML = `Entregue. <b>Feliz Natal, ${nomeP}!</b>`; flocos(); }, null, t + .1)
      .to(rider, { keyframes: { scale: [1, 1.35, 1], rotate: [0, -8, 0] }, duration: .5, ease: 'power2.out' }, t + .1);
    finalP.forEach((s, k) => tl
      .fromTo(s, { autoAlpha: 0, y: 24, rotate: -3 }, { autoAlpha: 1, y: 0, rotate: k ? 1 : -1, duration: .3, ease: 'back.out(2)' }, t + .2 + k * .3)
      .fromTo(s, { '--m': 0 }, { '--m': 1, duration: .35, ease: 'power2.out' }, t + .3 + k * .3));
    tl.call(() => { secP.classList.add('acabou'); mostra(btDeNovo, true); mostra(btOutra, true); }, null, t + 1.1)
      .fromTo([btDeNovo, btOutra], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .4, stagger: .08, ease: 'back.out(2)' }, t + 1.1);
    return tl;
  }

  async function toca() {
    if (tocando) return;
    tocando = true;
    await preparaPresente();
    if (!anima) {
      secP.classList.add('acabou'); mostra(btPlay, false); mostra(btDeNovo, true); mostra(btOutra, true);
      statusP.innerHTML = `Entregue. <b>Feliz Natal, ${nomeP}!</b>`; tocando = false; return;
    }
    filmeP = monta();
  }
  btPlay.addEventListener('click', toca);
  btDeNovo.addEventListener('click', () => { repouso(); requestAnimationFrame(toca); });
  btOutra.addEventListener('click', () => setTimeout(repouso, 900));
  if (anima) addEventListener('resize', () => { if (!tocando && filmeP) poeRota(1); });
  if (!anima) secP.classList.add('sem-movimento');
  // o mapa é claro: a nav fica escura enquanto ele está na tela
  if (ST) ST.create({ trigger: secP, start: 'top 60px', end: 'bottom 60px', onToggle: s => nav.classList.toggle('nav-escura', s.isActive) });
  repouso();

  // "Enviar de presente" lá na lata: a lata voa, a página desce até o mapa e o filme começa sozinho
  $('#lata-enviar').addEventListener('click', async () => {
    await preparaPresente();
    const vai = () => {
      if (filmeP || tocando) repouso();
      scrollTo({ top: secP.offsetTop, behavior: 'smooth' });
      let tentativas = 0;
      const espera = () => Math.abs(secP.getBoundingClientRect().top) < 4 ? setTimeout(toca, 250) : (++tentativas < 40 && setTimeout(espera, 80));
      setTimeout(espera, 200);
    };
    if (anima) {
      G.timeline()
        .to('.lata', { y: -40, rotate: -8, duration: .25, ease: 'power2.out' })
        .to('.lata', { y: () => innerHeight, rotate: 18, scale: .6, opacity: 0, duration: .55, ease: 'power3.in' })
        .add(vai)
        .set('.lata', { y: 0, rotate: 0, scale: 1, opacity: 1 }, '+=1.2');
    } else vai();
  });

  // ---------- Cubos de gelo em todas as seções ----------
  if (anima) {
    $$('.gs').forEach(el => {
      const k = +el.dataset.k || .5, r = +el.dataset.r || 0, sec = el.closest('section');
      G.set(el, { rotate: r });
      if (ST) G.fromTo(el, { y: () => innerHeight * .28 * k }, { y: () => -innerHeight * .28 * k, rotate: r + (r < 0 ? -1 : 1) * 70 * k, ease: 'none',
        scrollTrigger: { trigger: el.closest('.historia') || sec, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      const mx = G.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' });
      sec.addEventListener('pointermove', e => mx((e.clientX / innerWidth - .5) * -70 * k));
    });
  }

  // ---------- 6 · Contagem final ----------
  const hoje = new Date(); let natal = new Date(hoje.getFullYear(), 11, 25);
  if (hoje > natal) natal = new Date(hoje.getFullYear() + 1, 11, 25);
  const dias = Math.max(1, Math.floor((natal - hoje) / 864e5)); // igual à contagem do hero
  const diasEl = $('#final-dias'); diasEl.textContent = dias;
  if (dias === 1) diasEl.parentNode.lastChild.textContent = ' dia';
  const secF = $('.final'), garrafaF = $('.final-garrafa');
  if (anima && ST) {
    const o = { n: 0 };
    G.set('.fc-g1 img, .fc-g2 img, .fc-g3 img', { opacity: 0 });
    ST.create({ trigger: secF, start: 'top 55%', once: true, onEnter: () => {
      G.timeline()
        .to(o, { n: dias, duration: 1.8, ease: 'power3.out', onUpdate: () => { diasEl.textContent = Math.round(o.n); } }, 0)
        .from('.final-num b', { scale: 1.35, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0)
        .from(garrafaF, { yPercent: 60, rotate: 14, duration: 1.4, ease: 'expo.out' }, .15)
        .fromTo('.fc-g1 img', { opacity: 0, x: -200, rotate: -60 }, { opacity: 1, x: 0, rotate: 0, duration: 1.2, ease: 'expo.out' }, .3)
        .fromTo('.fc-g2 img', { opacity: 0, x: 260, y: 120, rotate: 80 }, { opacity: 1, x: 0, y: 0, rotate: 0, duration: 1.2, ease: 'expo.out' }, .4)
        .fromTo('.fc-g3 img', { opacity: 0, x: -260, y: 200, rotate: -50 }, { opacity: 1, x: 0, y: 0, rotate: 0, duration: 1.3, ease: 'expo.out' }, .35)
        .from('.final-script', { opacity: 0, y: 30, duration: .7, ease: 'back.out(2)' }, .7)
        .from('.final-selo', { opacity: 0, scale: .4, rotate: -20, duration: .9, ease: 'elastic.out(1,.45)' }, .9)
        .from('.final-base > *', { opacity: 0, y: 30, duration: .6, stagger: .1, ease: 'power3.out' }, 1);
    } });
    // Profundidade: rolagem + mouse movem cada camada pela distância (data-p)
    const camadas = $$('.fc', secF).map(el => ({ el, p: +el.dataset.p, x: G.quickTo(el, 'x', { duration: .9, ease: 'power3.out' }), y: G.quickTo(el, 'y', { duration: .9, ease: 'power3.out' }) }));
    let mx = 0, my = 0, rolF = 0;
    const move = () => camadas.forEach(c => { c.x(mx * c.p); c.y(my * c.p + rolF * c.p * 4); });
    if (!pequeno) secF.addEventListener('pointermove', e => { const r = secF.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; move(); });
    ST.create({ trigger: secF, start: 'top bottom', end: 'bottom bottom', onUpdate: st => { rolF = 1 - st.progress; move(); } });
  }
  // Voltar ao topo: a garrafa decola e a página sobe junto
  let decolando = false;
  $('.topo-bt').addEventListener('click', e => {
    if (!anima) return;
    e.preventDefault(); if (decolando) return; decolando = true;
    G.timeline({ onComplete: () => { decolando = false; } })
      .to(garrafaF, { y: 18, scaleY: .94, duration: .25, ease: 'power2.out' })
      .to(garrafaF, { y: () => -innerHeight * 1.3, scaleY: 1.06, rotate: -4, duration: .8, ease: 'power3.in' })
      .add(() => { soltaF(); scrollTo({ top: 0, behavior: 'smooth' }); }, '-=.45')
      .set(garrafaF, { y: 0, scaleY: 1, rotate: 0 }, '+=1.4');
  });
  const tf = telaCanvas($('.neve-final-tras')), tf2 = telaCanvas($('.neve-final-frente'));
  const novo = (frente) => ({ x: Math.random(), y: Math.random(), r: frente ? 7 + Math.random() * 9 : 2 + Math.random() * 5, v: frente ? .9 + Math.random() : .3 + Math.random() * .7, o: Math.random() * 6, g: Math.random() * 6, gv: (Math.random() - .5) * .02 });
  const nf = Array.from({ length: pequeno ? 50 : 110 }, () => novo(false));
  const nf2 = Array.from({ length: pequeno ? 8 : 16 }, () => novo(true));
  let rajada = 0;
  function soltaF() { rajada = 1; }
  function pinta(t, alvo, lista, alfa) {
    const { c, w, h } = alvo; c.clearRect(0, 0, w, h);
    const fl = window.__floco, vel = 1 + rajada * 6;
    for (const p of lista) {
      p.y += p.v * .0012 * vel; p.x += Math.sin(t * .0008 + p.o) * .0004; p.g += p.gv;
      if (p.y > 1.04) { p.y = -.04; p.x = Math.random(); }
      const r = p.r * dpr; c.globalAlpha = alfa;
      if (fl && r > 3) { c.save(); c.translate(p.x * w, p.y * h); c.rotate(p.g); c.drawImage(fl, -r, -r, r * 2, r * 2); c.restore(); }
      else { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x * w, p.y * h, r / 2, 0, 6.283); c.fill(); }
    }
  }
  quandoVisivel(secF, t => { rajada *= .97; pinta(t, tf, nf, .75); pinta(t, tf2, nf2, .55); });
})();
