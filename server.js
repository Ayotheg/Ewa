const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const ENV_PATH = path.join(ROOT, '.env');
const YARNGPT_BASE = 'https://api.yarngpt.ai';
const DEFAULT_PORT = Number(process.env.PORT || 5173);
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const BLOCKED_STATIC = new Set(['.env', '.env.example', '.gitignore', 'server.js', 'package.json', 'voice.env']);

const PREFERRED_FEMALE_NAMES = [
  'idera',
  'adaora',
  'zainab',
  'chinenye',
  'regina',
  'wura',
  'mary',
  'remi',
  'amara',
  'funke',
  'sade'
];

const FALLBACK_FEMALE_VOICES = [
  { id: 'Idera', name: 'Idera', gender: 'female', note: 'Warm, melodic Nigerian female' },
  { id: 'Adaora', name: 'Adaora', gender: 'female', note: 'Warm & engaging Nigerian female' },
  { id: 'Zainab', name: 'Zainab', gender: 'female', note: 'Soothing, gentle Nigerian female' },
  { id: 'Chinenye', name: 'Chinenye', gender: 'female', note: 'Clear, lively Nigerian female' },
  { id: 'Regina', name: 'Regina', gender: 'female', note: 'Mature, calm Nigerian female' },
  { id: 'Wura', name: 'Wura', gender: 'female', note: 'Bright, young Nigerian female' }
];

let runtimeEnv = {};
let voiceCache = { ts: 0, data: null };
const localAudioCache = new Map();
const phraseAudioCache = new Map(); // cacheKey (voice::text) -> { buffer, contentType, expiresAt }
const PHRASE_CACHE_TTL = 30 * 60 * 1000;
const PHRASE_CACHE_MAX = 40;

function getPhraseCacheKey(voice, text) {
  return String(voice || 'default').toLowerCase() + '::' + String(text || '').trim();
}

function getCachedPhrase(voice, text) {
  const key = getPhraseCacheKey(voice, text);
  const entry = phraseAudioCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    phraseAudioCache.delete(key);
    return null;
  }
  return entry;
}

function setCachedPhrase(voice, text, buffer, contentType) {
  if (!buffer || buffer.length < 256) return;
  const key = getPhraseCacheKey(voice, text);
  phraseAudioCache.set(key, {
    buffer,
    contentType: contentType || 'audio/mpeg',
    expiresAt: Date.now() + PHRASE_CACHE_TTL
  });
  if (phraseAudioCache.size > PHRASE_CACHE_MAX) {
    const oldestKey = phraseAudioCache.keys().next().value;
    if (oldestKey) phraseAudioCache.delete(oldestKey);
  }
}

function loadEnvFile() {
  const next = {};
  try {
    if (fs.existsSync(ENV_PATH)) {
      const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith('#')) continue;
        const eq = line.indexOf('=');
        if (eq === -1) continue;
        const key = line.slice(0, eq).trim();
        let val = line.slice(eq + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key) next[key] = val;
      }
    }
  } catch (e) {
    // Ignore malformed .env read errors
  }
  runtimeEnv = next;
}

function getServerApiKey() {
  return (runtimeEnv.YARNGPT_API_KEY || process.env.YARNGPT_API_KEY || '').trim();
}

function getDefaultVoice() {
  return (runtimeEnv.YARNGPT_VOICE || process.env.YARNGPT_VOICE || 'Idera').trim();
}

function getEffectiveKey(req) {
  const headerKey = String(req.headers['x-yarngpt-key'] || '').trim();
  return headerKey || getServerApiKey();
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes) {
  const limit = maxBytes || 24576;
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limit) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isLikelyFemaleVoice(v) {
  if (!v) return false;
  const g = String(v.gender || v.sex || '').toLowerCase();
  if (g === 'female' || g === 'f' || g === 'woman') return true;
  if (g === 'male' || g === 'm' || g === 'man') return false;
  const key = String(v.id || v.name || '').toLowerCase();
  return PREFERRED_FEMALE_NAMES.some((n) => key.includes(n));
}

