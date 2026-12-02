const crypto = require('crypto');

const YARNGPT_BASE = 'https://api.yarngpt.ai';

const PREFERRED_FEMALE_NAMES = [
  'idera',
  'adaora',
  'zainab',
  'chinenye',
  'regina',
  'wura',
  'amara',
  'funke',
  'chioma',
  'amina',
  'folake',
  'bimpe',
  'ngozi',
  'halima',
  'kemi',
  'titi',
  'lola'
];

const FALLBACK_FEMALE_VOICES = [
  { id: 'Idera', name: 'Idera', gender: 'female', note: 'Warm, melodic Nigerian female' },
  { id: 'Adaora', name: 'Adaora', gender: 'female', note: 'Warm & engaging Nigerian female' },
  { id: 'Zainab', name: 'Zainab', gender: 'female', note: 'Soothing, gentle Nigerian female' },
  { id: 'Chinenye', name: 'Chinenye', gender: 'female', note: 'Clear, lively Nigerian female' },
  { id: 'Regina', name: 'Regina', gender: 'female', note: 'Mature, calm Nigerian female' },
  { id: 'Wura', name: 'Wura', gender: 'female', note: 'Bright, young Nigerian female' }
];

function getServerApiKey() {
  return String(process.env.YARNGPT_API_KEY || '').trim();
}

function getDefaultVoice() {
  return String(process.env.YARNGPT_VOICE || 'Wura').trim() || 'Wura';
}

function getEffectiveKey(req) {
  const headerKey = String((req.headers && req.headers['x-yarngpt-key']) || '').trim();
  return headerKey || getServerApiKey();
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    return req.body.trim() ? JSON.parse(req.body) : {};
  }
  return await new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function isLikelyFemaleVoice(v) {
  const gender = String(v.gender || v.sex || '').toLowerCase();
  if (gender === 'female' || gender === 'f' || gender === 'woman') return true;
  if (gender === 'male' || gender === 'm' || gender === 'man') return false;
  const hay = (String(v.id || '') + ' ' + String(v.name || '') + ' ' + String(v.description || '')).toLowerCase();
  if (/\bfemale\b|\bwoman\b|\bgirl\b|\bmelodic\b|\bsoothing\b/.test(hay)) return true;
  if (/\bmale\b|\bman\b|\bboy\b|\bdeep\b/.test(hay)) return false;
  return PREFERRED_FEMALE_NAMES.some((n) => hay.includes(n));
}

function normalizeVoicesPayload(raw) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (raw && Array.isArray(raw.voices)) list = raw.voices;
  else if (raw && Array.isArray(raw.data)) list = raw.data;

  const voices = list
    .map((item) => {
      if (typeof item === 'string') return { id: item, name: item, gender: '', note: '' };
      const id = String(item.id || item.voice_id || item.voice || item.name || '').trim();
      const name = String(item.name || item.label || id).trim();
      if (!id) return null;
      return {
        id,
        name,
        gender: String(item.gender || item.sex || '').toLowerCase(),
        note: String(item.description || item.accent || item.style || '').trim()
      };
    })
    .filter(Boolean);

  const femaleVoices = voices.filter(isLikelyFemaleVoice);
  return {
    voices,
    femaleVoices: femaleVoices.length ? femaleVoices : FALLBACK_FEMALE_VOICES,
    recommendedVoice: (femaleVoices[0] && femaleVoices[0].id) || getDefaultVoice()
  };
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

async function handleVoices(req, res) {
  const apiKey = getEffectiveKey(req);
  const headers = { Accept: 'application/json' };
  if (apiKey) headers.Authorization = 'Bearer ' + apiKey;

  try {
    const resp = await fetch(YARNGPT_BASE + '/api/v1/voices', { headers });
    if (resp.ok) {
      const json = await resp.json();
      const norm = normalizeVoicesPayload(json);
      if (norm.voices.length > 0) {
        return sendJson(res, 200, {
          liveCatalog: true,
          voices: norm.voices,
          femaleVoices: norm.femaleVoices,
          recommendedVoice: norm.recommendedVoice
        });
      }
    }
  } catch (e) {}

  return sendJson(res, 200, {
    liveCatalog: false,
    voices: FALLBACK_FEMALE_VOICES,
    femaleVoices: FALLBACK_FEMALE_VOICES,
    recommendedVoice: getDefaultVoice()
  });
}

