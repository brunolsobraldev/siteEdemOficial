/* ═══════════════════════════════════════════════════════
   ÉDEM EVENTOS — whatsapp.js
   Responsável por:
   - Máscara de telefone
   - Validação dos campos do formulário
   - Montagem e envio da mensagem via WhatsApp
   - Função irContato() (preenche campo de mensagem e scrolla)
   ═══════════════════════════════════════════════════════ */

/** Número do WhatsApp da empresa (somente dígitos, com DDI) */
const WPP_NUM = '5511999990000';

/* ── MÁSCARA DE TELEFONE ── */

/**
 * Aplica máscara de telefone brasileiro ao digitar.
 * Formatos: (11) 1234-5678 ou (11) 12345-6789
 * @param {HTMLInputElement} el - Campo de telefone
 */
function mascaraTel(el) {
  let v = el.value.replace(/\D/g, '').slice(0, 11);
  if (v.length <= 10) {
    v = v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  } else {
    v = v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  }
  el.value = v.replace(/-$/, '');
}

/* ── VALIDAÇÃO DE CAMPO ── */

/**
 * Valida um campo e aplica classes visuais de erro/sucesso.
 * @param {string} id   - ID do campo input/select
 * @param {string} fgId - ID do wrapper .fgroup (para classe has-err)
 * @param {Function} test - Função de teste que retorna boolean
 * @returns {boolean} - true se válido
 */
function validarCampo(id, fgId, test) {
  const el = document.getElementById(id);
  const fg = document.getElementById(fgId);
  if (!el) return true; // Campo não existe nesta página; ignora

  const ok = test(el.value.trim());
  if (fg) {
    fg.classList.toggle('has-err', !ok);
    el.classList.toggle('err', !ok);
    el.classList.toggle('ok', ok && el.value.trim() !== '');
  }
  return ok;
}

/* ── FORMATAÇÃO DE DATA ── */

/**
 * Converte data no formato ISO (AAAA-MM-DD) para texto legível.
 * Ex.: "2025-12-20" → "20 de Dezembro de 2025"
 * @param {string} d - Data em formato ISO
 * @returns {string}
 */
function formatarData(d) {
  if (!d) return '';
  const [ano, mes, dia] = d.split('-');
  const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  return `${dia} de ${meses[+mes - 1]} de ${ano}`;
}

/* ── ENVIO VIA WHATSAPP ── */

/**
 * Coleta os dados do formulário de contato, valida os campos
 * obrigatórios e abre o WhatsApp com a mensagem pré-preenchida.
 */
function enviarWhatsApp() {
  // Validação dos campos obrigatórios
  const nomeOk   = validarCampo('cNome',   'fg-nome',   v => v.length > 1);
  const eventoOk = validarCampo('cEvento', 'fg-evento', v => v !== '');
  if (!nomeOk || !eventoOk) return;

  // Coleta valores (com fallback para campos inexistentes)
  const get = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };

  const nome      = get('cNome');
  const tel       = get('cTel');
  const email     = get('cEmail');
  const cargo     = get('cCargo');
  const empresa   = get('cEmpresa');
  const evento    = get('cEvento');
  const data      = get('cData');
  const convidados = get('cConvidados');
  const msg       = get('cMsg');

  // Monta a mensagem
  let txt = `*Olá, Édem Eventos!* 🌿\n\nMeu nome é *${nome}*`;
  if (cargo)   txt += `, ${cargo}`;
  if (empresa) txt += ` da empresa *${empresa}*`;
  txt += ` e tenho interesse em um evento.\n\n`;
  txt += `📅 *Tipo:* ${evento}\n`;
  if (data)      txt += `📆 *Data:* ${formatarData(data)}\n`;
  if (convidados) txt += `👥 *Convidados/Participantes:* ${convidados}\n`;
  if (tel)       txt += `📞 *WhatsApp:* ${tel}\n`;
  if (email)     txt += `✉️ *E-mail:* ${email}\n`;
  if (msg)       txt += `\n💬 ${msg}\n`;
  txt += `\nAguardo o contato! ✨`;

  window.open(`https://wa.me/${WPP_NUM}?text=${encodeURIComponent(txt)}`, '_blank');
}

/* ── ATALHO: IR AO CONTATO COM PACOTE PRÉ-SELECIONADO ── */

/**
 * Preenche o campo de mensagem com o pacote escolhido e
 * rola suavemente até a seção de contato.
 * Usado nos botões "Solicitar orçamento" dos pacotes.
 * @param {string} pac - Nome do pacote (ex: 'Éden')
 */
function irContato(pac) {
  const msgEl = document.getElementById('cMsg');
  if (msgEl) {
    msgEl.value = `Olá! Tenho interesse no pacote ${pac}. Gostaria de mais informações.`;
  }
  const secContato = document.getElementById('contato');
  if (secContato) {
    secContato.scrollIntoView({ behavior: 'smooth' });
  }
}