function rankFemaleVoice(v) {
  const key = String(v.id || v.name || '').toLowerCase();
  const idx = PREFERRED_FEMALE_NAMES.findIndex((n) => key === n || key.includes(n));
  return idx === -1 ? 99 : idx;
}

function normalizeVoicesPayload(raw) {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw && raw.voices)
      ? raw.voices
      : Array.isArray(raw && raw.data)
        ? raw.data
        : [];

  const voices = list
    .map((item) => {
      if (typeof item === 'string') {
        return { id: item, name: item, gender: isLikelyFemaleVoice({ id: item }) ? 'female' : 'unknown' };
      }
      const id = String(item.id || item.voice_id || item.voice || item.name || '').trim();
      const name = String(item.name || item.label || id).trim();
      if (!id) return null;
      return {
        id,
        name,
        gender: String(item.gender || item.sex || '').toLowerCase() || (isLikelyFemaleVoice({ id, name }) ? 'female' : 'unknown'),
        note: String(item.description || item.accent || item.style || '').trim(),
        isDefault: Boolean(item.default)
      };
    })
    .filter(Boolean);

  const femaleVoices = voices
    .filter(isLikelyFemaleVoice)
    .sort((a, b) => rankFemaleVoice(a) - rankFemaleVoice(b));

  return {
    voices,
    femaleVoices: femaleVoices.length ? femaleVoices : voices,
    recommendedVoice: (femaleVoices[0] && femaleVoices[0].id) || (voices[0] && voices[0].id) || getDefaultVoice()
  };
}

async function fetchYarnVoices(apiKey, forceRefresh) {
  const now = Date.now();
  if (!forceRefresh && voiceCache.data && now - voiceCache.ts < 10 * 60 * 1000) {
    return voiceCache.data;
  }

  const headers = { Accept: 'application/json' };
  if (apiKey) headers.Authorization = 'Bearer ' + apiKey;

  try {
    const resp = await fetch(YARNGPT_BASE + '/api/v1/voices', { headers });
    if (resp.ok) {
      const json = await resp.json();
      const normalized = normalizeVoicesPayload(json);
      if (normalized.voices.length > 0) {
        const result = {
          liveCatalog: true,
          voices: normalized.voices,
          femaleVoices: normalized.femaleVoices,
          recommendedVoice: normalized.recommendedVoice
        };
        voiceCache = { ts: now, data: result };
        return result;
      }
    }
  } catch (e) {
    // Fall back to curated female voice catalog below
  }

  return {
    liveCatalog: false,
    voices: FALLBACK_FEMALE_VOICES,
    femaleVoices: FALLBACK_FEMALE_VOICES,
    recommendedVoice: getDefaultVoice() || 'Idera'
  };
}

async function resolveVoiceId(requestedVoice, apiKey) {
  const wanted = String(requestedVoice || getDefaultVoice() || '').trim();
  const known = FALLBACK_FEMALE_VOICES.find(
    (v) => v.id.toLowerCase() === wanted.toLowerCase() || v.name.toLowerCase() === wanted.toLowerCase()
  );

  // Fast path: don't block TTS on a remote /api/v1/voices round-trip
  if (voiceCache.data && voiceCache.data.voices && voiceCache.data.voices.length) {
    const all = voiceCache.data.voices;
    const exact = all.find((v) => v.id === wanted);
    if (exact) return exact.id;
    const lower = wanted.toLowerCase();
    const ci = all.find((v) => v.id.toLowerCase() === lower || v.name.toLowerCase() === lower);
    if (ci) return ci.id;
  }

  // Warm voice catalog in background without delaying audio
  if (!voiceCache.data && apiKey) {
    fetchYarnVoices(apiKey, false).catch(() => {});
  }

  if (known) return known.id;
  return wanted || 'Idera';
}

function putLocalAudio(entry) {
  const id = 'local_' + crypto.randomBytes(10).toString('hex');
  localAudioCache.set(id, { ...entry, expiresAt: Date.now() + 2 * 60 * 1000 });
  // Prune stale entries
  const now = Date.now();
  for (const [k, v] of localAudioCache.entries()) {
    if (v.expiresAt < now) localAudioCache.delete(k);
  }
  return id;
}

