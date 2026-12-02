(function () {
  /**
   * EwaVoice: YarnGPT Nigerian Female Voice streaming + browser speech fallback.
   *
   * Uses our local proxy (/api/tts/prepare -> /api/tts/stream/:ticket) backed by
   * https://api.yarngpt.ai/api/v1/tts/prepare so YarnGPT streams a real local
   * Nigerian female voice (e.g. Idera, Adaora, Zainab, Chinenye, Regina, Wura)
   * with low latency and synced word-by-word Satoshi transcription.
   */
  var synth = window.speechSynthesis || null;
  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  var STORAGE_VOICE = 'ewa_yarngpt_voice';
  var STORAGE_KEY = 'ewa_yarngpt_session_key';

  var DEFAULT_FEMALE_VOICES = [
    { id: 'Idera', name: 'Idera', gender: 'female', note: 'Warm, melodic Nigerian female' },
    { id: 'Adaora', name: 'Adaora', gender: 'female', note: 'Warm & engaging Nigerian female' },
    { id: 'Zainab', name: 'Zainab', gender: 'female', note: 'Soothing, gentle Nigerian female' },
    { id: 'Chinenye', name: 'Chinenye', gender: 'female', note: 'Clear, lively Nigerian female' },
    { id: 'Regina', name: 'Regina', gender: 'female', note: 'Mature, calm Nigerian female' },
    { id: 'Wura', name: 'Wura', gender: 'female', note: 'Bright, young Nigerian female' }
  ];

  var muted = false;
  var cachedBrowserVoice = null;
  var recognizer = null;
  var currentAudio = null;
  var speakToken = 0;
  var wordInterval = null;
  var statusListeners = [];

  var yarnState = {
    serverConfigured: false,
    sessionKey: '',
    selectedVoice: 'Idera',
    femaleVoices: DEFAULT_FEMALE_VOICES.slice(),
    liveCatalog: false,
    lastError: '',
    ready: false
  };

  try {
    var savedVoice = window.localStorage.getItem(STORAGE_VOICE);
    if (savedVoice) yarnState.selectedVoice = savedVoice;
    var savedSessionKey = window.sessionStorage.getItem(STORAGE_KEY);
    if (savedSessionKey) yarnState.sessionKey = savedSessionKey;
  } catch (e) {
    /* ignore storage errors */
  }

  function notifyStatus() {
    for (var i = 0; i < statusListeners.length; i++) {
      try {
        statusListeners[i](getStatus());
      } catch (e) {
        /* ignore */
      }
    }
  }

  function isYarnEnabled() {
    return Boolean(yarnState.serverConfigured || yarnState.sessionKey);
  }

  function getStatus() {
    return {
      yarngptActive: isYarnEnabled(),
      serverConfigured: yarnState.serverConfigured,
      hasSessionKey: Boolean(yarnState.sessionKey),
      voice: yarnState.selectedVoice,
      femaleVoices: yarnState.femaleVoices,
      liveCatalog: yarnState.liveCatalog,
      lastError: yarnState.lastError,
      ready: yarnState.ready
    };
  }

  function authHeaders(extra) {
    var h = extra || {};
    if (yarnState.sessionKey) {
      h['X-YarnGPT-Key'] = yarnState.sessionKey;
    }
    return h;
  }

  function initConfig() {
    return fetch('/api/tts/config', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (cfg) {
          yarnState.serverConfigured = Boolean(cfg.configured);
          if (!window.localStorage.getItem(STORAGE_VOICE) && cfg.defaultVoice) {
            yarnState.selectedVoice = cfg.defaultVoice;
          }
        }
        yarnState.ready = true;
        notifyStatus();
        // Warm voice list in background — never block first speech on /api/tts/voices
        loadVoices(false);
        return getStatus();
      })
      .catch(function () {
        yarnState.ready = true;
        notifyStatus();
        return getStatus();
      });
  }

  function loadVoices(forceRefresh) {
    var url = '/api/tts/voices' + (forceRefresh ? '?refresh=1' : '');
    return fetch(url, { headers: authHeaders({ Accept: 'application/json' }), cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.femaleVoices) && data.femaleVoices.length) {
          yarnState.femaleVoices = data.femaleVoices;
          yarnState.liveCatalog = Boolean(data.liveCatalog);
          // Make sure selectedVoice matches an active catalog ID (case-sensitive)
          var match = null;
          for (var i = 0; i < data.femaleVoices.length; i++) {
            if (data.femaleVoices[i].id.toLowerCase() === yarnState.selectedVoice.toLowerCase()) {
              match = data.femaleVoices[i].id;
              break;
            }
          }
          if (match) {
            yarnState.selectedVoice = match;
          } else if (data.recommendedVoice) {
            yarnState.selectedVoice = data.recommendedVoice;
          }
        }
        notifyStatus();
        return getStatus();
      })
      .catch(function () {
        return getStatus();
      });
  }

  function setVoice(voiceId) {
    if (!voiceId) return;
    yarnState.selectedVoice = String(voiceId).trim();
    try {
      window.localStorage.setItem(STORAGE_VOICE, yarnState.selectedVoice);
    } catch (e) { /* ignore */ }
    notifyStatus();
  }

  function configureYarnGpt(apiKey, voiceId, persistToEnv) {
    var cleanKey = String(apiKey || '').trim();
    if (voiceId) setVoice(voiceId);
    yarnState.lastError = '';

    if (cleanKey) {
      yarnState.sessionKey = cleanKey;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, cleanKey);
      } catch (e) { /* ignore */ }
    }

    if (persistToEnv && cleanKey) {
      return fetch('/api/tts/save-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: cleanKey,
          voice: yarnState.selectedVoice,
          persist: true
        })
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data && data.ok) {
            yarnState.serverConfigured = Boolean(data.configured);
            if (Array.isArray(data.femaleVoices) && data.femaleVoices.length) {
              yarnState.femaleVoices = data.femaleVoices;
              yarnState.liveCatalog = Boolean(data.liveCatalog);
            }
          }
          notifyStatus();
          return getStatus();
        })
        .catch(function () {
          notifyStatus();
          return getStatus();
        });
    }

    return loadVoices(true);
  }

  function cleanForSpeech(text, forYarnGpt) {
    var out = String(text || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
      .replace(/₦/g, 'naira ')
      .replace(/\s+/g, ' ')
      .trim();
    // YarnGPT pronounces "Ewà" naturally in Nigerian/Yoruba; browser TTS needs phonetic hint
    if (!forYarnGpt) {
      out = out.replace(/Ewà/g, 'Eh-wah');
    }
    return out;
  }

  function pickBrowserVoice() {
    if (!synth) return null;
    if (cachedBrowserVoice) return cachedBrowserVoice;
    var voices = synth.getVoices() || [];
    if (!voices.length) return null;

    function find(test) {
      for (var i = 0; i < voices.length; i++) {
        if (test(voices[i])) return voices[i];
      }
      return null;
    }

    cachedBrowserVoice =
      find(function (v) { return /en[-_]NG/i.test(v.lang); }) ||
      find(function (v) { return /nigeria/i.test(v.name); }) ||
      find(function (v) { return /en[-_](ZA|KE|GH)/i.test(v.lang); }) ||
      find(function (v) { return /en[-_]GB/i.test(v.lang) && /female|libby|sonia|maisie|hazel|susan/i.test(v.name); }) ||
      find(function (v) { return /en[-_]GB/i.test(v.lang); }) ||
      find(function (v) { return /^en/i.test(v.lang); }) ||
      voices[0];
    return cachedBrowserVoice;
  }

  if (synth && typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', function () {
      cachedBrowserVoice = null;
      pickBrowserVoice();
    });
  }

  function clearWordTimer() {
    if (wordInterval) {
      clearInterval(wordInterval);
      wordInterval = null;
    }
  }

  function stopCurrentAudio() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.removeAttribute('src');
        currentAudio.load();
      } catch (e) { /* ignore */ }
      currentAudio = null;
    }
  }

  function estimateMs(text) {
    var words = cleanForSpeech(text, true).split(' ').filter(Boolean).length;
    return Math.min(7600, Math.max(1400, words * 300));
  }

  function speakWithBrowser(text, token, totalWords, emitProgress, done, o) {
    var durationMs = estimateMs(text);
    var stepMs = Math.max(130, Math.round(durationMs / (totalWords + 1)));
    var revealed = 1;
    var audioStarted = false;
    var blockCheckTimer = null;
    var fallbackTimer = null;

    emitProgress(1);
    wordInterval = setInterval(function () {
      if (token !== speakToken) {
        clearWordTimer();
        return;
      }
      if (revealed < totalWords) {
        revealed += 1;
        emitProgress(revealed);
      }
    }, stepMs);

    var spoken = cleanForSpeech(text, false);
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      fallbackTimer = setTimeout(done, durationMs);
      return;
    }

    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(spoken);
      var voice = pickBrowserVoice();
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = 'en-NG';
      }
      u.rate = 1.02;
      u.pitch = 1.1;
      u.onstart = function () {
        audioStarted = true;
        if (blockCheckTimer) clearTimeout(blockCheckTimer);
      };
      u.onboundary = function (ev) {
        if (ev && typeof ev.charIndex === 'number' && spoken.length > 0) {
          var ratio = Math.min(1, ev.charIndex / spoken.length);
          revealed = Math.max(revealed, Math.ceil(ratio * totalWords));
          emitProgress(revealed);
        }
      };
      u.onend = function () {
        if (blockCheckTimer) clearTimeout(blockCheckTimer);
        if (fallbackTimer) clearTimeout(fallbackTimer);
        done();
      };
      u.onerror = function () {
        if (!audioStarted && o.onBlocked) o.onBlocked();
        fallbackTimer = setTimeout(done, Math.max(400, durationMs - revealed * stepMs));
      };
      synth.speak(u);

      blockCheckTimer = setTimeout(function () {
        if (!audioStarted && token === speakToken && !synth.speaking) {
          if (o.onBlocked) o.onBlocked();
        }
      }, 450);

      fallbackTimer = setTimeout(done, durationMs + 3400);
    } catch (e) {
      if (o.onBlocked) o.onBlocked();
      fallbackTimer = setTimeout(done, durationMs);
    }
  }

  function speakWithYarnGpt(text, token, totalWords, emitProgress, done, o) {
    var spoken = cleanForSpeech(text, true);
    var durationMs = estimateMs(text);
    var stepMs = Math.max(150, Math.round(durationMs / (totalWords + 1)));
    var revealed = 1;
    emitProgress(1);

    if (o.onLoading) o.onLoading();

    fetch('/api/tts/prepare', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        text: spoken,
        voice: yarnState.selectedVoice
      })
    })
      .then(function (resp) {
        return resp.json().then(function (data) {
          if (!resp.ok || !data || !data.streamUrl) {
            throw new Error((data && data.message) || 'YarnGPT prepare failed');
          }
          return data;
        });
      })
      .then(function (data) {
        if (token !== speakToken) return;
        yarnState.lastError = '';
        notifyStatus();

        var audio = new Audio(data.streamUrl);
        audio.preload = 'auto';
        currentAudio = audio;

        var safetyTimer = setTimeout(function () {
          if (token === speakToken) done();
        }, Math.max(12000, durationMs + 7000));

        function cleanup() {
          clearTimeout(safetyTimer);
          clearWordTimer();
        }

        audio.addEventListener('playing', function () {
          if (token !== speakToken) return;
          if (o.onPlaying) o.onPlaying();
          clearWordTimer();
          wordInterval = setInterval(function () {
            if (token !== speakToken) {
              clearWordTimer();
              return;
            }
            if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
              var ratio = Math.min(1, audio.currentTime / audio.duration);
              revealed = Math.max(revealed, Math.ceil(ratio * totalWords));
            } else if (revealed < totalWords) {
              revealed += 1;
            }
            emitProgress(revealed);
          }, stepMs);
        });

        audio.addEventListener('ended', function () {
          cleanup();
          currentAudio = null;
          done();
        });

        audio.addEventListener('error', function () {
          cleanup();
          currentAudio = null;
          if (token === speakToken) {
            yarnState.lastError = 'YarnGPT audio stream failed — using fallback voice';
            notifyStatus();
            speakWithBrowser(text, token, totalWords, emitProgress, done, o);
          }
        });

        var playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function (err) {
            cleanup();
            if (token !== speakToken) return;
            if (err && (err.name === 'NotAllowedError' || /gesture|interact|play/i.test(String(err.message || '')))) {
              // Autoplay blocked before first click — animate captions and notify UI
              if (o.onBlocked) o.onBlocked();
              wordInterval = setInterval(function () {
                if (token !== speakToken) { clearWordTimer(); return; }
                if (revealed < totalWords) {
                  revealed += 1;
                  emitProgress(revealed);
                }
              }, stepMs);
              setTimeout(done, durationMs);
            } else {
              yarnState.lastError = 'YarnGPT playback error — using fallback voice';
              notifyStatus();
              speakWithBrowser(text, token, totalWords, emitProgress, done, o);
            }
          });
        }
      })
      .catch(function (err) {
        if (token !== speakToken) return;
        yarnState.lastError = err && err.message ? err.message : 'YarnGPT unavailable';
        notifyStatus();
        speakWithBrowser(text, token, totalWords, emitProgress, done, o);
      });
  }

  function speak(text, opts) {
    var o = opts || {};
    var token = ++speakToken;
    var finished = false;

    clearWordTimer();
    stopCurrentAudio();
    if (synth) {
      try { synth.cancel(); } catch (e) { /* ignore */ }
    }

    var rawWords = String(text || '').trim().split(/\s+/).filter(Boolean);
    var totalWords = rawWords.length || 1;
    var maxRevealed = 0;

    function emitProgress(count) {
      if (token !== speakToken) return;
      maxRevealed = Math.min(totalWords, Math.max(maxRevealed, count));
      if (o.onProgress) o.onProgress(maxRevealed, totalWords);
    }

    function done() {
      if (finished || token !== speakToken) return;
      finished = true;
      clearWordTimer();
      emitProgress(totalWords);
      if (o.onEnd) o.onEnd();
    }

    if (o.onStart) o.onStart();

    if (muted || !String(text || '').trim()) {
      var dur = estimateMs(text);
      var step = Math.max(130, Math.round(dur / (totalWords + 1)));
      var r = 1;
      emitProgress(1);
      wordInterval = setInterval(function () {
        if (token !== speakToken) { clearWordTimer(); return; }
        if (r < totalWords) { r += 1; emitProgress(r); }
      }, step);
      setTimeout(done, dur);
      return;
    }

    // Wait briefly for /api/tts/config if still bootstrapping on very first load
    if (!yarnState.ready) {
      initPromise.then(function () {
        if (token !== speakToken) return;
        if (isYarnEnabled()) {
          speakWithYarnGpt(text, token, totalWords, emitProgress, done, o);
        } else {
          speakWithBrowser(text, token, totalWords, emitProgress, done, o);
        }
      });
      return;
    }

    if (isYarnEnabled()) {
      speakWithYarnGpt(text, token, totalWords, emitProgress, done, o);
    } else {
      speakWithBrowser(text, token, totalWords, emitProgress, done, o);
    }
  }

  function stopSpeaking() {
    speakToken++;
    clearWordTimer();
    stopCurrentAudio();
    if (synth) {
      try { synth.cancel(); } catch (e) { /* ignore */ }
    }
  }

  function listen(opts) {
    var o = opts || {};
    if (!Recognition) {
      if (o.onError) o.onError('unsupported');
      return false;
    }
    stopListening();
    stopSpeaking();

    var finalText = '';
    var gotResult = false;
    try {
      recognizer = new Recognition();
      recognizer.lang = 'en-NG';
      recognizer.interimResults = true;
      recognizer.continuous = false;
      recognizer.maxAlternatives = 1;

      recognizer.onresult = function (event) {
        var interim = '';
        for (var i = event.resultIndex; i < event.results.length; i++) {
          var chunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += chunk;
          } else {
            interim += chunk;
          }
        }
        gotResult = true;
        if (o.onInterim) o.onInterim((finalText + ' ' + interim).trim());
      };
      recognizer.onerror = function (event) {
        if (o.onError) o.onError(event && event.error ? event.error : 'error');
      };
      recognizer.onend = function () {
        recognizer = null;
        if (o.onEnd) o.onEnd(gotResult ? finalText.trim() : '');
      };
      recognizer.start();
      return true;
    } catch (e) {
      recognizer = null;
      if (o.onError) o.onError('error');
      return false;
    }
  }

  function stopListening() {
    if (recognizer) {
      try { recognizer.stop(); } catch (e) { /* ignore */ }
    }
  }

  var initPromise = initConfig();

  window.EwaVoice = {
    canSpeak: true,
    canListen: Boolean(Recognition),
    speak: speak,
    stopSpeaking: stopSpeaking,
    listen: listen,
    stopListening: stopListening,
    isMuted: function () { return muted; },
    setMuted: function (value) {
      muted = Boolean(value);
      if (muted) stopSpeaking();
    },
    getStatus: getStatus,
    loadVoices: loadVoices,
    setVoice: setVoice,
    configureYarnGpt: configureYarnGpt,
    onStatusChange: function (fn) {
      if (typeof fn === 'function') statusListeners.push(fn);
    },
    voiceLabel: function () {
      return isYarnEnabled() ? 'YarnGPT · ' + yarnState.selectedVoice : 'YarnGPT ready · ' + yarnState.selectedVoice;
    }
  };
})();
