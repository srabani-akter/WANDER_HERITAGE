/**
 * Wander & Heritage — Bilingual AI Tourism Assistant Chatbot
 * Calls secure backend POST /api/ai/chat (which retrieves real database records
 * and proxies optional Gemini/OpenAI requests server-side without exposing API keys).
 * Falls back cleanly to deterministic rule-based guidance when AI/server is unavailable.
 */

import { getLanguage, getLocalizedName, localizeDivision, t } from '../services/i18n.js';
import { generateRuleBasedChatReply, resolveChatLanguage } from '../services/aiEngine.js';
import { openSupportModal } from './supportModal.js';

if (typeof window !== 'undefined') {
  window.whOpenSupportChat = openSupportModal;
}

const CHAT_LANG_KEY = 'wh_chat_lang_pref';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

class TourismChatbot {
  constructor() {
    this.isOpen = false;
    this.isBusy = false;
    this.chatLangPref = localStorage.getItem(CHAT_LANG_KEY) || 'auto';
    this.context = {
      lastDestinationId: null,
      history: []
    };
    this.initUI();
  }

  getActiveChatLang(sampleText = '') {
    return resolveChatLanguage(this.chatLangPref, sampleText, getLanguage());
  }

  initUI() {
    const lang = this.getActiveChatLang();
    const quickPrompts = t('chatbot.quickPrompts', lang);

    const launcherHtml = `
      <div id="whChatLauncher" class="chatbot-launcher" title="${escapeHtml(t('chatbot.launcherTitle', lang))}" aria-label="${escapeHtml(t('chatbot.launcherTitle', lang))}" role="button" tabindex="0">
        <span class="chatbot-launcher-badge"></span>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </div>

      <div id="whChatPanel" class="chatbot-panel" role="dialog" aria-label="${escapeHtml(t('chatbot.title', lang))}">
        <div class="chatbot-header">
          <div class="chatbot-header-info">
            <div class="chatbot-avatar">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polygon points="12 8 8 12 12 16 16 12 12 8"></polygon>
              </svg>
            </div>
            <div>
              <div id="whChatTitle" class="chatbot-title">${escapeHtml(t('chatbot.title', lang))}</div>
              <div id="whChatStatus" class="chatbot-status"><span class="status-dot"></span> ${escapeHtml(t('chatbot.statusReady', lang))}</div>
            </div>
          </div>
          <div class="chatbot-header-actions">
            <select id="whChatLangSelect" class="chat-lang-select" aria-label="${escapeHtml(t('chatbot.chatLangLabel', lang))}">
              <option value="auto" ${this.chatLangPref === 'auto' ? 'selected' : ''}>${escapeHtml(t('chatbot.chatLangAuto', lang))}</option>
              <option value="en" ${this.chatLangPref === 'en' ? 'selected' : ''}>English</option>
              <option value="bn" ${this.chatLangPref === 'bn' ? 'selected' : ''}>বাংলা</option>
            </select>
            <button id="whChatCloseBtn" type="button" class="chatbot-header-btn" title="${escapeHtml(t('chatbot.closeTitle', lang))}" aria-label="${escapeHtml(t('chatbot.closeTitle', lang))}">&times;</button>
          </div>
        </div>

        <div id="whChatMessages" class="chatbot-messages">
          <div class="chat-bubble chat-bubble-bot" id="whChatWelcomeBubble">
            ${this.buildWelcomeHtml(lang, quickPrompts)}
          </div>
        </div>

        <div id="whChatTyping" class="chatbot-typing" style="display:none; margin: 0 16px 8px;">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>

        <form id="whChatForm" class="chatbot-input-bar">
          <input id="whChatInput" type="text" placeholder="${escapeHtml(t('chatbot.inputPlaceholder', lang))}" autocomplete="off" />
          <button type="submit" id="whChatSendBtn" class="chatbot-send-btn" aria-label="${escapeHtml(t('chatbot.sendAria', lang))}">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', launcherHtml);

    this.launcher = document.getElementById('whChatLauncher');
    this.panel = document.getElementById('whChatPanel');
    this.closeBtn = document.getElementById('whChatCloseBtn');
    this.messagesContainer = document.getElementById('whChatMessages');
    this.typingIndicator = document.getElementById('whChatTyping');
    this.form = document.getElementById('whChatForm');
    this.input = document.getElementById('whChatInput');
    this.langSelect = document.getElementById('whChatLangSelect');

    this.bindEvents();
  }

  buildWelcomeHtml(lang, quickPrompts) {
    return `
      <div style="margin-bottom:8px;">${escapeHtml(t('chatbot.welcome', lang))}</div>
      <div class="chat-quick-actions" style="margin-top: 8px;">
        <span class="small" style="width:100%; color:var(--color-text-faint); margin-bottom:2px;">${escapeHtml(t('chatbot.quickPromptsLabel', lang))}</span>
        ${quickPrompts.map((p) => `<button type="button" class="chat-chip" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join('')}
      </div>
      <div>
        <button type="button" class="chat-human-cta" onclick="if(window.whOpenSupportChat){window.whOpenSupportChat();}else{window.location.href='dashboard.html?tab=support';}">${escapeHtml(t('chatbot.talkToAdmin', lang))}</button>
      </div>
    `;
  }

  syncLanguage() {
    const lang = this.getActiveChatLang();
    const quickPrompts = t('chatbot.quickPrompts', lang);
    const titleEl = document.getElementById('whChatTitle');
    const statusEl = document.getElementById('whChatStatus');
    const welcomeEl = document.getElementById('whChatWelcomeBubble');
    if (titleEl) titleEl.textContent = t('chatbot.title', lang);
    if (statusEl) statusEl.innerHTML = `<span class="status-dot"></span> ${escapeHtml(t('chatbot.statusReady', lang))}`;
    if (this.launcher) this.launcher.setAttribute('title', t('chatbot.launcherTitle', lang));
    if (this.closeBtn) this.closeBtn.setAttribute('title', t('chatbot.closeTitle', lang));
    if (this.input) this.input.setAttribute('placeholder', t('chatbot.inputPlaceholder', lang));
    if (this.langSelect) {
      const autoOpt = this.langSelect.querySelector('option[value="auto"]');
      if (autoOpt) autoOpt.textContent = t('chatbot.chatLangAuto', lang);
    }
    if (welcomeEl) welcomeEl.innerHTML = this.buildWelcomeHtml(lang, quickPrompts);
  }

  bindEvents() {
    this.launcher.addEventListener('click', () => this.toggleChat());
    this.launcher.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggleChat();
      }
    });
    this.closeBtn.addEventListener('click', () => this.closeChat());

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.input.value.trim();
      if (!text || this.isBusy) return;
      this.input.value = '';
      this.handleUserMessage(text);
    });

    document.addEventListener('click', (e) => {
      const promptBtn = e.target.closest('#whChatPanel [data-prompt]');
      if (promptBtn && !this.isBusy) {
        const promptText = promptBtn.getAttribute('data-prompt');
        this.handleUserMessage(promptText);
      }
    });

    window.addEventListener('wh:langchange', () => this.syncLanguage());
    if (this.langSelect) {
      this.langSelect.addEventListener('change', (e) => {
        this.chatLangPref = e.target.value || 'auto';
        localStorage.setItem(CHAT_LANG_KEY, this.chatLangPref);
        this.syncLanguage();
      });
    }
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    this.panel.classList.toggle('open', this.isOpen);
    if (this.isOpen) this.input.focus();
  }

  closeChat() {
    this.isOpen = false;
    this.panel.classList.remove('open');
  }

  showTyping(show = true) {
    this.typingIndicator.style.display = show ? 'flex' : 'none';
    if (show) this.scrollToBottom();
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  appendUserBubble(text) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-user';
    bubble.textContent = text;
    this.messagesContainer.appendChild(bubble);
    this.scrollToBottom();
  }

  appendBotBubble(htmlContent) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-bot';
    bubble.innerHTML = htmlContent;
    this.messagesContainer.appendChild(bubble);
    this.scrollToBottom();
  }

  async handleUserMessage(text) {
    const lang = this.getActiveChatLang(text);
    this.isBusy = true;
    this.appendUserBubble(text);
    this.showTyping(true);

    let payload = null;
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          chatLanguagePref: this.chatLangPref,
          lastDestinationId: this.context.lastDestinationId,
          history: this.context.history.slice(-6)
        })
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.success && json.data) {
          payload = json.data;
        }
      }
    } catch {
      // Network/offline fallback handled below
    }

    if (!payload) {
      payload = generateRuleBasedChatReply({
        message: text,
        language: lang,
        lastDestinationId: this.context.lastDestinationId,
        history: this.context.history.slice(-6)
      });
    }

    if (payload.lastDestinationId) {
      this.context.lastDestinationId = payload.lastDestinationId;
    }
    this.context.history.push({ role: 'user', text }, { role: 'assistant', text: payload.reply });

    this.showTyping(false);
    this.appendBotBubble(this.renderResponseHtml(payload, lang));
    this.isBusy = false;
  }

  renderResponseHtml(data, lang) {
    const formattedReply = escapeHtml(data.reply || '')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    const destCards = (data.destinations || []).map((d) => {
      const img = (d.images && d.images[0] && d.images[0].src) ? d.images[0].src : null;
      const title = getLocalizedName(d, lang);
      const mediaHtml = img
        ? `<img src="${img}" alt="${escapeHtml(title)}" loading="lazy" width="320" height="130" style="width:100%; height:130px; object-fit:cover;" onerror="this.style.display='none'">`
        : `<div class="wh-media-placeholder sector-${d.sector || 'historical-heritage'}" style="min-height:86px; padding:10px;"><span class="wh-ph-name">${escapeHtml(title)}</span></div>`;
      return `
        <div class="chat-dest-card">
          ${mediaHtml}
          <div class="chat-dest-body">
            <div class="chat-dest-title">${escapeHtml(title)}</div>
            <div class="chat-dest-loc">${escapeHtml(d.district)}, ${escapeHtml(localizeDivision(d.division, lang))}</div>
            <p class="small muted" style="margin-bottom:6px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(d.summary)}</p>
            <div class="chat-dest-actions">
              <a href="destination-detail.html?id=${encodeURIComponent(d.id)}" class="chat-btn-action">${escapeHtml(t('chatbot.fullDetails', lang))}</a>
              <a href="planner.html?add=${encodeURIComponent(d.id)}" class="chat-btn-action">${escapeHtml(t('chatbot.planTrip', lang))}</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const hotelCards = (data.hotels || []).map((h) => `
      <div class="chat-dest-card" style="margin-top:8px;">
        <div class="chat-dest-body">
          <div class="chat-dest-title">${escapeHtml(getLocalizedName(h, lang))}</div>
          <div class="chat-dest-loc">${escapeHtml(h.type)} • ${escapeHtml(h.area)}</div>
          <div class="small muted" style="margin-bottom:6px;">${escapeHtml(h.priceHint || t('common.unavailable', lang))}</div>
          <a href="hotels.html?hotel=${encodeURIComponent(h.id)}" class="chat-btn-action" style="display:inline-block;">${escapeHtml(t('chatbot.reserveStay', lang))}</a>
        </div>
      </div>
    `).join('');

    const guideCards = (data.guides || []).map((g) => `
      <div class="chat-dest-card" style="margin-top:8px;">
        <div class="chat-dest-body">
          <div class="chat-dest-title">${escapeHtml(getLocalizedName(g, lang))} ${g.verified ? '✓' : ''}</div>
          <div class="chat-dest-loc">${escapeHtml(g.area)}</div>
          <div class="small muted" style="margin-bottom:6px;">${escapeHtml((g.languages || []).join(', '))} • ৳${Number(g.feePerDay || 0).toLocaleString()} ${escapeHtml(t('common.perDay', lang))}</div>
          <a href="guides.html?guide=${encodeURIComponent(g.id)}" class="chat-btn-action" style="display:inline-block;">${escapeHtml(t('chatbot.bookGuide', lang))}</a>
        </div>
      </div>
    `).join('');

    const actionsHtml = (data.actionLinks && data.actionLinks.length)
      ? `<div class="chat-dest-actions" style="margin-top:10px; flex-wrap:wrap;">${data.actionLinks.map((a) => `<a href="${escapeHtml(a.href)}" class="chat-btn-action">${escapeHtml(a.label)}</a>`).join('')}</div>`
      : '';

    const quickPromptHtml = data.showQuickPrompts
      ? `<div class="chat-quick-actions" style="margin-top:8px;">${t('chatbot.quickPrompts', lang).slice(0, 4).map((p) => `<button type="button" class="chat-chip" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join('')}</div>`
      : '';

    const humanCtaHtml = data.needsHuman
      ? `<div><button type="button" class="chat-human-cta" onclick="if(window.whOpenSupportChat){window.whOpenSupportChat();}else{window.location.href='dashboard.html?tab=support';}">${escapeHtml(t('chatbot.talkToAdmin', lang))}</button></div>`
      : '';

    const modeTag = data.mode === 'ai' ? t('chatbot.modeAi', lang) : t('chatbot.modeRule', lang);
    const disclaimer = t('chatbot.disclaimer', lang);

    return `
      <div>${formattedReply}</div>
      ${destCards}
      ${hotelCards}
      ${guideCards}
      ${actionsHtml}
      ${quickPromptHtml}
      ${humanCtaHtml}
      <span class="chat-source-tag">${escapeHtml(modeTag)}</span>
      <span class="chat-disclaimer">${escapeHtml(disclaimer)}</span>
    `;
  }
}

export function initChatbot() {
  if (!document.getElementById('whChatLauncher')) {
    window.whTourismChatbot = new TourismChatbot();
  }
}