async function pollYarnJob(jobId, apiKey) {
  const headers = { Authorization: 'Bearer ' + apiKey, Accept: 'application/json' };
  const deadline = Date.now() + 18000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 650));
    const resp = await fetch(YARNGPT_BASE + '/api/v1/status/' + encodeURIComponent(jobId), { headers });
    if (!resp.ok) continue;
    const data = await resp.json().catch(() => ({}));
    if (data.audio_url) return data.audio_url;
    const st = String(data.status || '').toLowerCase();
    if (st === 'failed' || st === 'error') {
      throw new Error(data.error || data.message || 'YarnGPT synthesis job failed');
    }
  }
  throw new Error('Timed out waiting for YarnGPT audio job');
}

async function handlePrepareTts(req, res) {
  const apiKey = getEffectiveKey(req);
  if (!apiKey) {
    return sendJson(res, 401, {
      error: 'YARNGPT_API_KEY_MISSING',
      message: 'Add your YarnGPT API key in Voice Settings or .env to enable Nigerian voice.'
    });
  }

  let body;
  try {
    body = await readJsonBody(req, 32768);
  } catch (e) {
    return sendJson(res, 400, { error: e.message });
  }

  const text = String(body.text || '').trim().slice(0, 1500);
  if (!text) {
    return sendJson(res, 400, { error: 'EMPTY_TEXT', message: 'Text is required.' });
  }

  const voice = await resolveVoiceId(body.voice, apiKey);

  // Instant hit from in-memory phrase cache (0 ms latency)
  const cachedPhrase = getCachedPhrase(voice, text);
  if (cachedPhrase) {
    const ticket = putLocalAudio({ buffer: cachedPhrase.buffer, contentType: cachedPhrase.contentType });
    return sendJson(res, 200, {
      ok: true,
      mode: 'stream',
      cached: true,
      voice,
      ticket,
      streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
    });
  }

  const payload = { text, voice, output_format: 'mp3' };

  try {
    // 1. Primary path: YarnGPT low-latency streaming prepare endpoint
    let prepResp = await fetch(YARNGPT_BASE + '/api/v1/tts/prepare', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    // If specific voice wasn't found, retry once without voice so YarnGPT default succeeds
    if (prepResp.status === 404) {
      const errText = await prepResp.text().catch(() => '');
      if (/VOICE_NOT_FOUND/i.test(errText)) {
        prepResp = await fetch(YARNGPT_BASE + '/api/v1/tts/prepare', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + apiKey,
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ text, output_format: 'mp3' })
        });
      }
    }

    if (prepResp.ok) {
      const prepData = await prepResp.json().catch(() => ({}));
      const ticket = prepData.ticket || (prepData.stream_url ? String(prepData.stream_url).split('/').pop() : '');
      if (ticket) {
        localAudioCache.set(ticket, {
          upstreamTicket: ticket,
          cacheVoice: voice,
          cacheText: text,
          expiresAt: Date.now() + 2 * 60 * 1000
        });
        return sendJson(res, 200, {
          ok: true,
          mode: 'stream',
          voice,
          ticket,
          streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
        });
      }
    }

    // Surface auth / quota errors immediately
    if (prepResp.status === 401 || prepResp.status === 402 || prepResp.status === 403 || prepResp.status === 429) {
      const errBody = await prepResp.text().catch(() => '');
      return sendJson(res, prepResp.status, {
        error: 'YARNGPT_UPSTREAM_ERROR',
        status: prepResp.status,
        message: errBody || 'YarnGPT rejected the request (check API key or credit balance).'
      });
    }

    // 2. Fallback path: standard /api/v1/tts endpoint (direct audio or async job_id)
    const ttsResp = await fetch(YARNGPT_BASE + '/api/v1/tts', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Idempotency-Key': crypto.randomUUID(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!ttsResp.ok) {
      const errBody = await ttsResp.text().catch(() => '');
      return sendJson(res, ttsResp.status, {
        error: 'YARNGPT_TTS_FAILED',
        status: ttsResp.status,
        message: errBody || 'YarnGPT TTS request failed.'
      });
    }

    const ct = String(ttsResp.headers.get('content-type') || '').toLowerCase();
    if (ct.startsWith('audio/')) {
      const buf = Buffer.from(await ttsResp.arrayBuffer());
      setCachedPhrase(voice, text, buf, ct);
      const ticket = putLocalAudio({ buffer: buf, contentType: ct });
      return sendJson(res, 200, {
        ok: true,
        mode: 'stream',
        voice,
        ticket,
        streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
      });
    }

    const jobData = await ttsResp.json().catch(() => ({}));
    if (jobData.audio_url) {
      const ticket = putLocalAudio({ audioUrl: jobData.audio_url });
      return sendJson(res, 200, {
        ok: true,
        mode: 'stream',
        voice,
        ticket,
        streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
      });
    }
    if (jobData.job_id) {
      const audioUrl = await pollYarnJob(jobData.job_id, apiKey);
      const ticket = putLocalAudio({ audioUrl });
      return sendJson(res, 200, {
        ok: true,
        mode: 'stream',
        voice,
        ticket,
        streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
      });
    }

    return sendJson(res, 502, { error: 'UNEXPECTED_YARNGPT_RESPONSE' });
  } catch (err) {
    return sendJson(res, 502, {
      error: 'YARNGPT_NETWORK_ERROR',
      message: err && err.message ? err.message : 'Unable to reach YarnGPT API.'
    });
  }
}

