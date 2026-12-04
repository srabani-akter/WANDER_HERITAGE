/**
 * Wander & Heritage — Backend API & Static Server
 * Exposes grounded REST endpoints (/api/destinations, /api/guides, /api/hotels,
 * /api/ai/chat, /api/ai/suggestions) alongside static file serving.
 *
 * Security:
 * - Reads GEMINI_API_KEY / OPENAI_API_KEY from environment variables (.env) only on the server.
 * - Validates and sanitizes all incoming JSON payloads.
 * - Validates every AI-returned destination/hotel/guide ID against central project records.
 * - Falls back automatically to deterministic rule-based logic if AI key is absent or fails.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { DESTINATIONS, TOURISM_SECTORS, getDestinationById } from './js/data/destinations.js';
import { GUIDES, getGuideById } from './js/data/guides.js';
import { HOTELS, getHotelById } from './js/data/hotels.js';
import {
  validateSuggestionInput,
  buildCandidatePool,
  computeDestinationEstimate,
  buildDayByDayItinerary,
  generateRuleBasedSuggestions,
  retrieveContextForQuery,
  classifyChatMessage,
  resolveChatLanguage,
  generateRuleBasedChatReply
} from './js/services/aiEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lightweight .env loader (no external dependency required)
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch (err) {
    console.warn('[Wander & Heritage] Could not parse .env file:', err.message);
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT) || 3000;
const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.mjs': 'text/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=UTF-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function sanitizeText(str, maxLen = 600) {
  return String(str || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function extractJsonBlock(text) {
  if (!text) return null;
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function hasConfiguredAiKey() {
  return Boolean(
    (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) ||
    (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim())
  );
}

/**
 * Call Gemini or OpenAI securely from the server with a strict timeout.
 */
