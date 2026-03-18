/* ═══════════════════════════════════════════════════════
   ÉDEM EVENTOS — formulario.js
   Responsável por:
   - FAQ (accordion)
   - Depoimentos (renderização, adição, avaliações)
   - Chat IA (toggle, envio, resposta local/API)
   ═══════════════════════════════════════════════════════ */

/* ════════════════════════════════
   FAQ — ACCORDION
   ════════════════════════════════ */

/**
 * Abre/fecha um item do FAQ.
 * Fecha todos os outros itens antes de abrir o clicado.
 * @param {HTMLButtonElement} btn - Botão .faq-q clicado
 */
function toggleFaq(btn) {
  const item   = btn.closest('.faq-item');
  const isOpen = item.classList.contains('open');

  // Fecha todos os itens abertos
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));

  // Abre o clicado (se estava fechado)
  if (!isOpen) item.classList.add('open');
}

/* ════════════════════════════════
   DEPOIMENTOS
   (apenas no index.html)
   ════════════════════════════════ */

/** Depoimentos padrão exibidos antes de qualquer avaliação do usuário */
const DEP_DEFAULT = [
  { nome: 'Ana & Marcos',   evento: 'Casamento · Dezembro 2024',    stars: 5, texto: 'A Édem transformou nosso casamento no dia mais perfeito que poderíamos imaginar. Cada detalhe foi pensado com tanto cuidado e amor.', novo: false },
  { nome: 'Carlos Souza',   evento: 'Festa de 15 Anos · Outubro 2024', stars: 5, texto: 'O helicóptero foi a surpresa mais incrível da festa. Minha filha ficou completamente sem palavras — um momento eterno.',          novo: false },
  { nome: 'Renata & Lucas', evento: 'Casamento · Junho 2023',       stars: 5, texto: 'Profissionalismo impecável do início ao fim. A decoração floral superou todas as expectativas.',                                       novo: false },
];

/**
 * Carrega os depoimentos do localStorage ou retorna os padrão.
 * @returns {Array} Lista de depoimentos
 */
function carregarDeps() {
  try {
    const s = localStorage.getItem('edem_deps');
    return s ? JSON.parse(s) : [...DEP_DEFAULT];
  } catch {
    return [...DEP_DEFAULT];
  }
}

/**
 * Salva os depoimentos no localStorage.
 * @param {Array} deps - Lista de depoimentos
 */
function salvarDeps(deps) {
  try { localStorage.setItem('edem_deps', JSON.stringify(deps)); } catch {}
}

/**
 * Retorna as iniciais de um nome (até 2 palavras).
 * Ex.: "João Silva" → "JS"
 * @param {string} nome
 * @returns {string}
 */
function iniciais(nome) {
  return nome.trim().split(/\s+/).slice(0, 2).map(p => p[0].toUpperCase()).join('');
}

/**
 * Retorna uma string de estrelas preenchidas/vazias.
 * Ex.: estrelas(4) → "★★★★☆"
 * @param {number} n - Nota de 1 a 5
 * @returns {string}
 */