async function pipeUpstreamAudio(upstream, res, cacheMeta) {
  const ct = upstream.headers.get('content-type') || 'audio/mpeg';
  res.writeHead(200, {
    'Content-Type': ct,
    'Cache-Control': 'no-store'
  });

  if (!upstream.body || typeof upstream.body.getReader !== 'function') {
    const buf = Buffer.from(await upstream.arrayBuffer());
    if (cacheMeta) setCachedPhrase(cacheMeta.voice, cacheMeta.text, buf, ct);
    res.end(buf);
    return;
  }

  const reader = upstream.body.getReader();
  const chunks = cacheMeta ? [] : null;
  let completed = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        completed = true;
        break;
      }
      if (value && value.length) {
        const chunk = Buffer.from(value);
        if (chunks) chunks.push(chunk);
        res.write(chunk);
      }
    }
    if (completed && chunks && chunks.length) {
      setCachedPhrase(cacheMeta.voice, cacheMeta.text, Buffer.concat(chunks), ct);
    }
  } catch (e) {
    // Client aborted or stream ended early
  } finally {
    try {
      res.end();
    } catch (e) {
      /* ignore */
    }
  }
}

async function handleStreamAudio(req, res, ticket) {
  if (!ticket) {
    res.writeHead(400);
    return res.end('Missing ticket');
  }

  const cached = localAudioCache.get(ticket);
  const cacheMeta = cached && cached.cacheText ? { voice: cached.cacheVoice, text: cached.cacheText } : null;
  if (cached) {
    if (cached.buffer) {
      res.writeHead(200, {
        'Content-Type': cached.contentType || 'audio/mpeg',
        'Content-Length': cached.buffer.length,
        'Cache-Control': 'no-store'
      });
      return res.end(cached.buffer);
    }
    if (cached.audioUrl) {
      try {
        const upstream = await fetch(cached.audioUrl, { redirect: 'follow' });
        if (!upstream.ok) {
          res.writeHead(upstream.status);
          return res.end('Upstream audio error');
        }
        return await pipeUpstreamAudio(upstream, res, cacheMeta);
      } catch (e) {
        res.writeHead(502);
        return res.end('Failed fetching synthesized audio');
      }
    }
  }

  try {
    // Per YarnGPT docs, /api/v1/tts/stream/{ticket} uses the ticket as auth (no Bearer header)
    const upstream = await fetch(
      YARNGPT_BASE + '/api/v1/tts/stream/' + encodeURIComponent(ticket),
      { redirect: 'follow' }
    );
    if (!upstream.ok) {
      res.writeHead(upstream.status);
      return res.end(await upstream.text().catch(() => 'Stream error'));
    }
    return await pipeUpstreamAudio(upstream, res, cacheMeta);
  } catch (e) {
    res.writeHead(502);
    return res.end('Failed streaming from YarnGPT');
  }
}

