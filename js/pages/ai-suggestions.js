/**
 * Wander & Heritage — AI Trip Suggestions Controller
 * Handles input validation, POST /api/ai/suggestions requests,
 * strict database ID validation, bilingual results rendering,
 * day-by-day itinerary generation, and Tour Planner integration.
 */

import { renderNavbar } from '../components/navbar.js';
import { renderFooter } from '../components/footer.js';
import { initChatbot } from '../components/chatbot.js';
import { getDestinationById } from '../data/destinations.js';
import { getTripDraft, saveTripDraft } from '../services/store.js';
import {
  getLanguage,
  applyDomTranslations,
  localizeDivision,
  localizeSector,
  t
} from '../services/i18n.js';
import {
  VALID_DIVISIONS,
  validateSuggestionInput,
  generateRuleBasedSuggestions
} from '../services/aiEngine.js';
import { renderDestinationMedia } from '../utils/media.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('ai-suggestions.html');
  renderFooter();
  initChatbot();

  const formEl = document.getElementById('aiSuggestionForm');
  const startSelect = document.getElementById('aiStartDivision');
  const budgetInput = document.getElementById('aiBudget');
  const durationInput = document.getElementById('aiDuration');
  const visitorsInput = document.getElementById('aiVisitors');
  const categorySelect = document.getElementById('aiCategory');
  const interestsGrid = document.getElementById('aiInterestsGrid');
  const styleSelect = document.getElementById('aiTravelStyle');
  const prefDivSelect = document.getElementById('aiPreferredDivision');
  const budgetStayCheck = document.getElementById('aiBudgetStay');
  const submitBtn = document.getElementById('aiSubmitBtn');
  const resultsSection = document.getElementById('aiResultsSection');

  let selectedInterests = [];
  let lastPayload = null;
  let lastResult = null;
  let usedClientFallback = false;
  const addedSingleIds = new Set();

  function populateFormSelects() {
    const lang = getLanguage();
    const prevStart = startSelect.value || 'Dhaka';
    const prevCat = categorySelect.value || 'all';
    const prevStyle = styleSelect.value || 'balanced';
    const prevPrefDiv = prefDivSelect.value || '';

    startSelect.innerHTML = VALID_DIVISIONS.map(
      (div) => `<option value="${div}">${escapeHtml(localizeDivision(div, lang))}</option>`
    ).join('');
    startSelect.value = prevStart;

    const cats = t('aiSuggestions.categories', lang);
    categorySelect.innerHTML = Object.entries(cats)
      .map(([k, label]) => `<option value="${k}">${escapeHtml(label)}</option>`)
      .join('');
    categorySelect.value = prevCat;

    const styles = t('aiSuggestions.styles', lang);
    styleSelect.innerHTML = Object.entries(styles)
      .map(([k, label]) => `<option value="${k}">${escapeHtml(label)}</option>`)
      .join('');
    styleSelect.value = prevStyle;

    prefDivSelect.innerHTML = `<option value="">${escapeHtml(t('aiSuggestions.anyDivision', lang))}</option>` +
      VALID_DIVISIONS.map((div) => `<option value="${div}">${escapeHtml(localizeDivision(div, lang))}</option>`).join('');
    prefDivSelect.value = prevPrefDiv;

    const interestList = t('aiSuggestions.interests', lang);
    interestsGrid.innerHTML = interestList.map((item) => {
      const isActive = selectedInterests.includes(item.id);
      return `<button type="button" class="interest-chip ${isActive ? 'active' : ''}" data-interest="${item.id}" aria-pressed="${isActive}">${escapeHtml(item.label)}</button>`;
    }).join('');

    applyDomTranslations(lang);
    document.title = `${t('aiSuggestions.title', lang)} — ${t('meta.siteTitle', lang)}`;
  }

  function clearErrors() {
    ['errStartDivision', 'errBudget', 'errDuration', 'errVisitors'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = '';
        el.classList.remove('visible');
      }
    });
    [startSelect, budgetInput, durationInput, visitorsInput].forEach((inp) => {
      inp?.classList.remove('input-error');
    });
  }

  function showValidationErrors() {
    clearErrors();
    const lang = getLanguage();
    let hasErr = false;

    if (!VALID_DIVISIONS.includes(startSelect.value)) {
      const e = document.getElementById('errStartDivision');
      e.textContent = t('aiSuggestions.validation.divisionRequired', lang);
      e.classList.add('visible');
      startSelect.classList.add('input-error');
      hasErr = true;
    }

    const rawBudget = budgetInput.value.trim();
    const budgetNum = Number(rawBudget);
    if (!rawBudget) {
      const e = document.getElementById('errBudget');
      e.textContent = t('aiSuggestions.validation.budgetRequired', lang);
      e.classList.add('visible');
      budgetInput.classList.add('input-error');
      hasErr = true;
    } else if (!Number.isFinite(budgetNum) || budgetNum < 500) {
      const e = document.getElementById('errBudget');
      e.textContent = t('aiSuggestions.validation.budgetMin', lang);
      e.classList.add('visible');
      budgetInput.classList.add('input-error');
      hasErr = true;
    }

    const daysNum = Number(durationInput.value);
    if (!Number.isInteger(daysNum) || daysNum < 1 || daysNum > 14) {
      const e = document.getElementById('errDuration');
      e.textContent = t('aiSuggestions.validation.daysRange', lang);
      e.classList.add('visible');
      durationInput.classList.add('input-error');
      hasErr = true;
    }

    const visNum = Number(visitorsInput.value);
    if (!Number.isInteger(visNum) || visNum < 1 || visNum > 50) {
      const e = document.getElementById('errVisitors');
      e.textContent = t('aiSuggestions.validation.visitorsRange', lang);
      e.classList.add('visible');
      visitorsInput.classList.add('input-error');
      hasErr = true;
    }

    return !hasErr;
  }

  function renderLoading() {
    const lang = getLanguage();
    resultsSection.innerHTML = `
      <div class="card card-pad center" style="padding:48px 24px;">
        <div class="spinner-ring"></div>
        <h3 style="margin-bottom:6px;">${escapeHtml(t('aiSuggestions.submittingBtn', lang))}</h3>
        <p class="small muted">${escapeHtml(t('common.estimateNote', lang))}</p>
      </div>
    `;
  }

  function renderResults(payload, result, fallbackUsed) {
    const lang = getLanguage();
    const rawRecs = result?.recommendations || [];
    // Strict client-side defense-in-depth validation against real DESTINATIONS
    const recs = rawRecs.filter((r) => Boolean(getDestinationById(r.id)));
    const itinerary = (result?.itinerary || []).map((day) => ({
      ...day,
      stops: (day.stops || []).filter((s) => Boolean(getDestinationById(s.id)))
    }));

    if (recs.length === 0) {
      resultsSection.innerHTML = `
        <div class="card card-pad center" style="padding:56px 24px;">
          <h3 style="margin-bottom:8px;">${escapeHtml(t('aiSuggestions.noMatchesTitle', lang))}</h3>
          <p class="muted" style="max-width:520px; margin:0 auto;">${escapeHtml(t('aiSuggestions.noMatchesDesc', lang))}</p>
        </div>
      `;
      return;
    }

    const mode = result.mode === 'ai' ? 'ai' : 'rule';
    const modeLabel = mode === 'ai' ? t('common.aiGenerated', lang) : t('common.ruleBased', lang);
    const modeClass = mode === 'ai' ? 'mode-ai' : 'mode-rule';

    const fallbackBanner = fallbackUsed
      ? `<div class="alert-banner info"><span>ℹ️</span><div>${escapeHtml(t('aiSuggestions.errorFallbackNotice', lang))}</div></div>`
      : '';

    const cardsHtml = recs.map((rec) => {
      const dest = getDestinationById(rec.id);
      const primaryTitle = lang === 'bn' ? (dest.nameBn || dest.name) : dest.name;
      const secondaryTitle = lang === 'bn' ? dest.name : (dest.nameBn || '');
      const isAdded = addedSingleIds.has(dest.id);

      const costDisplay = rec.costAvailable && rec.estimatedCost !== null
        ? `<strong>৳${Number(rec.estimatedCost).toLocaleString()}</strong> <span class="small muted">(${payload.visitors} ${lang === 'bn' ? 'জন' : 'pax'})</span>`
        : `<span class="small muted">${escapeHtml(t('common.costUnavailable', lang))}</span>`;

      return `
        <article class="card dest-card">
          <div class="dest-card-media">
            ${renderDestinationMedia(dest, primaryTitle, lang, { lazy: true })}
            <div class="dest-card-badges">
              <span class="ai-mode-badge ${modeClass}">${escapeHtml(modeLabel)}</span>
              <span class="badge badge-${dest.sector.split('-')[0]}">${escapeHtml(localizeSector(dest.sector, dest.sectorTitle, lang))}</span>
            </div>
          </div>

          <div class="dest-card-body">
            <div class="dest-card-location">
              📍 ${escapeHtml(dest.district)}, ${escapeHtml(localizeDivision(dest.division, lang))}
            </div>
            <h3 class="dest-card-title" style="margin-bottom:2px;">
              <a href="destination-detail.html?id=${encodeURIComponent(dest.id)}">${escapeHtml(primaryTitle)}</a>
            </h3>
            ${secondaryTitle ? `<div class="small muted bn" style="margin-bottom:8px;">${escapeHtml(secondaryTitle)}</div>` : ''}
            <p class="dest-card-summary">${escapeHtml(dest.summary)}</p>

            <div style="background:var(--color-surface-alt); padding:12px; border-radius:var(--radius-sm); margin-bottom:12px; font-size:0.86rem;">
              <strong style="color:var(--color-primary); display:block; margin-bottom:2px;">${escapeHtml(t('aiSuggestions.whyMatch', lang))}</strong>
              <span>${escapeHtml(rec.reason)}</span>
            </div>

            <div class="stack" style="gap:6px; font-size:0.86rem; margin-bottom:14px;">
              <div class="row between">
                <span class="muted">${escapeHtml(t('aiSuggestions.estCostLabel', lang))}</span>
                <span>${costDisplay}</span>
              </div>
              <div class="row between">
                <span class="muted">${escapeHtml(t('aiSuggestions.estDurationLabel', lang))}</span>
                <strong>${rec.suggestedDays} ${escapeHtml(t('aiSuggestions.daysUnit', lang))}</strong>
              </div>
            </div>

            <div class="dest-card-footer" style="gap:8px;">
              <a href="destination-detail.html?id=${encodeURIComponent(dest.id)}" class="btn btn-outline btn-sm" style="flex:1;">${escapeHtml(t('aiSuggestions.viewDetails', lang))}</a>
              <button type="button" class="btn btn-primary btn-sm" data-add-trip="${encodeURIComponent(dest.id)}" ${isAdded ? 'disabled' : ''} style="flex:1;">
                ${escapeHtml(isAdded ? t('common.addedToTrip', lang) : t('aiSuggestions.addToMyTrip', lang))}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Budget Summary Panel
    const availableCosts = recs.filter((r) => r.costAvailable && r.estimatedCost > 0);
    const totalEstimatedMin = availableCosts.reduce((sum, r) => sum + Number(r.estimatedCost || 0), 0);
    const budgetBoxHtml = `
      <div class="card card-pad" style="background:var(--color-surface-alt); margin-bottom:var(--space-2xl);">
        <div class="row between" style="gap:16px;">
          <div>
            <h3 style="margin-bottom:4px;">${escapeHtml(t('aiSuggestions.budgetPanelTitle', lang))}</h3>
            <p class="small muted" style="margin-bottom:0;">${escapeHtml(t('aiSuggestions.budgetDisclaimer', lang))}</p>
          </div>
          <div style="text-align:right;">
            <div class="small muted">${lang === 'bn' ? 'আপনার নির্ধারিত বাজেট' : 'Your Stated Budget'}</div>
            <div style="font-size:1.5rem; font-weight:700; color:var(--color-primary);">৳${Number(payload.budget).toLocaleString()}</div>
            <div class="small muted">
              ${availableCosts.length > 0
                ? `${lang === 'bn' ? 'প্রাথমিক আবাসন/গাইড অনুমান:' : 'Base stay/guide est.:'} <strong>৳${totalEstimatedMin.toLocaleString()}</strong>`
                : escapeHtml(t('common.costUnavailable', lang))}
            </div>
          </div>
        </div>
      </div>
    `;

    // Suggested Day-by-Day Itinerary Section
    const itineraryHtml = itinerary.length > 0 ? `
      <div style="margin-top:var(--space-3xl);">
        <div class="row between" style="margin-bottom:var(--space-lg);">
          <div>
            <h2 style="margin-bottom:4px;">${escapeHtml(t('aiSuggestions.itineraryTitle', lang))}</h2>
            <p class="small muted" style="margin-bottom:0;">${escapeHtml(t('aiSuggestions.itinerarySub', lang))}</p>
          </div>
          <button type="button" id="applyFullItineraryBtn" class="btn btn-primary">${escapeHtml(t('aiSuggestions.applyItineraryBtn', lang))}</button>
        </div>

        <div id="itineraryFeedbackBanner"></div>

        <div class="stack" style="gap:var(--space-md);">
          ${itinerary.map((day) => `
            <div class="itinerary-day-card">
              <div class="row between" style="margin-bottom:10px;">
                <h3 style="font-size:1.2rem; margin-bottom:0;">${escapeHtml(day.title)}</h3>
                <span class="ai-mode-badge ${modeClass}">${escapeHtml(modeLabel)}</span>
              </div>
              <div>
                ${day.stops.map((stop, idx) => {
                  const dest = getDestinationById(stop.id);
                  const stopName = lang === 'bn' ? (dest?.nameBn || stop.name) : stop.name;
                  return `
                    <div class="itinerary-stop-item">
                      <div class="itinerary-stop-index">${idx + 1}</div>
                      <div style="flex:1;">
                        <div class="row between">
                          <strong><a href="destination-detail.html?id=${encodeURIComponent(stop.id)}">${escapeHtml(stopName)}</a></strong>
                          <span class="small muted">📍 ${escapeHtml(stop.district)}, ${escapeHtml(localizeDivision(stop.division, lang))}</span>
                        </div>
                        <p class="small muted" style="margin:4px 0;">${escapeHtml(stop.shortDesc)}</p>
                        <div class="small" style="color:var(--color-text-muted);">
                          <strong>${lang === 'bn' ? 'যাতায়াত নির্দেশনা:' : 'Travel guidance:'}</strong> ${escapeHtml(stop.travelGuidance)}
                        </div>
                        <div class="small" style="margin-top:4px; color:var(--color-primary); font-weight:600;">
                          ${stop.costAvailable && stop.estimatedCost
                            ? `${lang === 'bn' ? 'আনুমানিক আবাসন/গাইড ব্যয়:' : 'Est. stay/guide cost:'} ৳${Number(stop.estimatedCost).toLocaleString()}`
                            : escapeHtml(t('common.costUnavailable', lang))}
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    resultsSection.innerHTML = `
      ${fallbackBanner}
      <div class="row between" style="margin-bottom:var(--space-lg);">
        <h2 style="margin-bottom:0;">${escapeHtml(t('aiSuggestions.resultsTitle', lang))}</h2>
        <span class="ai-mode-badge ${modeClass}">${escapeHtml(modeLabel)}</span>
      </div>
      ${budgetBoxHtml}
      <div class="grid-cards">${cardsHtml}</div>
      ${itineraryHtml}
    `;
  }

  async function runSuggestions(payload) {
    const lang = getLanguage();
    lastPayload = { ...payload, language: lang };
    submitBtn.disabled = true;
    submitBtn.textContent = t('aiSuggestions.submittingBtn', lang);
    renderLoading();

    let result = null;
    usedClientFallback = false;

    try {
      const res = await fetch('/api/ai/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lastPayload)
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.success && json.data) {
          result = { ...json.data, mode: json.meta?.mode || 'rule' };
        }
      }
    } catch {
      // Fallback handled below
    }

    if (!result) {
      usedClientFallback = true;
      const { clean } = validateSuggestionInput(lastPayload);
      result = generateRuleBasedSuggestions(clean);
    }

    lastResult = result;
    submitBtn.disabled = false;
    submitBtn.textContent = t('aiSuggestions.submitBtn', getLanguage());
    renderResults(lastPayload, lastResult, usedClientFallback);
  }

  // Interest multi-select click handling
  interestsGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-interest]');
    if (!chip) return;
    const id = chip.getAttribute('data-interest');
    if (selectedInterests.includes(id)) {
      selectedInterests = selectedInterests.filter((x) => x !== id);
    } else {
      selectedInterests.push(id);
    }
    chip.classList.toggle('active', selectedInterests.includes(id));
    chip.setAttribute('aria-pressed', String(selectedInterests.includes(id)));
  });

  // Form submission
  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!showValidationErrors()) return;

    const payload = {
      startDivision: startSelect.value,
      budget: Number(budgetInput.value),
      days: Number(durationInput.value),
      visitors: Number(visitorsInput.value),
      category: categorySelect.value,
      interests: [...selectedInterests],
      travelStyle: styleSelect.value,
      preferredDivision: prefDivSelect.value,
      budgetFriendlyStay: budgetStayCheck.checked,
      language: getLanguage()
    };

    runSuggestions(payload);
  });

  // Card action buttons (Add single place or apply full itinerary)
  resultsSection.addEventListener('click', (e) => {
    const lang = getLanguage();

    // Add single destination safely without overwriting existing itinerary
    const addBtn = e.target.closest('[data-add-trip]');
    if (addBtn) {
      const destId = decodeURIComponent(addBtn.getAttribute('data-add-trip'));
      const dest = getDestinationById(destId);
      if (!dest) return;

      const draft = getTripDraft();
      if (!Array.isArray(draft.days) || draft.days.length === 0) {
        draft.days = [{ day: 1, title: 'Day 1', destinations: [] }];
      }
      const alreadyPresent = draft.days.some((d) => (d.destinations || []).includes(dest.id));
      if (!alreadyPresent) {
        draft.days[0].destinations.push(dest.id);
        saveTripDraft(draft);
      }
      addedSingleIds.add(dest.id);
      addBtn.disabled = true;
      addBtn.textContent = t('common.addedToTrip', lang);
      return;
    }

    // Apply full itinerary with explicit user confirmation before overwriting
    const applyBtn = e.target.closest('#applyFullItineraryBtn');
    if (applyBtn && lastResult?.itinerary?.length) {
      const currentDraft = getTripDraft();
      const hasExistingStops = (currentDraft.days || []).some((d) => (d.destinations || []).length > 0);
      if (hasExistingStops) {
        const confirmed = window.confirm(t('aiSuggestions.overwriteConfirm', lang));
        if (!confirmed) return;
      }

      const newDraft = {
        name: lang === 'bn'
          ? `${localizeDivision(lastPayload.startDivision, 'bn')} থেকে ${lastPayload.days} দিনের ঐতিহ্য ভ্রমণ`
          : `${lastPayload.days}-Day Heritage Trip from ${lastPayload.startDivision}`,
        durationDays: lastPayload.days,
        visitors: lastPayload.visitors,
        budgetPerPerson: Math.round(lastPayload.budget / Math.max(1, lastPayload.visitors)),
        days: lastResult.itinerary.map((d) => ({
          day: d.day,
          title: d.title,
          destinations: d.stops.map((s) => s.id)
        }))
      };
      saveTripDraft(newDraft);

      const banner = document.getElementById('itineraryFeedbackBanner');
      if (banner) {
        banner.innerHTML = `
          <div class="alert-banner success" style="justify-content:space-between; align-items:center;">
            <span>✓ ${escapeHtml(t('aiSuggestions.itineraryAddedMsg', lang))}</span>
            <a href="planner.html" class="btn btn-primary btn-sm">${escapeHtml(t('aiSuggestions.openPlannerBtn', lang))}</a>
          </div>
        `;
      }
    }
  });

  // Sync page cleanly whenever EN / বাংলা toggle changes
  window.addEventListener('wh:langchange', () => {
    populateFormSelects();
    if (lastPayload && lastResult) {
      runSuggestions(lastPayload);
    }
  });

  populateFormSelects();
});
