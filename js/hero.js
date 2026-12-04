// Primeira tela "Pôster vivo": descongelar a garrafa, profundidade com o mouse, neve 2D e contagem.
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const $ = s => document.querySelector(s);
  const dpr = Math.min(devicePixelRatio || 1, 2);

  // ---------- Contagem regressiva ----------
  const dois = n => String(n).padStart(2, '0');
  function natal() {
    const a = new Date(); let n = new Date(a.getFullYear(), 11, 25);
    if (a > n) n = new Date(a.getFullYear() + 1, 11, 25); return n;
  }
  function tick() {
    let s = Math.max(0, Math.floor((natal() - new Date()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
    $('#c-dias').textContent = dois(d); $('#c-horas').textContent = dois(h); $('#c-min').textContent = dois(m); $('#c-seg').textContent = dois(s);
  }
  tick(); setInterval(tick, 1000);

  // ---------- Descongelar (duas imagens alinhadas + máscara) ----------
  const caixa = $('.garrafa'), cv = $('.garrafa-gelo'), ctx = cv.getContext('2d', { willReadFrequently: true });
  const congelada = new Image(); congelada.src = 'img/garrafa-congelada.webp';
  let W = 0, H = 0, revelado = false, ultimo = null, contaPinceladas = 0, rajada = 0, gotaBase = 0;

  function pintaGelo(alpha = 1) {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = alpha;
    ctx.drawImage(congelada, 0, 0, W, H); ctx.globalAlpha = 1;
  }
  function contaGelo() {
    const d = ctx.getImageData(0, 0, W, H).data; let sobra = 0, tinha = 0;
    for (let i = 3; i < d.length; i += 4 * 97) { tinha++; if (d[i] > 40) sobra++; }
    return sobra / tinha;
  }
  function dimensiona() {
    const r = caixa.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    cv.width = W; cv.height = H;
    if (congelada.complete && congelada.naturalWidth && !revelado) { pintaGelo(); gotaBase = contaGelo(); }
  }
  congelada.onload = dimensiona;

  function pincel(x, y) {
    const raio = W * .17;
    const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, raio, 0, Math.PI * 2); ctx.fill();
  }
  function derrete(e) {
    if (revelado || !W) return;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    if (x < -W * .3 || x > W * 1.3 || y < 0 || y > H) { ultimo = null; return; }
    if (ultimo) {
      const dx = x - ultimo.x, dy = y - ultimo.y, passos = Math.min(40, Math.ceil(Math.hypot(dx, dy) / (W * .04)));
      for (let i = 1; i <= passos; i++) pincel(ultimo.x + dx * i / passos, ultimo.y + dy * i / passos);
    } else pincel(x, y);
    ultimo = { x, y };
    $('.garrafa-dica').style.opacity = 0;
    if (++contaPinceladas % 10 === 0 && gotaBase && contaGelo() / gotaBase < .4) celebra();
  }
  hero.addEventListener('pointermove', e => { if (!e.target.closest('#recongelar')) derrete(e); });
  hero.addEventListener('pointerleave', () => ultimo = null);

  if (matchMedia('(pointer: coarse)').matches) $('.garrafa-dica span').innerHTML = 'arraste o dedo<br>pra descongelar';
  const script = $('.titulo-script'), botao = $('#recongelar'), dica = $('.garrafa-dica');
  function trocaScript(txt) {
    if (!window.gsap || reduz) { script.textContent = txt; return; }
    gsap.to(script, { opacity: 0, y: -10, duration: .2, onComplete: () => { script.textContent = txt; gsap.to(script, { opacity: 1, y: 0, duration: .45, ease: 'back.out(2)' }); } });
  }
  function celebra() {
    revelado = true;
    trocaScript('gelada no');
    if (reduz || !window.gsap) { ctx.clearRect(0, 0, W, H); botao.style.cssText = 'opacity:1;visibility:visible'; return; }
    gsap.to(cv, { opacity: 0, duration: .9, ease: 'power2.out' });
    gsap.fromTo('.garrafa-brilho', { opacity: 0, scale: .6 }, { opacity: .9, scale: 1.25, duration: .7, ease: 'power3.out', yoyo: true, repeat: 1 });
    gsap.to('.gelo-meio', { rotation: '+=200', x: '+=40', y: '-=60', duration: 1.2, ease: 'power3.out' });
    gsap.to('.gelo-frente', { rotation: '-=120', y: '-=40', duration: 1.2, ease: 'power3.out' });
    gsap.to('.gelo-tras', { rotation: '+=160', duration: 1.4, ease: 'power3.out' });
    gsap.fromTo('.titulo-gigante span', { y: 0 }, { y: -22, duration: .3, stagger: .05, yoyo: true, repeat: 1, ease: 'power2.out' });
    rajada = 1;
    gsap.to(botao, { autoAlpha: 1, duration: .5, delay: 1.2 });
  }
  botao.addEventListener('click', () => {
    revelado = false; contaPinceladas = 0; ultimo = null;
    trocaScript('descongele o');
    if (!window.gsap || reduz) { cv.style.opacity = 1; ctx.clearRect(0, 0, W, H); pintaGelo(); botao.style.cssText = ''; dica.style.opacity = 1; return; }
    gsap.set(cv, { opacity: 1 });
    const o = { a: 0 };
    gsap.to(o, { a: 1, duration: .8, ease: 'power2.inOut', onUpdate: () => { ctx.clearRect(0, 0, W, H); pintaGelo(o.a); } });
    gsap.to(botao, { autoAlpha: 0, duration: .25 });
    gsap.to(dica, { opacity: 1, duration: .4, delay: .6 });
  });

  // ---------- Profundidade com o mouse ----------
  const camadas = [...document.querySelectorAll('[data-prof]')].map(el => ({ el, k: +el.dataset.prof, garrafa: el.classList.contains('garrafa') }));
  const letras = [...document.querySelectorAll('.titulo-gigante span')];
  let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

  // ---------- Neve: mini flocos (sprite desenhado uma vez) ----------
  function spriteFloco(tam) {
    const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d');
    g.translate(tam / 2, tam / 2); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = tam * .07;
    g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = tam * .08;
    const r = tam * .42;
    for (let k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r);
      g.moveTo(0, -r * .5); g.lineTo(-r * .22, -r * .72); g.moveTo(0, -r * .5); g.lineTo(r * .22, -r * .72);
      g.moveTo(0, -r * .25); g.lineTo(-r * .14, -r * .38); g.moveTo(0, -r * .25); g.lineTo(r * .14, -r * .38);
      g.stroke(); g.restore();
    }
    return c;
  }
  const FLOCO = spriteFloco(64);
  window.__floco = FLOCO;
  function campoNeve(canvas, n, tam, vel, pontos) {
    const c = canvas.getContext('2d'); let w = 1, h = 1; const f = [];
    const ajusta = () => { w = canvas.width = canvas.clientWidth * dpr; h = canvas.height = canvas.clientHeight * dpr; };
    ajusta(); addEventListener('resize', ajusta);
    for (let i = 0; i < n; i++) f.push({ x: Math.random(), y: Math.random(), r: (tam[0] + Math.random() * (tam[1] - tam[0])) * dpr, v: vel * (.5 + Math.random()), o: Math.random() * 6, g: Math.random() * 6, gv: (Math.random() - .5) * .02, ponto: Math.random() < pontos });
    return (t, extra) => {
      c.clearRect(0, 0, w, h); c.fillStyle = '#fff';
      for (const p of f) {
        p.y += p.v * (1 + extra * 4) * .0016; p.x += Math.sin(t * .0008 + p.o) * .0004 + cx * .0008; p.g += p.gv;
        if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); }
        c.globalAlpha = .65 + Math.sin(p.o + t * .002) * .25;
        const x = p.x * w, y = p.y * h;
        if (p.ponto) { c.beginPath(); c.arc(x, y, p.r * .35, 0, 6.283); c.fill(); }
        else { c.save(); c.translate(x, y); c.rotate(p.g); c.drawImage(FLOCO, -p.r, -p.r, p.r * 2, p.r * 2); c.restore(); }
      }
    };
  }
  const pequeno = innerWidth < 900;
  const neveTras = campoNeve($('.neve-tras'), pequeno ? 60 : 140, [2.5, 5], .6, .45);
  const neveFrente = campoNeve($('.neve-frente'), pequeno ? 14 : 26, [6, 11], 1.4, 0);

  const gelos = { 'gelo-tras': [-.42, -.22, 170, .2], 'gelo-meio': [.08, -.55, -230, .6], 'gelo-frente': [.32, -.62, 130, .45] };
  const fades = [...document.querySelectorAll('.titulo-script, .hero-base, .lateral, .garrafa-dica')];
  let rol = 0;
  function loop(t) {
    cx += (mx - cx) * .07; cy += (my - cy) * .07;
    const alvo = Math.min(1, Math.max(0, scrollY / innerHeight)); rol += (alvo - rol) * .12;
    const W = innerWidth, H = innerHeight;
    for (const { el, k, garrafa } of camadas) {
      const px = -cx * 40 * k, py = -cy * 24 * k;
      if (garrafa) {
        el.style.translate = `calc(-50% + ${px}px) ${py + rol * H * .22}px`;
        el.style.rotate = `${cx * 2.5 + rol * 6}deg`; el.style.scale = 1 - rol * .12;
      } else {
        const g = gelos[[...el.classList].find(c => gelos[c])] || [0, 0, 0, 0];
        el.style.translate = `${px + rol * W * g[0]}px ${py + rol * H * g[1]}px`;
        el.style.rotate = `${rol * g[2]}deg`; el.style.scale = 1 + rol * g[3];
      }
    }
    letras.forEach((l, i) => { l.style.translate = `${cx * 10 * (i - 2) + rol * W * .07 * (i - 2)}px ${cy * -10 + rol * H * .12}px`; });
    const op = Math.max(0, 1 - rol * 2.2);
    fades.forEach(el => { el.style.setProperty('--rol-op', op); });
    rajada *= .97;
    neveTras(t, rajada); neveFrente(t, rajada);
    requestAnimationFrame(loop);
  }
  if (!reduz) requestAnimationFrame(loop); else { neveTras(0, 0); neveFrente(0, 0); }

  addEventListener('resize', dimensiona);
  if (congelada.complete) dimensiona();

  // ---------- Entrada (roda depois do loading) ----------
  function entrada() {
    if (!window.gsap || reduz) return;
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.titulo-gigante span', { yPercent: 110, opacity: 0, duration: 1.1, stagger: .07, clearProps: 'transform,opacity' })
      .from('.garrafa-in', { y: '40svh', opacity: 0, duration: 1.3, ease: 'expo.out', clearProps: 'transform,opacity' }, .25)
      .from('.titulo-script', { opacity: 0, scale: .7, duration: .8, ease: 'back.out(2)', clearProps: 'opacity,scale' }, .7)
      .from(['.gelo-tras', '.gelo-meio', '.gelo-frente'], { opacity: 0, scale: .4, rotation: () => gsap.utils.random(-90, 90), duration: 1, stagger: .1, ease: 'back.out(1.6)' }, .8)
      .from(['.nav', '.lateral', '.hero-base > *'], { opacity: 0, y: 16, duration: .8, stagger: .06, clearProps: 'transform,opacity' }, 1)
      .from('.garrafa-dica', { opacity: 0, x: 20, duration: .6, clearProps: 'transform' }, 1.5);
  }

  // ---------- Loading ----------
  const loader = $('.loader');
  if (loader) {
    const lc = $('.loader-neve'), lctx = lc.getContext('2d');
    const lw = () => { lc.width = innerWidth * dpr; lc.height = innerHeight * dpr; }; lw();
    const lf = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: (3 + Math.random() * 8) * dpr, v: .4 + Math.random(), g: Math.random() * 6 }));
    let vivo = true;
    (function neveLoader() {
      if (!vivo) return;
      lctx.clearRect(0, 0, lc.width, lc.height);
      for (const f of lf) { f.y += f.v * .0025; f.g += .01; if (f.y > 1.05) f.y = -.05;
        lctx.globalAlpha = .75; lctx.save(); lctx.translate(f.x * lc.width, f.y * lc.height); lctx.rotate(f.g); lctx.drawImage(FLOCO, -f.r, -f.r, f.r * 2, f.r * 2); lctx.restore(); }
      requestAnimationFrame(neveLoader);
    })();
    const fontes = document.fonts ? document.fonts.ready : Promise.resolve();
    const urls = ['img/garrafa-limpa.webp', 'img/garrafa-congelada.webp', 'img/gelo-1.webp', 'img/gelo-2.webp', 'img/gelo-3.webp', 'img/lata-original.webp', 'img/lata-sem-acucar.webp'];
    let feitos = 0; const total = urls.length + 1;
    const prog = { v: 0 }, num = $('.loader-num b'), barra = $('.loader-barra i');
    const mostra = () => { num.textContent = Math.round(prog.v); barra.style.transform = `scaleX(${prog.v / 100})`; };
    const sobe = () => { const alvo = ++feitos / total * 100; if (window.gsap) gsap.to(prog, { v: alvo, duration: .5, ease: 'power2.out', onUpdate: mostra }); else { prog.v = alvo; mostra(); } };
    const cargas = urls.map(u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { sobe(); r(); }; i.src = u; }));
    cargas.push(fontes.then(sobe));
    const minimo = new Promise(r => setTimeout(r, reduz ? 0 : 1800));
    Promise.all([...cargas, minimo]).then(() => {
      const fim = () => { vivo = false; loader.remove(); document.body.classList.remove('carregando'); };
      if (!window.gsap || reduz) { fim(); entrada(); return; }
      gsap.timeline()
        .to(prog, { v: 100, duration: .3, onUpdate: mostra })
        .to(['.loader-num', '.loader-barra', '.loader-script'], { opacity: 0, y: -10, duration: .3, stagger: .05 })
        .to('.loader-logo', { scale: 1.15, opacity: 0, duration: .5, ease: 'power2.in' }, '<')
        .to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut' }, '-=.15')
        .add(() => { document.body.classList.remove('carregando'); entrada(); }, '-=.55')
        .add(fim);
    });
    setTimeout(() => { if (document.body.contains(loader)) { vivo = false; loader.remove(); document.body.classList.remove('carregando'); entrada(); } }, 9000);
  } else entrada();
})();