async function handleSaveKey(req, res) {
  const addr = req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : '';
  if (addr && !addr.includes('127.0.0.1') && addr !== '::1' && addr !== '::ffff:127.0.0.1') {
    return sendJson(res, 403, { error: 'LOOPBACK_ONLY' });
  }

  let body;
  try {
    body = await readJsonBody(req, 8192);
  } catch (e) {
    return sendJson(res, 400, { error: e.message });
  }

  const apiKey = String(body.apiKey || '').trim();
  const voice = String(body.voice || getDefaultVoice() || 'Idera').trim();
  const persist = Boolean(body.persist);

  if (apiKey) {
    runtimeEnv.YARNGPT_API_KEY = apiKey;
  }
  if (voice) {
    runtimeEnv.YARNGPT_VOICE = voice;
  }

  if (persist && apiKey) {
    const content =
      '# YarnGPT Nigerian Voice API (keep private — excluded by .gitignore)\n' +
      'YARNGPT_API_KEY=' + apiKey.replace(/[\r\n]/g, '') + '\n' +
      'YARNGPT_VOICE=' + voice.replace(/[\r\n]/g, '') + '\n';
    fs.writeFileSync(ENV_PATH, content, 'utf8');
  }

  voiceCache = { ts: 0, data: null };
  const voicesData = await fetchYarnVoices(getServerApiKey(), true);
  return sendJson(res, 200, {
    ok: true,
    configured: Boolean(getServerApiKey()),
    persisted: persist && Boolean(apiKey),
    defaultVoice: getDefaultVoice(),
    femaleVoices: voicesData.femaleVoices,
    liveCatalog: voicesData.liveCatalog
  });
}

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  if (BLOCKED_STATIC.has(rel) || rel.startsWith('.')) {
    res.writeHead(404);
    return res.end('Not found');
  }

  const fullPath = path.resolve(ROOT, rel);
  if (!fullPath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
}

loadEnvFile();

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = urlObj.pathname;

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'GET' && pathname === '/api/tts/config') {
    return sendJson(res, 200, {
      configured: Boolean(getServerApiKey()),
      defaultVoice: getDefaultVoice(),
      provider: 'yarngpt'
    });
  }

  if (req.method === 'GET' && pathname === '/api/tts/voices') {
    const apiKey = getEffectiveKey(req);
    const force = urlObj.searchParams.get('refresh') === '1';
    fetchYarnVoices(apiKey, force)
      .then((data) => sendJson(res, 200, data))
      .catch(() =>
        sendJson(res, 200, {
          liveCatalog: false,
          voices: FALLBACK_FEMALE_VOICES,
          femaleVoices: FALLBACK_FEMALE_VOICES,
          recommendedVoice: getDefaultVoice()
        })
      );
    return;
  }

  if (req.method === 'POST' && pathname === '/api/tts/prepare') {
    handlePrepareTts(req, res);
    return;
  }

  if (req.method === 'GET' && pathname.startsWith('/api/tts/stream/')) {
    const ticket = decodeURIComponent(pathname.slice('/api/tts/stream/'.length));
    handleStreamAudio(req, res, ticket);
    return;
  }

  if (req.method === 'POST' && pathname === '/api/tts/save-key') {
    handleSaveKey(req, res);
    return;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405);
  res.end('Method not allowed');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && !process.env.PORT) {
    server.listen(0, HOST, () => {
      console.log('READY http://localhost:' + server.address().port);
    });
  } else {
    throw err;
  }
});

server.listen(DEFAULT_PORT, HOST, () => {
  console.log('READY http://localhost:' + server.address().port);
});