async function callExternalAiJson({ systemPrompt, userPrompt }) {
  const providerPref = (process.env.AI_PROVIDER || 'auto').toLowerCase();
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  const useGemini = (providerPref === 'gemini' || providerPref === 'auto') && geminiKey;
  const useOpenAI = !useGemini && openaiKey;

  if (!useGemini && !useOpenAI) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);

  try {
    if (useGemini) {
      const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json'
          }
        })
      });
      if (!response.ok) {
        throw new Error(`Gemini HTTP ${response.status}`);
      }
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return extractJsonBlock(rawText);
    }

    if (useOpenAI) {
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.25,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (!response.ok) {
        throw new Error(`OpenAI HTTP ${response.status}`);
      }
      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content || '';
      return extractJsonBlock(rawText);
    }
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function handleAiChat(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { success: false, error: err.message });
  }

  const message = sanitizeText(body.message, 600);
  if (!message) {
    return sendJson(res, 400, { success: false, error: 'Message is required.' });
  }

  const languagePref = body.chatLanguagePref || body.language || 'auto';
  const language = resolveChatLanguage(languagePref, message, body.language === 'bn' ? 'bn' : 'en');
  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
  const lastDestinationId = body.lastDestinationId && getDestinationById(body.lastDestinationId)
    ? body.lastDestinationId
    : null;

  // 1. Classify BEFORE retrieving tourism database records
  const classification = classifyChatMessage(message, history);
  if (classification.intent === 'greeting' || classification.intent === 'needs_human' || classification.intent === 'off_topic') {
    const quickResult = generateRuleBasedChatReply({ message, language, lastDestinationId, history });
    return sendJson(res, 200, {
      success: true,
      data: quickResult,
      meta: { mode: 'rule', language, classification: classification.intent }
    });
  }

  // 2. Retrieve grounded DB context for tourism / follow-up queries
  const context = retrieveContextForQuery(message);
  if (lastDestinationId && !context.destinations.some((d) => d.id === lastDestinationId)) {
    const prev = getDestinationById(lastDestinationId);
    if (prev) context.destinations.unshift(prev);
  }

  if (hasConfiguredAiKey()) {
    try {
      const dbContextPayload = {
        destinations: context.destinations.map((d) => ({
          id: d.id,
          name: d.name,
          nameBn: d.nameBn,
          division: d.division,
          district: d.district,
          sectorTitle: d.sectorTitle,
          summary: d.summary,
          howToReach: d.howToReach,
          bestTime: d.bestTime,
          entryFee: d.entryFee || 'Unavailable / check locally',
          hours: d.hours || 'Check local guidance',
          estimatedBudget: d.estimatedBudget || 'Check local guidance'
        })),
        hotels: context.hotels.map((h) => ({
          id: h.id,
          name: h.name,
          area: h.area,
          district: h.district,
          priceHint: h.priceHint
        })),
        guides: context.guides.map((g) => ({
          id: g.id,
          name: g.name,
          area: g.area,
          languages: g.languages,
          feePerDay: g.feePerDay
        }))
      };

      const systemPrompt = [
        'You are the Wander & Heritage Bangladesh Tourism Assistant.',
        `Respond strictly in ${language === 'bn' ? 'natural Bengali (Bangla)' : 'English'}.`,
        'ONLY use facts, destinations, hotels, guides, and prices provided in the DATABASE_CONTEXT JSON.',
        'Never invent historical facts, hotels, guides, fees, or availability.',
        'If something is missing from DATABASE_CONTEXT, explicitly state it is unavailable or advise checking locally.',
        'If the question is unrelated to Bangladesh tourism/heritage/travel planning, politely decline and steer back to Bangladesh tourism.',
        'Return strict JSON: { "reply": string, "outOfScope": boolean, "destinationIds": string[], "hotelIds": string[], "guideIds": string[] }'
      ].join(' ');

      const userPrompt = `User query: "${message}"\nDATABASE_CONTEXT:\n${JSON.stringify(dbContextPayload)}`;
      const aiJson = await callExternalAiJson({ systemPrompt, userPrompt });

      if (aiJson && typeof aiJson.reply === 'string' && aiJson.reply.trim()) {
        // Validate every ID returned by the LLM against the real database
        const validDests = (Array.isArray(aiJson.destinationIds) ? aiJson.destinationIds : [])
          .map((id) => getDestinationById(id))
          .filter(Boolean)
          .slice(0, 4);

        const validHotels = (Array.isArray(aiJson.hotelIds) ? aiJson.hotelIds : [])
          .map((id) => getHotelById(id))
          .filter(Boolean)
          .slice(0, 3);

        const validGuides = (Array.isArray(aiJson.guideIds) ? aiJson.guideIds : [])
          .map((id) => getGuideById(id))
          .filter(Boolean)
          .slice(0, 3);

        const nextLastDest = validDests[0]?.id || lastDestinationId;
        const actionLinks = validDests[0]
          ? [
              { label: language === 'bn' ? 'বিস্তারিত পাতা দেখুন' : 'View Site Details', href: `destination-detail.html?id=${validDests[0].id}` },
              { label: language === 'bn' ? 'ট্যুর প্ল্যানারে যোগ করুন' : 'Plan Trip Here', href: `planner.html?add=${validDests[0].id}` }
            ]
          : [];

        return sendJson(res, 200, {
          success: true,
          data: {
            reply: aiJson.reply.trim(),
            destinations: validDests,
            hotels: validHotels,
            guides: validGuides,
            actionLinks,
            lastDestinationId: nextLastDest,
            mode: 'ai'
          },
          meta: { mode: 'ai', language }
        });
      }
    } catch (err) {
      console.warn('[AI Chat Fallback]', err.message);
    }
  }

  // Deterministic Rule-Based Fallback
  const ruleResult = generateRuleBasedChatReply({ message, language, lastDestinationId, history });
  return sendJson(res, 200, {
    success: true,
    data: ruleResult,
    meta: { mode: 'rule', language, classification: classification.intent }
  });
}

