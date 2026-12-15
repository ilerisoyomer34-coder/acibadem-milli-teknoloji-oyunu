// Kutlama efektleri: ekranda patlayan ve yağan konfetiler, kazananın tacı. Tahta ve tablet ekranı birlikte kullanır.
// Bağımlılık yok. Konfeti, sayfanın en üstündeki tam ekran bir tuvalde çizilir; oyun ekranı yeniden çizilse de kesilmez.
// Kullanım: KUTLAMA.kenarlar()  · KUTLAMA.nokta(x, y)  · KUTLAMA.yagdir(saniye)  · KUTLAMA.durdur()
(function (kok) {
  const RENK = ['#E30A17', '#FFFFFF', '#F5C542', '#FFD84D', '#0E8F96', '#4253C4', '#FF7A1A', '#4CC38A'];
  const SINIR = 700;                     // aynı anda en fazla parça (zayıf akıllı tahtalarda kasmasın)
  let tuval = null, cx = null, olcek = 1, parca = [], raf = 0, son = 0, yagmurBitis = 0;
  const hareketAz = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function hazirla() {
    if (tuval) return;
    tuval = document.createElement('canvas');
    tuval.setAttribute('aria-hidden', 'true');
    tuval.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:50';
    document.body.appendChild(tuval);
    cx = tuval.getContext('2d');
    boyut(); addEventListener('resize', boyut);
  }
  // Tuval en fazla ~1920 piksel genişlikte tutulur; 4K tahtada da akıcı çalışsın.
  function boyut() {
    olcek = Math.min(window.devicePixelRatio || 1, 2, 1920 / Math.max(innerWidth, 1));
    tuval.width = Math.round(innerWidth * olcek); tuval.height = Math.round(innerHeight * olcek);
  }
  const k = () => Math.max(0.6, Math.min(innerWidth, innerHeight) / 900);   // ekran boyuna göre hız katsayısı

  function ekle(x, y, aci, yay, adet, hiz) {
    for (let i = 0; i < adet && parca.length < SINIR; i++) {
      const a = aci + (Math.random() - 0.5) * yay, v = hiz * k() * (0.45 + Math.random() * 0.75);
      parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: 8 + Math.random() * 8, h: 5 + Math.random() * 6, renk: RENK[(Math.random() * RENK.length) | 0],
        yuvarlak: Math.random() < 0.22, don: Math.random() * 6.28, dhiz: 4 + Math.random() * 8,
        sal: Math.random() * 6.28, shiz: 2 + Math.random() * 3, hava: 2.6 + Math.random() * 1.6 });
    }
    if (!raf) { son = 0; raf = requestAnimationFrame(dongu); }
  }

  function dongu(t) {
    const dt = Math.min(0.05, son ? (t - son) / 1000 : 0.016); son = t;
    const W = innerWidth, H = innerHeight, g = 520 * k();
    // yağmur: üstten yavaşça düşen konfetiler
    if (t < yagmurBitis) {
      const n = Math.random() < dt * 90 ? 2 : 0;
      for (let i = 0; i < n && parca.length < SINIR; i++) ekle(Math.random() * W, -20, Math.PI / 2, 0.6, 1, 120);
    }
    cx.setTransform(olcek, 0, 0, olcek, 0, 0);
    cx.clearRect(0, 0, W, H);
    for (let i = parca.length - 1; i >= 0; i--) {
      const p = parca[i];
      p.vx -= p.vx * p.hava * dt;                      // hava direnci: hızlı başlar, süzülerek düşer
      p.vy += (g - p.vy * p.hava) * dt;
      p.sal += p.shiz * dt; p.don += p.dhiz * dt;
      p.x += (p.vx + Math.sin(p.sal) * 40 * k()) * dt; p.y += p.vy * dt;
      if (p.y > H + 40 || p.x < -100 || p.x > W + 100) { parca.splice(i, 1); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.don); cx.scale(1, Math.cos(p.sal * 2.2));   // dönerek parlayan kâğıt
      cx.fillStyle = p.renk;
      if (p.yuvarlak) { cx.beginPath(); cx.arc(0, 0, p.h * 0.7, 0, 6.2832); cx.fill(); }
      else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    }
    if (parca.length || t < yagmurBitis) raf = requestAnimationFrame(dongu);
    else { raf = 0; cx.clearRect(0, 0, W, H); }
  }

  const api = {
    // Sol alt ve sağ alt köşeden ekranın ortasına doğru iki konfeti topu
    kenarlar(adet = 140) {
      if (hareketAz()) return; hazirla();
      const H = innerHeight, W = innerWidth;
      ekle(0, H, -Math.PI / 3.2, 0.7, adet, 1900);
      ekle(W, H, -Math.PI + Math.PI / 3.2, 0.7, adet, 1900);
    },
    // Bir noktadan her yöne patlama (ör. kazananın resmi)
    nokta(x, y, adet = 120) {
      if (hareketAz()) return; hazirla();
      ekle(x, y, -Math.PI / 2, Math.PI * 2, adet, 1100);
    },
    // Belirli bir süre boyunca üstten konfeti yağdır
    yagdir(saniye = 6) {
      if (hareketAz()) return; hazirla();
      yagmurBitis = performance.now() + saniye * 1000;
      if (!raf) { son = 0; raf = requestAnimationFrame(dongu); }
    },
    durdur() {
      parca = []; yagmurBitis = 0;
      if (raf) cancelAnimationFrame(raf); raf = 0;
      if (cx) cx.clearRect(0, 0, tuval.width, tuval.height);
    },
    // Kazananın tacı (resmin üstüne konur)
    TAC: '<svg class="tac" viewBox="0 0 64 46" aria-hidden="true"><defs><linearGradient id="tacAltin" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFE98A"/><stop offset="1" stop-color="#E0A100"/></linearGradient></defs>' +
      '<path d="M10 40 4 14l14 12L32 4l14 22 14-12-6 26z" fill="url(#tacAltin)" stroke="#8A5E00" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<rect x="9" y="36" width="46" height="8" rx="3" fill="#F2B90F" stroke="#8A5E00" stroke-width="2.2"/>' +
      '<circle cx="32" cy="4" r="3.6" fill="#E30A17"/><circle cx="4" cy="14" r="3.2" fill="#E30A17"/><circle cx="60" cy="14" r="3.2" fill="#E30A17"/>' +
      '<circle cx="32" cy="27" r="4.2" fill="#E30A17" stroke="#FFF" stroke-width="1.6"/><circle cx="18" cy="40" r="2" fill="#FFF"/><circle cx="46" cy="40" r="2" fill="#FFF"/></svg>'
  };
  kok.KUTLAMA = api;
})(this);
