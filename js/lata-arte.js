/* Monta a lata personalizada num canvas: lata pronta (com a arte da estampa), logo e o nome
   "impresso" no metal: curvado como o cilindro, sombreado nas bordas e com as gotas por cima. */
(function () {
  const cache = {};
  const carrega = src => cache[src] || (cache[src] = new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; }));

  // Tipos de letra testados para o nome (o escolhido fica em LATA_FONTE)
  const FONTES = {
    sans: { css: '900 {px}px Montserrat, Arial Black, sans-serif', caixa: true, tam: .085, larg: .7, track: -.02 },
    script: { css: '400 {px}px Yellowtail, cursive', caixa: false, tam: .11, larg: .74, track: 0 },
    cond: { css: '700 {px}px Oswald, Impact, sans-serif', caixa: true, tam: .1, larg: .7, track: .01 }
  };

  async function montaLata({ base, logo, nome, fonte = 'script', largura = 0 }) {
    const f = FONTES[fonte] || FONTES.sans;
    const [b, l] = await Promise.all([carrega(base), carrega(logo)]);
    if (document.fonts) { try { await document.fonts.load(f.css.replace('{px}', '80'), nome); } catch (e) {} await document.fonts.ready; }
    const W = b.naturalWidth, H = b.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.drawImage(b, 0, 0, W, H);

    // logo branca no alto, do mesmo jeito em todas as latas
    const lw = W * .6, lh = lw * l.naturalHeight / l.naturalWidth;
    c.globalAlpha = .97; c.drawImage(l, (W - lw) / 2, H * .1, lw, lh); c.globalAlpha = 1;

    // nome: texto plano num canvas, depois "enrolado" no cilindro
    const txt = f.caixa ? nome.toUpperCase() : nome;
    let fs = H * f.tam;
    const T = document.createElement('canvas'), t = T.getContext('2d');
    const fonteCss = px => f.css.replace('{px}', Math.round(px));
    t.font = fonteCss(fs); if ('letterSpacing' in t) t.letterSpacing = (f.track * fs) + 'px';
    let mw = t.measureText(txt).width;
    const maxW = W * f.larg;
    if (mw > maxW) { fs *= maxW / mw; t.font = fonteCss(fs); if ('letterSpacing' in t) t.letterSpacing = (f.track * fs) + 'px'; mw = t.measureText(txt).width; }
    T.width = W; T.height = Math.ceil(fs * 1.6);
    t.font = fonteCss(fs); if ('letterSpacing' in t) t.letterSpacing = (f.track * fs) + 'px';
    t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#fff';
    t.fillText(txt, W / 2, T.height / 2);

    // enrola: cada coluna de destino puxa a coluna da superfície do cilindro
    const Wrp = document.createElement('canvas'); Wrp.width = W; Wrp.height = T.height;
    const w = Wrp.getContext('2d'), meio = W / 2, raio = W * .5;
    for (let x = 0; x < W; x++) {
      const u = Math.max(-.999, Math.min(.999, (x - meio) / raio));
      const sx = meio + raio * Math.asin(u) / (Math.PI / 2) * .9;
      if (sx < 0 || sx >= W) continue;
      w.drawImage(T, sx, 0, 1, T.height, x, 0, 1.2, T.height);
    }
    // sombreado do metal: escurece nas bordas, brilho no meio-esquerdo como a lata
    w.globalCompositeOperation = 'source-atop';
    const g = w.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(70,0,8,.7)'); g.addColorStop(.14, 'rgba(70,0,8,.12)'); g.addColorStop(.38, 'rgba(255,255,255,0)');
    g.addColorStop(.72, 'rgba(70,0,8,.04)'); g.addColorStop(.9, 'rgba(70,0,8,.35)'); g.addColorStop(1, 'rgba(70,0,8,.75)');
    w.fillStyle = g; w.fillRect(0, 0, W, Wrp.height);

    const cy = H * .335 - Wrp.height / 2;
    c.drawImage(Wrp, 0, cy);
    // gotas e reflexos da lata passando por cima da tinta
    const M = document.createElement('canvas'); M.width = W; M.height = Wrp.height;
    const m = M.getContext('2d');
    m.drawImage(b, 0, cy, W, Wrp.height, 0, 0, W, Wrp.height);
    m.globalCompositeOperation = 'destination-in'; m.drawImage(Wrp, 0, 0);
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = .3; c.drawImage(M, 0, cy);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = .07; c.drawImage(M, 0, cy);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

    if (largura && largura < W) {
      const R = document.createElement('canvas'); R.width = largura; R.height = Math.round(H * largura / W);
      R.getContext('2d').drawImage(cv, 0, 0, R.width, R.height); return R;
    }
    return cv;
  }
  window.montaLata = montaLata;
  window.LATA_FONTES = FONTES;
})();