async function handleAiSuggestions(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { success: false, error: err.message });
  }

  const { valid, errors, clean } = validateSuggestionInput(body);
  if (!valid) {
    return sendJson(res, 400, { success: false, error: 'Validation failed', errors });
  }

  const candidatePool = buildCandidatePool(clean);
  if (candidatePool.length === 0) {
    return sendJson(res, 200, {
      success: true,
      data: { recommendations: [], itinerary: [] },
      meta: { mode: 'rule', language: clean.language, candidateCount: 0 }
    });
  }

  if (hasConfiguredAiKey()) {
    try {
      const topCandidates = candidatePool.slice(0, 10).map(({ dest, km }) => ({
        id: dest.id,
        name: dest.name,
        nameBn: dest.nameBn,
        division: dest.division,
        district: dest.district,
        sector: dest.sector,
        subcategory: dest.subcategory,
        budgetTier: dest.budgetTier,
        approxKmFromStart: Math.round(km),
        summary: dest.summary,
        activities: dest.activities,
        bestTime: dest.bestTime
      }));

      const systemPrompt = [
        'You are the Wander & Heritage Personalized Trip Recommender for Bangladesh.',
        `Write all reasons, day titles, and guidance in ${clean.language === 'bn' ? 'natural Bengali (Bangla)' : 'English'}.`,
        'ONLY recommend destination IDs present in CANDIDATES. Never invent destination IDs, prices, hotels, or guides.',
        'Return strict JSON matching:',
        '{ "recommendations": [{ "id": string, "reason": string, "suggestedDays": number }], "itinerary": [{ "day": number, "title": string, "stopIds": string[] }] }'
      ].join(' ');

      const userPrompt = `TRAVELER_PREFERENCES:\n${JSON.stringify(clean)}\n\nCANDIDATES:\n${JSON.stringify(topCandidates)}`;
      const aiJson = await callExternalAiJson({ systemPrompt, userPrompt });

      if (aiJson && Array.isArray(aiJson.recommendations)) {
        const seenIds = new Set();
        const verifiedRecs = [];

        for (const rec of aiJson.recommendations) {
          const dest = getDestinationById(rec?.id);
          if (!dest || seenIds.has(dest.id)) continue;
          seenIds.add(dest.id);

          const suggestedDays = Math.max(1, Math.min(clean.days, Number(rec.suggestedDays) || 1));
          const est = computeDestinationEstimate(dest, suggestedDays, clean.visitors, clean.budgetFriendlyStay);

          verifiedRecs.push({
            id: dest.id,
            name: dest.name,
            nameBn: dest.nameBn || dest.name,
            division: dest.division,
            district: dest.district,
            sector: dest.sector,
            sectorTitle: dest.sectorTitle,
            subcategory: dest.subcategory,
            summary: dest.summary,
            howToReach: dest.howToReach,
            bestTime: dest.bestTime,
            entryFee: dest.entryFee || null,
            budgetTier: dest.budgetTier,
            image: (dest.images && dest.images[0] && dest.images[0].src) ? dest.images[0].src : null,
            reason: sanitizeText(rec.reason, 280) || dest.summary,
            suggestedDays,
            costAvailable: est.costAvailable,
            estimatedCost: est.estimatedCost,
            costBreakdown: est.breakdown,
            staysCount: est.staysCount,
            guidesCount: est.guidesCount,
            mode: 'ai'
          });
        }

        if (verifiedRecs.length > 0) {
          // Validate or rebuild itinerary from verified recommendations
          const recMap = new Map(verifiedRecs.map((r) => [r.id, r]));
          let itinerary = [];
          if (Array.isArray(aiJson.itinerary) && aiJson.itinerary.length > 0) {
            itinerary = aiJson.itinerary.slice(0, clean.days).map((dayObj, idx) => {
              const stopIds = (Array.isArray(dayObj.stopIds) ? dayObj.stopIds : [])
                .filter((id) => getDestinationById(id));
              const stops = (stopIds.length ? stopIds : [verifiedRecs[idx % verifiedRecs.length].id]).map((sid) => {
                const dest = getDestinationById(sid);
                const matchedRec = recMap.get(sid);
                const est = matchedRec
                  ? { costAvailable: matchedRec.costAvailable, estimatedCost: matchedRec.estimatedCost }
                  : computeDestinationEstimate(dest, 1, clean.visitors, clean.budgetFriendlyStay);
                return {
                  id: dest.id,
                  name: dest.name,
                  nameBn: dest.nameBn || dest.name,
                  district: dest.district,
                  division: dest.division,
                  shortDesc: dest.summary,
                  travelGuidance: dest.howToReach,
                  estimatedCost: est.costAvailable ? est.estimatedCost : null,
                  costAvailable: est.costAvailable
                };
              });
              return {
                day: idx + 1,
                title: sanitizeText(dayObj.title, 120) || `Day ${idx + 1}`,
                stops
              };
            });
          }

          if (itinerary.length === 0) {
            itinerary = buildDayByDayItinerary(verifiedRecs, clean);
          }

          return sendJson(res, 200, {
            success: true,
            data: { recommendations: verifiedRecs, itinerary },
            meta: { mode: 'ai', language: clean.language, candidateCount: candidatePool.length }
          });
        }
      }
    } catch (err) {
      console.warn('[AI Suggestions Fallback]', err.message);
    }
  }

  // Deterministic Rule-Based Fallback
  const ruleData = generateRuleBasedSuggestions(clean);
  return sendJson(res, 200, {
    success: true,
    data: { recommendations: ruleData.recommendations, itinerary: ruleData.itinerary },
    meta: { mode: 'rule', language: clean.language, candidateCount: candidatePool.length }
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURI((req.url || '/').split('?')[0]);
  const method = (req.method || 'GET').toUpperCase();

  // API Routes
  if (urlPath === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      data: {
        status: 'ok',
        aiConfigured: hasConfiguredAiKey(),
        counts: {
          destinations: DESTINATIONS.length,
          guides: GUIDES.length,
          hotels: HOTELS.length
        }
      }
    });
  }

  if (urlPath === '/api/destinations' && method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      data: DESTINATIONS,
      meta: { sectors: TOURISM_SECTORS, total: DESTINATIONS.length }
    });
  }

  if (urlPath === '/api/guides' && method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      data: GUIDES,
      meta: { total: GUIDES.length }
    });
  }

  if (urlPath === '/api/hotels' && method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      data: HOTELS,
      meta: { total: HOTELS.length }
    });
  }

  if (urlPath === '/api/ai/chat' && method === 'POST') {
    return handleAiChat(req, res);
  }

  if (urlPath === '/api/ai/suggestions' && method === 'POST') {
    return handleAiSuggestions(req, res);
  }

  // Block hidden / env files from static serving
  if (path.basename(urlPath).startsWith('.env')) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  // Static File Serving
  let safePath = urlPath;
  if (safePath === '/' || safePath === '') safePath = '/index.html';

  // Map /images/* requests to public/images/* so both Vite and static server share one image root
  const publicDir = path.join(__dirname, 'public');
  let filePath = path.normalize(path.join(__dirname, safePath));
  if (safePath.startsWith('/images/')) {
    const publicCandidate = path.normalize(path.join(publicDir, safePath));
    if (publicCandidate.startsWith(publicDir) && fs.existsSync(publicCandidate)) {
      filePath = publicCandidate;
    }
  }
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=UTF-8' });
      return res.end(`
        <!DOCTYPE html>
        <html>
        <head><title>404 Not Found</title><link rel="stylesheet" href="/css/variables.css"><link rel="stylesheet" href="/css/main.css"></head>
        <body style="display:grid; place-items:center; height:100vh; text-align:center; font-family:sans-serif;">
          <div class="card card-pad" style="max-width:440px; padding:32px;">
            <h2>Page Not Found</h2>
            <p class="muted">The requested path does not exist on the server.</p>
            <a href="/" class="btn btn-primary" style="margin-top:16px;">Return to Home</a>
          </div>
        </body>
        </html>
      `);
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });

    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`[Wander & Heritage] Server active at: http://localhost:${PORT}/ (AI configured: ${hasConfiguredAiKey()})`);
});