function estStr(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

/**
 * Atualiza a média geral e total de avaliações no DOM.
 * @param {Array} deps - Lista de depoimentos
 */
function atualizarMedia(deps) {
  const total = deps.length;
  const media = total ? (deps.reduce((a, d) => a + d.stars, 0) / total).toFixed(1) : '5.0';

  const mediaEl    = document.getElementById('mediaGeral');
  const estrelasEl = document.getElementById('estrelasMedia');
  const totalEl    = document.getElementById('totalAvaliacoes');

  if (mediaEl)    mediaEl.textContent    = media;
  if (estrelasEl) estrelasEl.textContent = estStr(Math.round(parseFloat(media)));
  if (totalEl)    totalEl.textContent    = `Avaliação média · ${total} review${total !== 1 ? 's' : ''}`;
}

/**
 * Renderiza todos os depoimentos no container #depCards.
 * @param {Array} deps - Lista de depoimentos
 */
function renderizarDeps(deps) {
  const container = document.getElementById('depCards');
  if (!container) return;

  container.innerHTML = '';
  deps.forEach(d => {
    const card = document.createElement('div');
    card.className = 'dep-card' + (d.novo ? ' novo' : '');
    card.innerHTML = `
      <div class="dep-aspas">"</div>
      <div class="dep-stars-sm">${estStr(d.stars)}${d.novo ? '<span class="dep-badge-novo">Novo</span>' : ''}</div>
      <p class="dep-texto">${d.texto}</p>
      <div class="dep-author">
        <div class="dep-avatar">${iniciais(d.nome)}</div>
        <div class="dep-info">
          <strong>${d.nome}</strong>
          <div class="dep-stars-sm">${estStr(d.stars)}</div>
          <span>${d.evento}</span>
        </div>
      </div>`;
    container.appendChild(card);
  });
  atualizarMedia(deps);
}

/**
 * Coleta os dados do formulário de avaliação, valida e adiciona
 * o novo depoimento ao topo da lista.
 */
function adicionarDepoimento() {
  const nome   = document.getElementById('depNome')?.value.trim()   || '';
  const evento = document.getElementById('depEvento')?.value.trim() || '';
  const texto  = document.getElementById('depTexto')?.value.trim()  || '';
  const starEl = document.querySelector('input[name="stars"]:checked');
  const stars  = starEl ? parseInt(starEl.value) : 0;

  if (!nome)  { alert('Informe seu nome.');          return; }
  if (!texto) { alert('Escreva sua mensagem.');       return; }
  if (!stars) { alert('Selecione uma avaliação.');    return; }

  const deps = carregarDeps();
  deps.unshift({ nome, evento: evento || 'Cliente Édem', stars, texto, novo: true });
  salvarDeps(deps);
  renderizarDeps(deps);

  // Limpa o formulário
  ['depNome','depEvento','depTexto'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.querySelectorAll('input[name="stars"]').forEach(r => r.checked = false);

  // Scrolla para o novo card
  document.getElementById('depCards')?.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Renderiza depoimentos ao carregar (apenas se o container existir)
if (document.getElementById('depCards')) {
  renderizarDeps(carregarDeps());
}

/* ════════════════════════════════
   CHAT IA
   ════════════════════════════════ */

/** Chave da API Anthropic (deixar vazia usa respostas locais) */
const ANTHROPIC_KEY = '';

/** Contexto do assistente virtual */
const SYSTEM_PROMPT = `Você é a assistente virtual da Édem Eventos, empresa especializada em casamentos e festas de luxo em São Paulo. Seja simpática, elegante e use linguagem sofisticada mas acessível. Responda em português. Conheça nossos pacotes: Sonho (a partir de R$8k, até 100 convidados), Éden (R$18k, até 200, foto+vídeo+gastronomia) e Paraíso (sob consulta, helicóptero incluso). Para orçamentos, direcione ao WhatsApp (11) 99999-0000. Mantenha respostas curtas (máximo 3 parágrafos). Sempre termine com uma pergunta ou chamada para ação.`;

let chatAberto    = false;
let chatHistorico = [];

/** Abre/fecha o balão do chat e exibe a mensagem de boas-vindas na primeira abertura. */
function toggleChat() {
  chatAberto = !chatAberto;
  const bubble = document.getElementById('chat-bubble');
  if (bubble) bubble.classList.toggle('open', chatAberto);

  if (chatAberto && document.getElementById('chatMsgs')?.children.length === 0) {
    adicionarMsgBot('Olá! Sou a assistente virtual da *Édem Eventos* ✦\n\nPosso te ajudar com informações sobre nossos pacotes, serviços e disponibilidade. Como posso te ajudar hoje?');
  }
}

/**
 * Adiciona uma mensagem do bot ao chat.
 * Suporta negrito via *texto*.
 * @param {string} txt - Texto da mensagem
 */
function adicionarMsgBot(txt) {
  const msgs = document.getElementById('chatMsgs');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'chat-msg bot';
  div.innerHTML = txt
    .replace(/\*(.*?)\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

/**
 * Adiciona uma mensagem do usuário ao chat.
 * @param {string} txt - Texto digitado pelo usuário
 */
function adicionarMsgUser(txt) {
  const msgs = document.getElementById('chatMsgs');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'chat-msg user';
  div.textContent = txt;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

/** Exibe o indicador de "digitando..." */
function mostrarTyping() {
  const msgs = document.getElementById('chatMsgs');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = 'chat-typing';
  div.id = 'chatTyping';
  div.innerHTML = '<span></span><span></span><span></span>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

/** Remove o indicador de "digitando..." */
function removerTyping() {
  document.getElementById('chatTyping')?.remove();
}

/**
 * Envia a mensagem do usuário, consulta a API (ou fallback local)
 * e exibe a resposta.
 */
async function enviarChat() {
  const input = document.getElementById('chatInput');
  if (!input) return;
  const txt = input.value.trim();
  if (!txt) return;

  input.value = '';
  adicionarMsgUser(txt);
  chatHistorico.push({ role: 'user', content: txt });
  mostrarTyping();

  // Sem chave API: usa respostas locais pré-definidas
  if (!ANTHROPIC_KEY) {
    await new Promise(r => setTimeout(r, 1200));
    removerTyping();
    const resposta = gerarRespostaLocal(txt);
    adicionarMsgBot(resposta);
    chatHistorico.push({ role: 'assistant', content: resposta });
    return;
  }

  // Com chave API: consulta Claude
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: chatHistorico,
      }),
    });
    const data = await res.json();
    removerTyping();
    const resposta = data.content?.[0]?.text || 'Desculpe, não consegui processar. Entre em contato pelo WhatsApp!';
    adicionarMsgBot(resposta);
    chatHistorico.push({ role: 'assistant', content: resposta });
  } catch {
    removerTyping();
    adicionarMsgBot('Ops! Tive um problema de conexão. 😊\nEntre em contato diretamente: *(11) 99999-0000*');
  }
}

/**
 * Gera respostas locais baseadas em palavras-chave.
 * Usado como fallback quando ANTHROPIC_KEY está vazia.
 * @param {string} msg - Mensagem do usuário (lowercase)
 * @returns {string} Resposta gerada
 */
function gerarRespostaLocal(msg) {
  const m = msg.toLowerCase();
  if (m.includes('preco') || m.includes('preço') || m.includes('valor') || m.includes('pacote') || m.includes('quanto'))
    return 'Temos 3 pacotes principais ✦\n\n*Sonho* — a partir de R$8.000 (até 100 convidados)\n*Éden* — a partir de R$18.000 (até 200 convidados, foto+vídeo+gastronomia)\n*Paraíso* — sob consulta (helicóptero, chef exclusivo, ilimitado)\n\nQual deles mais se encaixa no seu sonho?';
  if (m.includes('helicop'))
    return 'Nosso serviço de helicóptero é parte do *Pacote Paraíso*! 🚁\n\nInclui traslado VIP, fotos aéreas e uma entrada que ninguém vai esquecer.\n\nGostaria de saber mais sobre disponibilidade?';
  if (m.includes('data') || m.includes('disponib') || m.includes('vaga'))
    return 'Nossas vagas estão se esgotando rapidamente! 📅\n\nPara garantir sua data, entre em contato pelo WhatsApp: *(11) 99999-0000*';
  if (m.includes('casamento'))
    return 'Casamentos são nossa especialidade! 💍\n\nCuidamos de tudo: decoração floral, assessoria, gastronomia, foto e vídeo, música ao vivo e muito mais.\n\nJá tem uma data em mente?';
  return 'Que ótima pergunta! ✦\n\nPara te dar uma resposta precisa, nossa equipe está disponível no *WhatsApp (11) 99999-0000*.\n\nPosso te ajudar com mais alguma coisa?';
}

// Enter para enviar no chat
document.getElementById('chatInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') enviarChat();
});
