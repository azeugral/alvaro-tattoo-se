(function () {
  var d = document, WA = '5579998874053';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: cada peça abre em close e afasta até inteira (1,3 s), ciclo de 5 s ---------- */
  var hero = d.getElementById('inicio');
  var H = [
    { k: '313', f: [.45, .55], z: 2.8, alt: 'Caranguejo oldschool colorido tatuado no braço',
      a: ['Caranguejo da terrinha', 'Feita em 2023'], b: ['Oldschool colorido', 'Arte exclusiva de Sergipe'] },
    { k: '307', f: [.6, .45], z: 3.0, alt: 'Águia e serpente em oldschool colorido',
      a: ['Águia e serpente', 'Feita em 2023'], b: ['Oldschool colorido', 'Desenho exclusivo'] },
    { k: '131_1', f: [.55, .33], z: 3.0, alt: 'Farol na tempestade em oldschool colorido',
      a: ['Farol na tempestade', 'Feita em 2024'], b: ['Oldschool colorido', 'Traço grosso, cor chapada'] },
    { k: '157_2', f: [.5, .58], z: 3.0, alt: 'Dama com rosas em oldschool preto',
      a: ['Dama com rosas', 'Feita em 2024'], b: ['Oldschool preto', 'Traço grosso e sombra'] },
    { k: '261_9', f: [.6, .3], z: 2.8, alt: 'Vaso de flores em oldschool colorido',
      a: ['Vaso de flores', 'Feita em 2023'], b: ['Oldschool colorido', 'Desenho exclusivo'] },
    { k: '062_2', f: [.45, .5], z: 2.8, alt: 'Caranguejo de São João com chapéu de cangaceiro e garrafa',
      a: ['Caranguejo de São João', 'Feita em 2025'], b: ['Oldschool preto', 'Da página de São João'] },
    { k: '268_2', f: [.45, .52], z: 2.6, alt: 'Pantera tradicional rugindo',
      a: ['Pantera', 'Feita em 2023'], b: ['Oldschool preto', 'Clássico do tradicional'] },
    { k: '060_2', f: [.55, .42], z: 3.0, alt: 'Carta The Lovers com sol e lua',
      a: ['The Lovers', 'Feita em 2025'], b: ['Oldschool preto', 'Carta do tarô'] }
  ];
  var CICLO = 5000, ZOOM = 1300, EASE = 'cubic-bezier(.2,.75,.1,1)';
  var jan = d.getElementById('qJanela'), fA = d.getElementById('fichaA'), fB = d.getElementById('fichaB');
  H.forEach(function (o) { var im = new Image(); im.src = 'img/h/' + o.k + '.webp'; o.src = im.src; });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  function abrir(i, primeira) {
    var o = H[i], im = jan.querySelector('img:last-child');
    if (!primeira) {
      im = d.createElement('img'); im.src = o.src; im.alt = o.alt; im.width = 1200; im.height = 1500;
      jan.appendChild(im);
      var velhas = [].slice.call(jan.querySelectorAll('img')).slice(0, -1);
      setTimeout(function () { velhas.forEach(function (v) { v.remove(); }); }, 450);
      ficha(fA, o.a); ficha(fB, o.b);
    }
    im.style.transformOrigin = (o.f[0] * 100) + '% ' + (o.f[1] * 100) + '%';
    im.animate([{ transform: 'scale(' + o.z + ')', opacity: 0 }, { opacity: 1, offset: .16 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: ZOOM, easing: EASE, fill: 'both' });
    im.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }], { duration: CICLO - ZOOM, delay: ZOOM, easing: 'linear', fill: 'forwards' });
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    abrir(0, true);
    setInterval(function () { if (!vis || d.hidden) return; atual = (atual + 1) % H.length; abrir(atual); }, CICLO);
  }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar (atraso pela distância do centro) ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2;
    es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis),.pg:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Álvaro" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  d.querySelector('.filtros').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); });
    filtro = b.dataset.f; limite = passoN; aplicar();
  });
  aplicar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* ---------- páginas de flash ---------- */
  var FLASH = [
    ['085_1', 'São João: sanfona, caranguejo e fogueira'], ['204_1', 'Tattoos do folclore'], ['085_3', 'Homem do bacamarte'], ['330_1', 'Damas tradicionais'],
    ['165_1', 'Onça, dama e coração'], ['085_2', 'Nordeste: cacto, saveiro e dama'], ['330_3', 'Andorinhas'], ['233_3', 'Doberman, escorpião e rosa'],
    ['165_6', 'Oni, sol e olho'], ['042_2', 'Rosa e borboletas'], ['165_7', 'Buldogue e skate'], ['233_4', 'Coração, buldogue e adaga']
  ];
  var pags = d.getElementById('paginas');
  FLASH.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'pg'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar página de flash: ' + p[1]);
    f.innerHTML = '<div class="fr"><img src="img/f/' + p[0] + '.webp" alt="Página de flash: ' + p[1] + '" width="720" height="900"></div>';
    pags.appendChild(f);
  });
  observar();

  /* ---------- lightbox (portfólio e flash) ---------- */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), lbQuero = d.getElementById('lbQuero');
  var at = 0, lista = [], modo = 'p';
  function abrirLb(m, i) {
    modo = m;
    lista = m === 'p' ? visiveis().map(function (el) { return +el.dataset.i; }) : FLASH.map(function (_, k) { return k; });
    at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden';
  }
  function mostrar() {
    if (modo === 'p') { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Álvaro'; lbCap.textContent = p.t; lbQuero.textContent = 'Quero uma assim'; }
    else { var q = FLASH[lista[at]]; lbImg.src = 'img/fg/' + q[0] + '.webp'; lbImg.alt = 'Página de flash: ' + q[1]; lbCap.textContent = q[1]; lbQuero.textContent = 'Quero um desta página'; }
  }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  function ligar(el, m, sel) {
    el.addEventListener('click', function (e) { var f = e.target.closest(sel); if (f) abrirLb(m, +f.dataset.i); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest(sel); if (f) { e.preventDefault(); abrirLb(m, +f.dataset.i); } } });
  }
  ligar(grade, 'p', '.item'); ligar(pags, 'f', '.pg');
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim" / "Quero um desta página": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  var MAPA = { old: 'Oldschool preto', cor: 'Oldschool colorido', proj: 'Fechamento', real: 'Preto e cinza', deli: 'Delicada' };
  lbQuero.addEventListener('click', function () {
    var est;
    if (modo === 'p') { var p = OBRAS[lista[at]]; ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. '; est = MAPA[p.f]; }
    else { var q = FLASH[lista[at]]; ideia.value = 'Quero um flash da página "' + q[1] + '". A peça que escolhi: '; est = 'Flash da página'; }
    var r = form.querySelector('input[name=estilo][value="' + est + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Álvaro! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cidade:* ' + f.get('cidade'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