async function handlePrepare(req, res) {
  const apiKey = getEffectiveKey(req);
  if (!apiKey) {
    return sendJson(res, 401, {
      error: 'YARNGPT_API_KEY_MISSING',
      message: 'Add YARNGPT_API_KEY in Vercel Environment Variables to enable Nigerian voice.'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return sendJson(res, 400, { error: e.message });
  }

  const text = String(body.text || '').trim().slice(0, 1500);
  if (!text) return sendJson(res, 400, { error: 'EMPTY_TEXT', message: 'Text is required.' });

  const voice = String(body.voice || getDefaultVoice()).trim() || 'Wura';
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
        return sendJson(res, 200, {
          ok: true,
          mode: 'stream',
          voice,
          ticket,
          streamUrl: '/api/tts/stream/' + encodeURIComponent(ticket)
        });
      }
    }

    if ([401, 402, 403, 429].includes(prepResp.status)) {
      const errBody = await prepResp.text().catch(() => '');
      return sendJson(res, prepResp.status, {
        error: 'YARNGPT_UPSTREAM_ERROR',
        status: prepResp.status,
        message: errBody || 'YarnGPT rejected the request (check API key or credits).'
      });
    }

    // 2. Fallback: standard /api/v1/tts endpoint (stateless-safe via data URL)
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
      return sendJson(res, 200, {
        ok: true,
        mode: 'data',
        voice,
        streamUrl: 'data:' + ct.split(';')[0] + ';base64,' + buf.toString('base64')
      });
    }

    const jobData = await ttsResp.json().catch(() => ({}));
    const audioUrl = jobData.audio_url || (jobData.job_id ? await pollYarnJob(jobData.job_id, apiKey) : '');
    if (audioUrl) {
      return sendJson(res, 200, { ok: true, mode: 'url', voice, streamUrl: audioUrl });
    }

    return sendJson(res, 502, { error: 'UNEXPECTED_YARNGPT_RESPONSE' });
  } catch (err) {
    return sendJson(res, 502, {
      error: 'YARNGPT_NETWORK_ERROR',
      message: (err && err.message) || 'Unable to reach YarnGPT API.'
    });
  }
}

async function handleStream(req, res, ticket) {
  if (!ticket) {
    res.statusCode = 400;
    return res.end('Missing ticket');
  }
  try {
    const upstream = await fetch(
      YARNGPT_BASE + '/api/v1/tts/stream/' + encodeURIComponent(ticket),
      { redirect: 'follow' }
    );
    if (!upstream.ok) {
      res.statusCode = upstream.status;
      return res.end(await upstream.text().catch(() => 'Stream error'));
    }
    const ct = upstream.headers.get('content-type') || 'audio/mpeg';
    res.statusCode = 200;
    res.setHeader('Content-Type', ct);
    res.setHeader('Cache-Control', 'no-store');

    if (!upstream.body || typeof upstream.body.getReader !== 'function') {
      return res.end(Buffer.from(await upstream.arrayBuffer()));
    }
    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.length) res.write(Buffer.from(value));
    }
    res.end();
  } catch (e) {
    res.statusCode = 502;
    res.end('Failed streaming from YarnGPT');
  }
}

module.exports = async function handler(req, res) {
  const urlObj = new URL(req.url || '/', 'http://localhost');
  let routePath = String((req.query && req.query.path) || urlObj.searchParams.get('path') || '').replace(/^\/+/, '');
  if (!routePath) {
    const m = urlObj.pathname.match(/^\/api\/tts\/?(.*)$/);
    if (m) routePath = m[1];
  }

  if (req.method === 'GET' && routePath === 'config') {
    return sendJson(res, 200, {
      configured: Boolean(getServerApiKey()),
      defaultVoice: getDefaultVoice(),
      provider: 'yarngpt'
    });
  }

  if (req.method === 'GET' && routePath === 'voices') {
    return handleVoices(req, res);
  }

  if (req.method === 'POST' && routePath === 'prepare') {
    return handlePrepare(req, res);
  }

  if (req.method === 'GET' && routePath.startsWith('stream/')) {
    const ticket = decodeURIComponent(routePath.slice('stream/'.length));
    return handleStream(req, res, ticket);
  }

  if (req.method === 'POST' && routePath === 'save-key') {
    const body = await readJsonBody(req).catch(() => ({}));
    return sendJson(res, 200, {
      ok: true,
      configured: Boolean(getServerApiKey() || body.apiKey),
      persisted: false,
      voice: String(body.voice || getDefaultVoice())
    });
  }

  return sendJson(res, 404, { error: 'NOT_FOUND', route: routePath });
};
