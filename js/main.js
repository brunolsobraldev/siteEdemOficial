/* ═══════════════════════════════════════════════════════
   ÉDEM EVENTOS — main.js
   Responsável por:
   - Cursor personalizado
   - Page transitions entre páginas
   - Preloader (somente index.html)
   - Banner de topo / Popup de boas-vindas
   - Text splitting no hero
   - Contador regressivo automático (180 dias)
   - Efeitos do hero (sparkles, velas, flores)
   - Parallax na seção de citação
   - Scroll reveal (IntersectionObserver)
   - Timeline animada
   - Números animados (count-up)
   - Portfólio: filtro de categorias + lightbox
   - Quiz de evento ideal
   - Som ambiente
   ═══════════════════════════════════════════════════════ */

/* ════════════════════════════════
   CURSOR PERSONALIZADO
   ════════════════════════════════ */
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

if (dot && ring) {
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  // O anel segue o cursor com atraso (lag suave)
  (function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  // Aumenta o cursor ao passar por elementos interativos
  document.querySelectorAll('a, button, [onclick]').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

/* ════════════════════════════════
   PAGE TRANSITION
   ════════════════════════════════ */

/**
 * Dispara a animação de transição de página e executa um callback.
 * @param {Function} [cb] - Código executado durante a transição
 */
function triggerTransition(cb) {
  const pt = document.getElementById('page-transition');
  if (!pt) { cb && cb(); return; }
  pt.classList.add('entering');
  setTimeout(() => {
    cb && cb();
    setTimeout(() => {
      pt.classList.remove('entering');
      pt.classList.add('leaving');
      setTimeout(() => pt.classList.remove('leaving'), 500);
    }, 400);
  }, 600);
}

// Intercepta links âncora para usar a transição suave
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    triggerTransition(() => {
      target.scrollIntoView({ behavior: 'instant' });
    });
  });
});

/* ════════════════════════════════
   PRELOADER (apenas index.html)
   ════════════════════════════════ */
const preloader = document.getElementById('preloader');
if (preloader) {
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hide');
      // Inicia o text splitting após sumir o preloader
      setTimeout(initTextSplitting, 400);
      // Popup de boas-vindas (apenas uma vez por sessão)
      setTimeout(() => {
        if (!sessionStorage.getItem('popup_visto')) {
          document.getElementById('popup')?.classList.add('open');
        }
      }, 2400);
    }, 2200);
  });
}

/* ════════════════════════════════
   POPUP DE BOAS-VINDAS
   ════════════════════════════════ */

/** Fecha o popup com animação suave. */
function fecharPopup() {
  const popup = document.getElementById('popup');
  const box   = popup?.querySelector('.popup-box');
  if (!popup) return;

  // Anima saída antes de remover .open
  if (box) {
    box.style.transition = 'opacity .3s ease, transform .3s ease';
    box.style.opacity    = '0';
    box.style.transform  = 'scale(.92) translateY(16px)';
  }
  popup.style.opacity = '0';

  setTimeout(() => {
    popup.classList.remove('open');
    // Resetar estilos inline para próxima abertura
    if (box) {
      box.style.transition = '';
      box.style.opacity    = '';
      box.style.transform  = '';
    }
    popup.style.opacity = '';
  }, 320);

  sessionStorage.setItem('popup_visto', '1');
}

// Fecha ao clicar no backdrop
document.getElementById('popup')?.addEventListener('click', e => {
  if (e.target === document.getElementById('popup')) fecharPopup();
});

/* ════════════════════════════════
   BANNER DE TOPO
   ════════════════════════════════ */

/** Fecha o banner promocional do topo e ajusta posição do nav. */
function fecharBanner() {
  const banner = document.getElementById('banner-topo');
  const nav    = document.getElementById('navbar');
  if (banner) banner.style.display = 'none';
  if (nav)    nav.style.top = '0';
}

/* ════════════════════════════════
   TEXT SPLITTING — Hero
   (divide o título em chars animados)
   ════════════════════════════════ */

/**
 * Divide o texto do hero em spans por caractere e aplica
 * delay individual para a animação de entrada.
 */
function initTextSplitting() {
  const frase = document.querySelector('.hero-frase');
  if (!frase) return;

  const texto  = frase.textContent;
  const linhas = texto.split('\n').filter(l => l.trim());
  frase.innerHTML = '';
  let delay = 0.6; // Começa após o preloader

  linhas.forEach((linha, li) => {
    if (li > 0) frase.appendChild(document.createElement('br'));
    linha.trim().split(' ').forEach((palavra, wi) => {
      if (wi > 0) {
        const sp = document.createElement('span');
        sp.innerHTML = ' ';
        sp.style.cssText = 'display:inline-block;width:.22em';
        frase.appendChild(sp);
      }
      const wordEl = document.createElement('span');
      wordEl.className = 'split-word';
      palavra.split('').forEach(char => {
        const charEl = document.createElement('span');
        charEl.className = 'split-char';
        charEl.textContent = char;
        charEl.style.setProperty('--cd', delay.toFixed(2) + 's');
        delay += 0.035;
        wordEl.appendChild(charEl);
      });
      frase.appendChild(wordEl);
    });
  });
}

/* ════════════════════════════════
   CONTADOR REGRESSIVO (180 dias)
   ════════════════════════════════ */
const DATA_ALVO = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 180);
  d.setHours(20, 0, 0, 0);
  return d;
})();

function tick() {
  let diff = Math.max(0, DATA_ALVO - new Date());
  const d = Math.floor(diff / 86400000); diff %= 86400000;
  const h = Math.floor(diff / 3600000);  diff %= 3600000;
  const m = Math.floor(diff / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const f = n => String(n).padStart(2, '0');

  const cd = document.getElementById('cd');
  const ch = document.getElementById('ch');
  const cm = document.getElementById('cm');
  const cs = document.getElementById('cs');
  if (cd) cd.textContent = f(d);
  if (ch) ch.textContent = f(h);
  if (cm) cm.textContent = f(m);
  if (cs) cs.textContent = f(s);
}
if (document.getElementById('cd')) {
  tick();
  setInterval(tick, 1000);
}

/* ════════════════════════════════
   EFEITOS DO HERO
   (sparkles, flores, velas)
   ════════════════════════════════ */

// Sparkles (partículas brilhantes)
const spC = document.getElementById('sparkles');
if (spC) {
  for (let i = 0; i < 55; i++) {
    const el = document.createElement('div');
    const sz = Math.random() * 3.5 + .8;
    el.className = 'sparkle';
    el.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;top:${Math.random()*85}%;--d:${(Math.random()*4+2).toFixed(1)}s;--delay:-${(Math.random()*4).toFixed(1)}s;--op:${(Math.random()*.6+.2).toFixed(2)}`;
    spC.appendChild(el);
  }
}

// Flores (círculos decorativos)
const flC = document.getElementById('flores');
if (flC) {
  [[5,15,80],[10,8,55],[18,22,65],[82,18,60],[88,10,70],[92,25,50]].forEach(([l,t,s]) => {
    const el = document.createElement('div');
    el.className = 'flor-c';
    el.style.cssText = `left:${l}%;top:${t}%;width:${s}px;height:${s}px`;
    flC.appendChild(el);
  });
}

// Velas (efeito de chama)
const vcC = document.getElementById('velas');
if (vcC) {
  [[6,100],[12,75],[18,120],[80,90],[86,70],[92,115],[3,55],[97,80]].forEach(([left, h]) => {
    const el = document.createElement('div');
    el.className = 'vela';
    el.style.left = left + '%';
    el.innerHTML = `<div class="vela-chama"></div><div class="vela-corpo" style="height:${h}px"></div>`;
    vcC.appendChild(el);
  });
}

/* ════════════════════════════════
   PARALLAX — Seção de Citação
   ════════════════════════════════ */
const parallaxBg = document.querySelector('.parallax-bg');

function updateParallax() {
  if (!parallaxBg) return;
  const section = document.getElementById('parallax-quote');
  if (!section) return;
  const rect     = section.getBoundingClientRect();
  const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
  const offset   = (progress - 0.5) * 120;
  parallaxBg.style.transform = `translateY(${offset}px)`;
}
updateParallax();
window.addEventListener('scroll', updateParallax);

/* ════════════════════════════════
   SCROLL REVEAL
   ════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: .1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ════════════════════════════════
   TIMELINE ANIMADA
   ════════════════════════════════ */
const tlObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: .2 });
document.querySelectorAll('.tl-item').forEach((el, i) => {
  el.style.transitionDelay = i * .1 + 's';
  tlObs.observe(el);
});

/* ════════════════════════════════
   NÚMEROS ANIMADOS (count-up)
   ════════════════════════════════ */

// Seção #numeros (grande)
const numObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    const valEl = e.target.querySelector('.numero-valor');
    if (!valEl || valEl.dataset.done) return;
    valEl.dataset.done = '1';
    const target = +valEl.dataset.target;
    const start  = performance.now();
    const update = now => {
      const p    = Math.min((now - start) / 2000, 1);
      const ease = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // ease out expo
      valEl.textContent = Math.floor(ease * target);
      if (p < 1) requestAnimationFrame(update);
      else valEl.textContent = target;
    };
    requestAnimationFrame(update);
  });
}, { threshold: .3 });
document.querySelectorAll('.numero-item').forEach(el => numObs.observe(el));

// Stats menores (seção Sobre)
const cuObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting || e.target.dataset.done) return;
    e.target.dataset.done = '1';
    const target = +e.target.dataset.target;
    const start  = performance.now();
    const update = now => {
      const p = Math.min((now - start) / 1600, 1);
      e.target.textContent = Math.floor(p * target) + (target >= 100 ? '+' : '');
      if (p < 1) requestAnimationFrame(update);
      else e.target.textContent = target + (target >= 100 ? '+' : '');
    };
    requestAnimationFrame(update);
  });
}, { threshold: .4 });
document.querySelectorAll('.count-up').forEach(el => cuObs.observe(el));

/* ════════════════════════════════
   PORTFÓLIO — FILTRO + LIGHTBOX
   ════════════════════════════════ */

/**
 * Filtra os itens do portfólio por categoria.
 * @param {HTMLButtonElement} btn - Botão de filtro clicado
 */
function filtrar(btn) {
  document.querySelectorAll('.filtro').forEach(b => b.classList.remove('ativo'));
  btn.classList.add('ativo');
  const cat = btn.dataset.cat;
  document.querySelectorAll('.port-item').forEach(item =>
    item.classList.toggle('hidden', cat !== 'todos' && item.dataset.cat !== cat)
  );
}

// Dados do lightbox
const lbImgs = [...document.querySelectorAll('.port-item .port-img img')];
const lbCaps = [...document.querySelectorAll('.port-overlay h3')];
let lbIdx = 0;

/** Abre o lightbox na imagem de índice `i`. */
function abrirLightbox(i) {
  lbIdx = i;
  document.getElementById('lb-img').src         = lbImgs[i].src;
  document.getElementById('lb-caption').textContent = lbCaps[i].textContent;
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

/** Fecha o lightbox. */
function fecharLightbox() {
  document.getElementById('lightbox')?.classList.remove('open');
  document.body.style.overflow = '';
}

/** Navega entre imagens do lightbox. @param {number} dir - +1 ou -1 */
function lbNav(dir) {
  lbIdx = (lbIdx + dir + lbImgs.length) % lbImgs.length;
  document.getElementById('lb-img').src         = lbImgs[lbIdx].src;
  document.getElementById('lb-caption').textContent = lbCaps[lbIdx].textContent;
}

// Fecha lightbox ao clicar no backdrop
document.getElementById('lightbox')?.addEventListener('click', e => {
  if (e.target === document.getElementById('lightbox')) fecharLightbox();
});

// Navegação por teclado no lightbox
document.addEventListener('keydown', e => {
  if (!document.getElementById('lightbox')?.classList.contains('open')) return;
  if (e.key === 'Escape')      fecharLightbox();
  if (e.key === 'ArrowLeft')   lbNav(-1);
  if (e.key === 'ArrowRight')  lbNav(1);
});

/* ════════════════════════════════
   QUIZ — EVENTO IDEAL
   ════════════════════════════════ */

/** Perguntas e opções do quiz com pontuação por pacote */
const QUIZ = [
  { p: 'Como você imagina o clima do seu evento?',
    ops: [
      { t: 'Romântico e íntimo',        pts: { sonho: 3 } },
      { t: 'Grande e grandioso',         pts: { paraiso: 3 } },
      { t: 'Elegante e sofisticado',     pts: { eden: 3 } },
      { t: 'Descontraído e festivo',     pts: { sonho: 2, eden: 1 } },
    ]},
  { p: 'Quantos convidados você está pensando?',
    ops: [
      { t: 'Até 80 pessoas',             pts: { sonho: 3 } },
      { t: '80 a 150 pessoas',           pts: { eden: 2, sonho: 1 } },
      { t: '150 a 300 pessoas',          pts: { eden: 3 } },
      { t: 'Mais de 300 pessoas',        pts: { paraiso: 3 } },
    ]},
  { p: 'Qual detalhe é mais importante para você?',
    ops: [
      { t: 'Decoração floral deslumbrante', pts: { eden: 2, sonho: 1 } },
      { t: 'Gastronomia de alto nível',     pts: { eden: 2, paraiso: 1 } },
      { t: 'Entrada de helicóptero',        pts: { paraiso: 3 } },
      { t: 'Foto e vídeo cinematográfico',  pts: { eden: 3 } },
    ]},
  { p: 'Como você descreveria seu estilo?',
    ops: [
      { t: 'Clássico e atemporal',       pts: { eden: 3 } },
      { t: 'Moderno e minimalista',      pts: { sonho: 2, eden: 1 } },
      { t: 'Luxuoso e extravagante',     pts: { paraiso: 3 } },
      { t: 'Natural e botânico',         pts: { sonho: 3 } },
    ]},
  { p: 'Qual é sua visão para o pós-festa?',
    ops: [
      { t: 'Transferência para suíte especial', pts: { paraiso: 2, eden: 1 } },
      { t: 'Festa até o amanhecer',             pts: { eden: 2, paraiso: 1 } },
      { t: 'Viagem de lua de mel imediata',     pts: { paraiso: 3 } },
      { t: 'Reunião intimista com família',     pts: { sonho: 3 } },
    ]},
];

let quizStep      = 0;
let quizScores    = { sonho: 0, eden: 0, paraiso: 0 };
let quizRespostas = [];

/** Inicializa o quiz: cria a barra de progresso e renderiza a 1ª pergunta. */
function initQuiz() {
  const prog = document.getElementById('quizProg');
  if (!prog) return;
  prog.innerHTML = QUIZ.map((_, i) => `<div class="quiz-prog-step" id="qps${i}"></div>`).join('');
  renderQuizStep();
}

/** Renderiza a pergunta e opções do step atual. */
function renderQuizStep() {
  const q = QUIZ[quizStep];
  document.getElementById('quizPergunta').textContent = q.p;
  document.getElementById('quizCont').textContent     = `${quizStep + 1} de ${QUIZ.length}`;
  document.getElementById('quizVoltarBtn').style.display = quizStep > 0 ? 'block' : 'none';

  const proxBtn = document.getElementById('quizProxBtn');
  proxBtn.disabled    = true;
  proxBtn.textContent = quizStep === QUIZ.length - 1 ? 'Ver resultado →' : 'Próxima →';

  document.getElementById('quizOpcoes').innerHTML = q.ops.map((o, i) =>
    `<button class="quiz-op${quizRespostas[quizStep] === i ? ' sel' : ''}" onclick="selecionarOp(this,${i})"><span>${o.t}</span></button>`
  ).join('');

  if (quizRespostas[quizStep] !== undefined) proxBtn.disabled = false;

  // Atualiza barra de progresso
  for (let i = 0; i < QUIZ.length; i++) {
    document.getElementById(`qps${i}`)?.classList.toggle('ativo', i <= quizStep);
  }
}

/**
 * Seleciona uma opção do quiz.
 * @param {HTMLButtonElement} btn - Botão clicado
 * @param {number} idx - Índice da opção
 */
function selecionarOp(btn, idx) {
  document.querySelectorAll('.quiz-op').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
  quizRespostas[quizStep] = idx;
  document.getElementById('quizProxBtn').disabled = false;
}

/** Avança para a próxima pergunta ou exibe o resultado. */
function quizProximo() {
  const idx = quizRespostas[quizStep];
  if (idx === undefined) return;

  // Soma pontos da opção escolhida
  Object.entries(QUIZ[quizStep].ops[idx].pts).forEach(([k, v]) => quizScores[k] += v);

  if (quizStep < QUIZ.length - 1) {
    quizStep++;
    renderQuizStep();
  } else {
    mostrarResultadoQuiz();
  }
}

/** Volta para a pergunta anterior, revertendo a pontuação. */
function quizVoltar() {
  if (quizStep > 0) {
    const idx = quizRespostas[quizStep - 1];
    if (idx !== undefined) {
      Object.entries(QUIZ[quizStep - 1].ops[idx].pts).forEach(([k, v]) => quizScores[k] -= v);
    }
    quizStep--;
    renderQuizStep();
  }
}

/** Calcula o resultado e exibe a mensagem correspondente. */
function mostrarResultadoQuiz() {
  document.getElementById('quizArea').style.display      = 'none';
  document.getElementById('quizResultado').style.display = 'block';

  const pac = Object.entries(quizScores).sort((a, b) => b[1] - a[1])[0][0];
  const map = {
    sonho:   { titulo: 'Seu evento perfeito é intimista e cheio de charme',  pac: 'Pacote Sonho — Essencial',  desc: 'Você valoriza o romantismo nos detalhes. Um evento menor, mais íntimo, com decoração cuidadosa e um clima acolhedor que emocione cada convidado presente.' },
    eden:    { titulo: 'Você merece uma celebração inesquecível',             pac: 'Pacote Éden — Premium',     desc: 'Você quer o melhor dos dois mundos: sofisticação e festa. Com foto profissional, gastronomia premium e música ao vivo, seu evento vai ser referência.' },
    paraiso: { titulo: 'Você foi feito para o luxo absoluto',                 pac: 'Pacote Paraíso — Exclusivo', desc: 'Sem limites. Helicóptero, chef exclusivo, hospedagem e uma produção que vai deixar todos sem palavras. Este é o evento que você sempre sonhou.' },
  };
  const r = map[pac];
  document.getElementById('qrTitulo').textContent = r.titulo;
  document.getElementById('qrPac').textContent    = r.pac;
  document.getElementById('qrDesc').textContent   = r.desc;
}

/** Reinicia o quiz do zero. */
function quizReiniciar() {
  quizStep      = 0;
  quizScores    = { sonho: 0, eden: 0, paraiso: 0 };
  quizRespostas = [];
  document.getElementById('quizArea').style.display      = 'block';
  document.getElementById('quizResultado').style.display = 'none';
  renderQuizStep();
}

// Inicializa quiz se existir na página
if (document.getElementById('quizProg')) initQuiz();

/* ════════════════════════════════
   SOM AMBIENTE
   (osciladores Web Audio API)
   ════════════════════════════════ */
let audioCtx = null, gainNode = null;
let somAtivo = false;

/**
 * Cria os osciladores de som ambiente (arpejo Sol maior + baixo).
 * Chamado na primeira vez que o usuário ativa o som.
 */
function criarSomAmbiente() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.connect(audioCtx.destination);

  // Notas do arpejo (Sol maior)
  const notas = [196, 246.94, 293.66, 392, 493.88];
  notas.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const g   = audioCtx.createGain();
    osc.type  = 'sine';
    osc.frequency.value = freq;
    g.gain.value = 0.04 - i * 0.006;
    osc.connect(g);
    g.connect(gainNode);
    osc.start();
  });

  // Baixo suave
  const bass  = audioCtx.createOscillator();
  const bassG = audioCtx.createGain();
  bass.type   = 'sine';
  bass.frequency.value = 98;
  bassG.gain.value     = 0.025;
  bass.connect(bassG);
  bassG.connect(gainNode);
  bass.start();
}

/** Liga/desliga o som ambiente. */
function toggleSom() {
  const btn = document.getElementById('som-btn');
  if (!btn) return;

  if (!somAtivo) {
    if (!audioCtx) criarSomAmbiente();
    gainNode.gain.linearRampToValueAtTime(0.7, audioCtx.currentTime + 1.5);
    btn.textContent = '🔊';
    btn.classList.add('playing');
    somAtivo = true;
  } else {
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
    btn.textContent = '🔈';
    btn.classList.remove('playing');
    somAtivo = false;
  }
}
