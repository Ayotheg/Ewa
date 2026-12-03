(function () {
  var Mascot = window.EwaMascot;
  var Data = window.EwaData;
  var Voice = window.EwaVoice;
  var appEl = document.getElementById('app');

  // Visual onboarding steps that follow the live voice intro (Face Zones -> Budget -> Product Scan)
  var VISUAL_STEPS = [
    Data.QUESTIONS[1],
    Data.QUESTIONS[2],
    Data.QUESTIONS[3]
  ];

  var ANALYZING_STEPS = [
    'Reading your forehead, cheek & jawline zones...',
    'Checking scanned product ingredients...',
    'Building your gentle routine & glow streak...'
  ];

  var analyzingTimers = [];
  var voiceTimers = [];
  var toastTimer = null;
  var mediaStream = null;
  var lastStepKey = '';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isDesktopViewport() {
    if (window.matchMedia) {
      return window.matchMedia('(min-width: 860px)').matches;
    }
    return window.innerWidth >= 860;
  }

  var INITIAL_GREETING = "Hey there, I'm Ewà! What should I call you?";

  var USER_KEY = 'ewa_user';
  var LANG_KEY = 'ewa_lang';
  var DEMO_MODE = /[?&]demo=1/.test(window.location.search);

  var VOICE_LANGS = [
    { id: 'en', label: 'English', short: 'EN' },
    { id: 'pcm', label: 'Pidgin', short: 'PCM' },
    { id: 'yo', label: 'Yorùbá', short: 'YO' },
    { id: 'ig', label: 'Igbo', short: 'IG' },
    { id: 'ha', label: 'Hausa', short: 'HA' }
  ];

  var VOICE_COPY = {
    en: {
      ask_name: "Hey there, I'm Ewà! What should I call you?",
      ask_name_known: function (n) {
        return 'Hey ' + n + ", I'm Ewà! Let's get to know your skin. By midday, does it feel oily and shiny, dry and tight, oily just on your forehead, or mostly balanced?";
      },
      ask_name_retry: "Hehe, I didn't quite catch that — what first name should I call you?",
      ask_skin: function (n) {
        return 'Love that, ' + n + '! Now tell me about your skin — does it get oily and shiny, feel dry and tight, oily just on your forehead, or mostly balanced?';
      },
      skin_test: function (n) {
        return 'No wahala, ' + n + '! Around 12pm, touch your cheek and forehead. Does it feel slick all over, tight and dry, shiny only in the middle, or soft?';
      },
      ask_skin_retry: 'Tell me how your skin feels by midday — oily, dry, combination, or balanced? Or say not sure for a quick check.',
      handoff: function (n, skinLabel, concernText) {
        return 'Got it, ' + n + '! I saved your ' + skinLabel + ' skin profile' + concernText + ". Let's upload photos of your face next so I can analyze each zone.";
      },
      typeLink: 'Prefer typing? Tap here',
      continueLink: 'Continue to face check →',
      placeholderName: 'Type your name…',
      placeholderSkin: 'Describe your skin…',
      placeholderReply: 'Reply to Ewà…'
    },
    pcm: {
      ask_name: "How far! Na me be Ewà. Wetin I go call you?",
      ask_name_known: function (n) {
        return 'How far ' + n + '! Na me be Ewà. Make we sabi your skin well. For afternoon, your face dey shine with oil, dey dry and tight, oil just for forehead, or e dey normal?';
      },
      ask_name_retry: "Abeg I no hear dat one well — wetin be your first name?",
      ask_skin: function (n) {
        return 'Nice name, ' + n + '! Tell me how your skin dey behave — e dey oily and shiny, e dey dry and tight, na only forehead dey shine, or e just dey cool?';
      },
      skin_test: function (n) {
        return 'No wahala, ' + n + '! Around 12pm, touch your cheek and forehead. Everywhere dey oily, e dey dry, na only middle dey shine, or e soft?';
      },
      ask_skin_retry: 'Tell me how your skin dey feel by afternoon — oily, dry, combination, or balanced? Or talk say you no sure.',
      handoff: function (n, skinLabel, concernText) {
        return 'Sharp, ' + n + '! I don save your ' + skinLabel + ' skin profile' + concernText + '. Make we snap or upload your face photos next so I fit check each area.';
      },
      typeLink: 'You wan type? Press here',
      continueLink: 'Continue to face check →',
      placeholderName: 'Type your name…',
      placeholderSkin: 'Talk how your skin be…',
      placeholderReply: 'Reply Ewà…'
    },
    yo: {
      ask_name: 'Báwo ni! Orúkọ mi ni Ewà. Kí ni kí n pè ọ́?',
      ask_name_known: function (n) {
        return 'Báwo ni ' + n + '! Orúkọ mi ni Ewà. Jẹ́ ká mọ irú awọ rẹ. Ní ọ̀sán, ṣé ojú rẹ máa ń ní òróró, ṣé ó máa ń gbẹ, ṣé iwájú orí nìkan ló ń dán, tàbí ó rọ̀ dáadáa?';
      },
      ask_name_retry: 'Má bínú, mi ò gbọ́ dáadáa — kí ni orúkọ àkọ́kọ́ rẹ?',
      ask_skin: function (n) {
        return 'Orúkọ rẹ dùn, ' + n + '! Sọ fún mi nípa awọ rẹ — ṣé ó máa ń ní òróró, ó máa ń gbẹ, iwájú orí nìkan ló ń dán, tàbí ó wà ní ìwọ̀ntúnwọ̀nsì?';
      },
      skin_test: function (n) {
        return 'Kò sí ìṣòro, ' + n + '! Ní bí aago méjìlá ọ̀sán, fi ọwọ́ kan ẹ̀rẹ̀kẹ́ àti iwájú orí rẹ. Ṣé gbogbo rẹ̀ ní òróró, ó gbẹ, àárín nìkan ló ń dán, tàbí ó rọ̀?';
      },
      ask_skin_retry: 'Sọ bí awọ rẹ ṣe rí ní ọ̀sán — òróró (oily), gbígbẹ (dry), àdàpọ̀ (combination), tàbí ìwọ̀ntúnwọ̀nsì (balanced)?',
      handoff: function (n, skinLabel, concernText) {
        return 'Ó dára, ' + n + '! Mo ti tọ́jú àlàyé awọ ' + skinLabel + ' rẹ' + concernText + '. Jẹ́ ká fi fọ́tò ojú rẹ sílẹ̀ kí n lè yẹ apá kọ̀ọ̀kan wò.';
      },
      typeLink: 'Ṣé o fẹ́ kọ ọ́? Tẹ ibí',
      continueLink: 'Tẹ̀síwájú sí àyẹ̀wò ojú →',
      placeholderName: 'Kọ orúkọ rẹ…',
      placeholderSkin: 'Ṣàlàyé awọ rẹ…',
      placeholderReply: 'Dáhùn Ewà…'
    },
    ig: {
      ask_name: 'Nnọọ! Aha m bụ Ewà. Kedu aha m ga-akpọ gị?',
      ask_name_known: function (n) {
        return 'Nnọọ ' + n + '! Aha m bụ Ewà. Ka anyị mara ụdị akpụkpọ ahụ gị. N’ehihie, ihu gị ọ na-enwe mmanụ, ọ na-akpọ nkụ, ọ bụ naanị egedege ihu na-egbuke, ka ọ dị mma?';
      },
      ask_name_retry: 'Ndo, anụghị m nke ọma — kedu aha mbụ gị?',
      ask_skin: function (n) {
        return 'Aha gị mara mma, ' + n + '! Gwa m maka akpụkpọ ahụ gị — ọ na-enwe mmanụ, ọ na-akpọ nkụ, naanị egedege ihu na-enwe mmanụ, ka ọ dị mma?';
      },
      skin_test: function (n) {
        return 'Enweghị nsogbu, ' + n + '! N’ihe dịka elekere iri na abụọ ehihie, metụ ntị na egedege ihu gị aka. Ọ na-amị mmanụ ebe niile, ọ kpọrọ nkụ, naanị etiti, ka ọ dị nro?';
      },
      ask_skin_retry: 'Gwa m ka ihu gị si adị n’ehihie — oily, dry, combination, ma ọ bụ balanced? Ma ọ bụ kwuo na ị maghị.',
      handoff: function (n, skinLabel, concernText) {
        return 'Ọ dị mma, ' + n + '! Echekwala m profaịlụ akpụkpọ ' + skinLabel + ' gị' + concernText + '. Ka anyị bulite foto ihu gị ọzọ ka m nyochaa mpaghara nke ọ bụla.';
      },
      typeLink: 'Ị chọrọ ide ya? Pịa ebe a',
      continueLink: 'Gaa n’ihu na nyocha ihu →',
      placeholderName: 'Dee aha gị…',
      placeholderSkin: 'Kọwaa akpụkpọ ahụ gị…',
      placeholderReply: 'Zaa Ewà…'
    },
    ha: {
      ask_name: 'Sannu! Sunana Ewà. Ya zan kira ka ko ki?',
      ask_name_known: function (n) {
        return 'Sannu ' + n + '! Sunana Ewà. Bari mu san irin fatar jikinka. Da rana, fuskarka tana yin mai, tana bushewa, goshi kawai ke yin mai, ko tana daidai?';
      },
      ask_name_retry: 'Yi haƙuri, ban ji sosai ba — menene sunanka na farko?',
      ask_skin: function (n) {
        return 'Suna mai daɗi, ' + n + '! Faɗa mini game da fatarka — tana yin mai da sheƙi, tana bushewa, goshi kawai ke yin mai, ko tana daidai?';
      },
      skin_test: function (n) {
        return 'Ba matsala, ' + n + '! Wajen ƙarfe 12 na rana, taɓa kumatu da goshinka. Yana da mai ko’ina, ya bushe, tsakiya kawai ke sheƙi, ko yana da laushi?';
      },
      ask_skin_retry: 'Faɗa mini yadda fatarka take ji da rana — mai (oily), bushe (dry), haɗe (combination), ko daidai (balanced)?',
      handoff: function (n, skinLabel, concernText) {
        return 'Na gane, ' + n + '! Na ajiye bayanin fatarka ta ' + skinLabel + concernText + '. Bari mu ɗora hotunan fuskarka na gaba domin in duba kowane sashe.';
      },
      typeLink: 'Kana son rubutawa? Danna nan',
      continueLink: 'Ci gaba zuwa duba fuska →',
      placeholderName: 'Rubuta sunanka…',
      placeholderSkin: 'Bayyana fatarka…',
      placeholderReply: 'Amsa Ewà…'
    }
  };

  function getSavedLang() {
    try {
      var v = window.localStorage.getItem(LANG_KEY);
      if (v && VOICE_COPY[v]) return v;
    } catch (e) {}
    return 'en';
  }

  function saveLang(langId) {
    try {
      window.localStorage.setItem(LANG_KEY, langId);
    } catch (e) {}
  }

  function getCopy() {
    return VOICE_COPY[state.lang] || VOICE_COPY.en;
  }

  function getLangMeta(id) {
    for (var i = 0; i < VOICE_LANGS.length; i++) {
      if (VOICE_LANGS[i].id === id) return VOICE_LANGS[i];
    }
    return VOICE_LANGS[0];
  }

  function getSavedUser() {
    try {
      var raw = window.localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveUser(user) {
    try {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) { /* storage unavailable: keep in memory only */ }
  }

  function clearUser() {
    try {
      window.localStorage.removeItem(USER_KEY);
    } catch (e) { /* ignore */ }
  }

  var state = {
    // 'splash' | 'auth_welcome' | 'auth_form' | 'voice_intro' | 'quiz' | 'analyzing' | 'celebration' | 'home'
    screen: 'splash',
    splashLeaving: false,
    lang: getSavedLang(),
    langMenuOpen: false,
    user: getSavedUser(),
    auth: { mode: 'signup', name: '', email: '', password: '', error: '' },
    stepIndex: 0,
    voice: {
      phase: 'ask_name', // 'ask_name' | 'ask_skin' | 'skin_test' | 'handoff'
      bubbleState: 'speaking', // 'idle' | 'speaking' | 'listening' | 'thinking' | 'happy'
      paused: false,
      muted: false,
      listening: false,
      autoplayBlocked: false,
      keyboardOpen: false,
      statusNote: '',
      interimText: '',
      lastUserText: '',
      typedInput: '',
      currentPrompt: INITIAL_GREETING,
      revealedWords: 0,
      saved: {
        name: '',
        skinType: null,
        concerns: []
      }
    },
    answers: {
      name: '',
      skinFeel: null,
      concerns: [],
      zones: { forehead: null, cheeks: null, jawline: null },
      budget: null,
      product: { front: null, back: null, demoScanned: false }
    },
    profile: {
      name: 'Ayo',
      skinFeel: 'oily',
      concerns: [],
      budget: 'steady',
      zones: {
        forehead: Mascot.getZoneDemoPhoto('forehead'),
        cheeks: Mascot.getZoneDemoPhoto('cheeks'),
        jawline: Mascot.getZoneDemoPhoto('jawline')
      },
      product: { front: null, back: null, demoScanned: false },
      baseStreakDays: 6,
      todayDone: false,
      glowXp: 120
    },
    homeTab: 'overview', // 'overview' | 'skin' | 'products' | 'chat'
    productCategory: 'All',
    trackedProducts: Data.getInitialTrackedProducts(),
    aiOpen: false,
    aiListening: false,
    aiInput: '',
    aiMessages: [
      {
        role: 'assistant',
        text: "Hi! Tell me how your skin feels today, what you bought, or ask a question — I can update your Home screen directly.",
        badge: ''
      }
    ],
    activeCameraTarget: null,
    pendingUploadTarget: null,
    cameraError: '',
    analyzingProgress: 0,
    checkedSteps: {},
    tipIndex: 0,
    toast: '',
    modal: null, // null | 'profile' | 'scan' | 'face' | 'product_detail' | 'streak' | 'voice_settings'
    selectedProduct: null,
    yarnKeyDraft: '',
    yarnPersist: true,
    yarnSaving: false
  };

  function getCategoryToneClass(category) {
    if (category === 'Cleanser') return 'tone-cleanser';
    if (category === 'Moisturizer') return 'tone-moisturizer';
    if (category === 'Sunscreen') return 'tone-sunscreen';
    if (category === 'Treatment') return 'tone-treatment';
    return 'tone-cleanser';
  }

  function getCategoryIcon(category) {
    if (category === 'Cleanser') return 'droplet';
    if (category === 'Moisturizer') return 'smile_leaf';
    if (category === 'Sunscreen') return 'sun_drop';
    if (category === 'Treatment') return 'sparkles';
    return 'bottle';
  }

  function clearAnalyzingTimers() {
    for (var i = 0; i < analyzingTimers.length; i++) {
      clearTimeout(analyzingTimers[i]);
    }
    analyzingTimers = [];
  }

  function clearVoiceTimers() {
    for (var i = 0; i < voiceTimers.length; i++) {
      clearTimeout(voiceTimers[i]);
    }
    voiceTimers = [];
  }

  function stopAllAudio() {
    clearVoiceTimers();
    if (Voice) {
      Voice.stopSpeaking();
      Voice.stopListening();
    }
    state.voice.listening = false;
    state.aiListening = false;
  }

  function stopCameraStream() {
    if (mediaStream) {
      var tracks = mediaStream.getTracks();
      for (var i = 0; i < tracks.length; i++) {
        tracks[i].stop();
      }
      mediaStream = null;
    }
    state.activeCameraTarget = null;
  }

  function showToast(text) {
    if (toastTimer) clearTimeout(toastTimer);
    state.toast = text;
    renderToastOnly();
    toastTimer = setTimeout(function () {
      state.toast = '';
      renderToastOnly();
    }, 2600);
  }

  function renderToastOnly() {
    var existing = document.getElementById('ewa-live-toast');
    if (state.toast) {
      if (existing) {
        existing.textContent = state.toast;
      } else {
        var el = document.createElement('div');
        el.id = 'ewa-live-toast';
        el.className = 'live-toast';
        el.setAttribute('role', 'status');
        el.textContent = state.toast;
        appEl.appendChild(el);
      }
    } else if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  /* ---------------- In-Place Live Voice DOM Sync (smooth, zero flicker) ---------------- */

  var micPermissionGranted = false;
  if (navigator.permissions && navigator.permissions.query) {
    try {
      navigator.permissions.query({ name: 'microphone' }).then(function (status) {
        micPermissionGranted = status.state === 'granted';
        status.onchange = function () {
          micPermissionGranted = status.state === 'granted';
        };
      }).catch(function () {});
    } catch (e) {}
  }

  function getVoiceStatusLabel() {
    var v = state.voice;
    var ys = Voice && Voice.getStatus ? Voice.getStatus() : null;
    if (v.paused) return 'Paused · tap the glow to talk';
    if (v.autoplayBlocked) return 'Tap anywhere to hear Ewà';
    if (v.listening) return 'Listening…';
    if (v.bubbleState === 'thinking') return v.statusNote || 'Thinking…';
    if (v.bubbleState === 'speaking') {
      if (v.muted) return 'Ewà · muted';
      return ys && ys.yarngptActive ? 'Ewà is speaking · ' + ys.voice : 'Ewà is speaking';
    }
    if (v.phase === 'handoff') return 'Saved · opening face check';
    if (v.statusNote) return v.statusNote;
    return micPermissionGranted ? 'Speak anytime' : 'Tap the glow to speak';
  }

  function syncBubbleDom() {
    var root = document.querySelector('.live-voice-screen');
    if (root) {
      root.classList.toggle('is-speaking', state.voice.bubbleState === 'speaking');
      root.classList.toggle('is-listening', state.voice.bubbleState === 'listening');
      root.classList.toggle('is-thinking', state.voice.bubbleState === 'thinking');
      root.classList.toggle('is-happy', state.voice.bubbleState === 'happy');
      root.classList.toggle('is-paused', Boolean(state.voice.paused));
    }
    var svg = document.querySelector('.live-orb-btn .bubble-mascot');
    if (svg) {
      svg.setAttribute('class', 'bubble-mascot is-' + state.voice.bubbleState + ' is-live-orb');
    }
    var statusEl = document.getElementById('live-status-label');
    if (statusEl) {
      statusEl.textContent = getVoiceStatusLabel();
    }
    var words = document.querySelectorAll('#live-satoshi-text .live-word');
    for (var i = 0; i < words.length; i++) {
      words[i].classList.toggle('spoken', i < state.voice.revealedWords);
    }
    var echoEl = document.getElementById('live-user-echo');
    if (echoEl) {
      var echoText = state.voice.interimText || state.voice.lastUserText || '';
      echoEl.textContent = echoText ? '“' + echoText + '”' : '';
      echoEl.classList.toggle('visible', Boolean(echoText));
      echoEl.classList.toggle('interim', Boolean(state.voice.interimText));
    }
  }

  function startAutoListening() {
    if (state.screen !== 'voice_intro' || state.voice.paused || state.voice.phase === 'handoff') {
      return;
    }
    if (!Voice || !Voice.canListen) {
      state.voice.bubbleState = 'idle';
      state.voice.statusNote = 'Prefer typing? Tap the link above';
      syncBubbleDom();
      return;
    }

    state.voice.listening = true;
    state.voice.interimText = '';
    state.voice.statusNote = '';
    state.voice.bubbleState = 'listening';
    syncBubbleDom();

    Voice.listen({
      onInterim: function (chunk) {
        micPermissionGranted = true;
        if (state.screen !== 'voice_intro') return;
        state.voice.interimText = chunk;
        syncBubbleDom();
      },
      onError: function (err) {
        state.voice.listening = false;
        state.voice.interimText = '';
        state.voice.bubbleState = 'idle';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          micPermissionGranted = false;
          state.voice.statusNote = 'Mic blocked · type your reply instead';
        } else if (err === 'no-speech') {
          micPermissionGranted = true;
          state.voice.statusNote = 'Tap the glow when you’re ready';
        } else if (err !== 'aborted') {
          state.voice.statusNote = 'Tap the glow to try again';
        }
        syncBubbleDom();
      },
      onEnd: function (finalTranscript) {
        state.voice.listening = false;
        state.voice.interimText = '';
        if (state.screen !== 'voice_intro') return;
        if (finalTranscript) {
          micPermissionGranted = true;
          handleVoiceReply(finalTranscript);
        } else {
          state.voice.bubbleState = state.voice.phase === 'handoff' ? 'happy' : 'idle';
          syncBubbleDom();
        }
      }
    });
  }

  function speakEwaLine(text, afterMood) {
    if (!Voice) return;
    clearVoiceTimers();
    state.voice.currentPrompt = text;
    state.voice.revealedWords = 1;
    state.voice.statusNote = '';
    state.voice.bubbleState = 'speaking';
    syncBubbleDom();

    Voice.speak(text, {
      onLoading: function () {
        if (state.screen === 'voice_intro') {
          state.voice.bubbleState = 'thinking';
          state.voice.statusNote = 'Connecting Ewà’s voice…';
          syncBubbleDom();
        }
      },
      onPlaying: function () {
        if (state.screen === 'voice_intro') {
          state.voice.bubbleState = 'speaking';
          state.voice.statusNote = '';
          state.voice.autoplayBlocked = false;
          syncBubbleDom();
        }
      },
      onStart: function () {
        if (state.screen === 'voice_intro') {
          state.voice.autoplayBlocked = false;
          syncBubbleDom();
        }
      },
      onProgress: function (count) {
        if (state.screen === 'voice_intro') {
          state.voice.revealedWords = count;
          syncBubbleDom();
        }
      },
      onBlocked: function () {
        if (state.screen === 'voice_intro') {
          state.voice.autoplayBlocked = true;
          syncBubbleDom();
        }
      },
      onEnd: function () {
        if (state.screen !== 'voice_intro' || state.voice.paused) return;
        if (state.voice.phase === 'handoff') {
          state.voice.bubbleState = 'happy';
          syncBubbleDom();
          var handoffTimer = setTimeout(function () {
            if (state.screen === 'voice_intro' && state.voice.phase === 'handoff' && !state.voice.paused) {
              enterVisualOnboarding();
            }
          }, 1900);
          voiceTimers.push(handoffTimer);
        } else {
          state.voice.bubbleState = afterMood || 'idle';
          if (!micPermissionGranted) {
            // Avoid ambushing the user with a browser mic permission popup mid-flow
            state.voice.statusNote = 'Tap the glow to speak';
            syncBubbleDom();
            return;
          }
          syncBubbleDom();
          // Already granted mic permission -> hands-free auto-listen
          var listenTimer = setTimeout(function () {
            startAutoListening();
          }, 260);
          voiceTimers.push(listenTimer);
        }
      }
    });
  }

  /* ---------------- Voice Intro Conversation Engine ---------------- */

  function resetVoiceIntro() {
    clearAnalyzingTimers();
    stopAllAudio();
    stopCameraStream();
    state.screen = 'voice_intro';
    state.stepIndex = 0;
    state.modal = null;
    state.voice = {
      phase: 'ask_name',
      bubbleState: 'speaking',
      paused: false,
      muted: Voice ? Voice.isMuted() : false,
      listening: false,
      autoplayBlocked: false,
      keyboardOpen: false,
      statusNote: '',
      interimText: '',
      lastUserText: '',
      typedInput: '',
      currentPrompt: INITIAL_GREETING,
      revealedWords: 0,
      saved: { name: '', skinType: null, concerns: [] }
    };
    state.answers = {
      name: '',
      skinFeel: null,
      concerns: [],
      zones: { forehead: null, cheeks: null, jawline: null },
      budget: null,
      product: { front: null, back: null, demoScanned: false }
    };
    // If the user just signed up / logged in, Ewà already knows their name.
    var copy = getCopy();
    var knownName = state.user && state.user.name ? String(state.user.name).split(' ')[0] : '';
    var openingLine = copy.ask_name;
    state.voice.currentPrompt = openingLine;
    if (knownName) {
      state.voice.saved.name = knownName;
      state.answers.name = knownName;
      state.profile.name = knownName;
      state.voice.phase = 'ask_skin';
      openingLine = copy.ask_name_known(knownName);
      state.voice.currentPrompt = openingLine;
    }
    state.langMenuOpen = false;
    state.cameraError = '';
    state.analyzingProgress = 0;
    render();
    window.scrollTo(0, 0);
    speakEwaLine(openingLine, 'idle');
  }

  function getPromptForCurrentPhase() {
    var copy = getCopy();
    var v = state.voice;
    var userName = v.saved.name || 'friend';
    if (v.phase === 'ask_name') return copy.ask_name;
    if (v.phase === 'ask_skin') {
      return v.saved.name ? copy.ask_name_known(v.saved.name) : copy.ask_skin(userName);
    }
    if (v.phase === 'skin_test') return copy.skin_test(userName);
    if (v.phase === 'handoff') {
      var meta = Data.SKIN_META[v.saved.skinType] || Data.SKIN_META.oily;
      var concernText = v.saved.concerns.length
        ? ' (' + v.saved.concerns.join(', ').toLowerCase() + ')'
        : '';
      return copy.handoff(userName, meta.label, concernText);
    }
    return copy.ask_name;
  }

  function switchVoiceLanguage(langId) {
    if (!VOICE_COPY[langId]) return;
    state.lang = langId;
    state.langMenuOpen = false;
    saveLang(langId);
    if (state.screen === 'voice_intro') {
      stopAllAudio();
      state.voice.paused = false;
      state.voice.listening = false;
      var nextPrompt = getPromptForCurrentPhase();
      state.voice.currentPrompt = nextPrompt;
      state.voice.revealedWords = 1;
      render();
      speakEwaLine(nextPrompt, state.voice.phase === 'handoff' ? 'happy' : 'idle');
    } else {
      render();
    }
    showToast('Language: ' + getLangMeta(langId).label);
  }

  function mergeConcerns(list) {
    for (var i = 0; i < list.length; i++) {
      if (state.voice.saved.concerns.indexOf(list[i]) === -1) {
        state.voice.saved.concerns.push(list[i]);
      }
    }
    state.answers.concerns = state.voice.saved.concerns.slice();
    state.profile.concerns = state.voice.saved.concerns.slice();
  }

  function handleVoiceReply(rawText) {
    var text = String(rawText || '').trim();
    if (!text) return;

    if (Voice) {
      Voice.stopListening();
      Voice.stopSpeaking();
    }
    state.voice.listening = false;
    state.voice.paused = false;
    state.voice.autoplayBlocked = false;
    state.voice.interimText = '';
    state.voice.lastUserText = text;
    state.voice.typedInput = '';
    state.voice.bubbleState = 'thinking';
    render();

    var timer = setTimeout(function () {
      var copy = getCopy();
      var reply = '';
      var endMood = 'idle';

      if (state.voice.phase === 'ask_name') {
        var parsedName = Data.parseName(text);
        if (parsedName) {
          state.voice.saved.name = parsedName;
          state.answers.name = parsedName;
          state.profile.name = parsedName;
          state.aiMessages[0] = {
            role: 'assistant',
            text:
              'Hi ' +
              parsedName +
              '! Tell me how your skin feels today, what you bought, or ask a question — I can update your Home screen directly.',
            badge: ''
          };
          state.voice.phase = 'ask_skin';
          reply = copy.ask_skin(parsedName);
          endMood = 'idle';
        } else {
          reply = copy.ask_name_retry;
          endMood = 'idle';
        }
      } else if (state.voice.phase === 'ask_skin' || state.voice.phase === 'skin_test') {
        var parsedSkin = Data.parseSkinDescription(text);
        if (parsedSkin.concerns.length) {
          mergeConcerns(parsedSkin.concerns);
        }

        var skinType = parsedSkin.skinType;
        var low = text.toLowerCase();
        if (!skinType) {
          // Multilingual skin-type keywords (Pidgin, Yoruba, Igbo, Hausa)
          if (/ororo|òróró|mmanụ|mmanu|mai\b|sheki|sheƙi|dey shine|all over|slick|glossy/.test(low)) skinType = 'oily';
          else if (/adapọ|àdàpọ̀|egedege|iwaju|iwájú|goshi|haɗe|hade|middle|center|forehead|nose/.test(low)) skinType = 'combination';
          else if (/gbẹ|gbe|kpọrọ|kporo|nkụ|nku|bushe|stretch|rough|patch|dry|tight/.test(low)) skinType = 'dry';
          else if (/iwọntunwọnsi|ìwọ̀ntúnwọ̀nsì|dị mma|di mma|daidai|laushi|normal|dey cool|soft|comfort|smooth|calm/.test(low)) skinType = 'balanced';
        }

        var unsureReply = parsedSkin.unsure || /no sure|mi o mo|mi ò mọ̀|amaghị|amaghi|ban sani/.test(low);
        var userName = state.voice.saved.name || 'friend';
        if (skinType) {
          var meta = Data.SKIN_META[skinType] || Data.SKIN_META.oily;
          state.voice.saved.skinType = skinType;
          state.answers.skinFeel = skinType;
          state.profile.skinFeel = skinType;
          state.voice.phase = 'handoff';
          var concernText = state.voice.saved.concerns.length
            ? ' (' + state.voice.saved.concerns.join(', ').toLowerCase() + ')'
            : '';
          reply = copy.handoff(userName, meta.label, concernText);
          endMood = 'happy';
        } else if (unsureReply && state.voice.phase === 'ask_skin') {
          state.voice.phase = 'skin_test';
          reply = copy.skin_test(userName);
          endMood = 'idle';
        } else {
          reply = copy.ask_skin_retry;
          endMood = 'idle';
        }
      } else if (state.voice.phase === 'handoff') {
        enterVisualOnboarding();
        return;
      }

      state.voice.currentPrompt = reply;
      state.voice.revealedWords = 1;
      render();
      speakEwaLine(reply, endMood);
    }, 280);

    voiceTimers.push(timer);
  }

  function toggleVoiceHold() {
    if (state.voice.paused) {
      state.voice.paused = false;
      state.voice.autoplayBlocked = false;
      render();
      if (state.voice.phase === 'handoff') {
        enterVisualOnboarding();
      } else if (Voice && Voice.canListen) {
        startAutoListening();
      } else {
        speakEwaLine(state.voice.currentPrompt, 'idle');
      }
      return;
    }

    if (state.voice.listening) {
      if (Voice) Voice.stopListening();
      state.voice.listening = false;
      state.voice.paused = true;
      state.voice.bubbleState = 'idle';
      render();
      return;
    }

    if (state.voice.bubbleState === 'speaking') {
      stopAllAudio();
      state.voice.paused = true;
      state.voice.bubbleState = 'idle';
      render();
      return;
    }

    // Idle and not paused -> immediately start listening or replay
    if (Voice && Voice.canListen) {
      startAutoListening();
    } else {
      state.voice.paused = true;
      render();
    }
  }

  function enterVisualOnboarding() {
    stopAllAudio();
    stopCameraStream();
    state.screen = 'quiz';
    state.stepIndex = 0;
    state.cameraError = '';
    render();
    window.scrollTo(0, 0);
  }

  /* ---------------- Visual Onboarding Helpers ---------------- */

  function countZonesFilled() {
    var z = state.answers.zones;
    return (z.forehead ? 1 : 0) + (z.cheeks ? 1 : 0) + (z.jawline ? 1 : 0);
  }

  function hasProductInput() {
    var p = state.answers.product;
    return Boolean(p.front || p.back || p.demoScanned);
  }

  function isStepValid(question) {
    if (question.type === 'zones') {
      return countZonesFilled() > 0;
    }
    if (question.type === 'product_scan') {
      return hasProductInput();
    }
    return Boolean(state.answers[question.id]);
  }

  function commitOnboardingAnswers() {
    if (state.answers.name) {
      state.profile.name = state.answers.name;
    }
    state.profile.skinFeel = state.answers.skinFeel || state.profile.skinFeel || 'oily';
    state.profile.budget = state.answers.budget || state.profile.budget || 'steady';
    state.profile.concerns = state.answers.concerns.slice();
    state.profile.zones = {
      forehead: state.answers.zones.forehead || Mascot.getZoneDemoPhoto('forehead'),
      cheeks: state.answers.zones.cheeks || Mascot.getZoneDemoPhoto('cheeks'),
      jawline: state.answers.zones.jawline || Mascot.getZoneDemoPhoto('jawline')
    };
    state.profile.product = {
      front: state.answers.product.front || null,
      back: state.answers.product.back || null,
      demoScanned: Boolean(state.answers.product.demoScanned)
    };
    state.profile.baseStreakDays = 1;
    state.profile.todayDone = false;
    state.profile.glowXp = 50;
    state.checkedSteps = {};
    state.aiMessages = [
      {
        role: 'assistant',
        text:
          'Hi ' +
          state.profile.name +
          '! Your ' +
          (Data.SKIN_META[state.profile.skinFeel] || Data.SKIN_META.oily).label +
          ' skin plan is live. Tell me if anything changes or if you buy a new product — I will update Home right away.',
        badge: ''
      }
    ];
  }

  function startAnalyzing() {
    clearAnalyzingTimers();
    stopAllAudio();
    stopCameraStream();
    state.screen = 'analyzing';
    state.analyzingProgress = 0;
    render();
    window.scrollTo(0, 0);

    analyzingTimers.push(
      setTimeout(function () {
        state.analyzingProgress = 1;
        render();
      }, 460)
    );
    analyzingTimers.push(
      setTimeout(function () {
        state.analyzingProgress = 2;
        render();
      }, 980)
    );
    analyzingTimers.push(
      setTimeout(function () {
        state.analyzingProgress = 3;
        render();
      }, 1480)
    );
    analyzingTimers.push(
      setTimeout(function () {
        commitOnboardingAnswers();
        state.screen = 'celebration';
        render();
        window.scrollTo(0, 0);
        if (Voice) {
          Voice.speak(
            'Yay! Your routine is ready, ' + state.profile.name + '! Tap open my home to see your glow plan.'
          );
        }
      }, 1900)
    );
  }

  function advanceQuiz() {
    var q = VISUAL_STEPS[state.stepIndex];
    if (!isStepValid(q)) return;

    stopCameraStream();
    stopAllAudio();
    state.cameraError = '';
    if (state.stepIndex < VISUAL_STEPS.length - 1) {
      state.stepIndex += 1;
      render();
      window.scrollTo(0, 0);
    } else {
      startAnalyzing();
    }
  }

  function skipCurrentStep() {
    stopCameraStream();
    stopAllAudio();
    state.cameraError = '';
    if (state.stepIndex < VISUAL_STEPS.length - 1) {
      state.stepIndex += 1;
      render();
      window.scrollTo(0, 0);
    } else {
      startAnalyzing();
    }
  }

  function goBackQuiz() {
    stopCameraStream();
    stopAllAudio();
    state.cameraError = '';
    if (state.stepIndex > 0) {
      state.stepIndex -= 1;
      render();
      window.scrollTo(0, 0);
    } else {
      state.screen = 'voice_intro';
      state.voice.bubbleState = state.voice.phase === 'handoff' ? 'happy' : 'idle';
      render();
      window.scrollTo(0, 0);
    }
  }

  /* ---------------- Live Camera & File Upload ---------------- */

  function startCameraFor(targetId) {
    stopCameraStream();
    state.cameraError = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      state.cameraError =
        'Live camera is not available in this browser — use Upload or Fill sample photos below.';
      render();
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(function (stream) {
        mediaStream = stream;
        state.activeCameraTarget = targetId;
        render();

        var videoEl = document.getElementById('camera-video');
        if (videoEl) {
          videoEl.srcObject = stream;
          var playPromise = videoEl.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
          }
        }
      })
      .catch(function () {
        stopCameraStream();
        state.cameraError =
          'Camera permission was not granted — you can upload a photo or use sample photos below.';
        render();
      });
  }

  function assignPhotoToTarget(targetId, dataUrl) {
    if (targetId === 'forehead' || targetId === 'cheeks' || targetId === 'jawline') {
      state.answers.zones[targetId] = dataUrl;
    } else if (targetId === 'front' || targetId === 'back') {
      state.answers.product[targetId] = dataUrl;
    }
  }

  function snapCameraPhoto() {
    var targetId = state.activeCameraTarget;
    var videoEl = document.getElementById('camera-video');
    if (!targetId || !videoEl || !videoEl.videoWidth) return;

    var canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      assignPhotoToTarget(targetId, canvas.toDataURL('image/jpeg', 0.85));
    }
    stopCameraStream();
    render();
  }

  function handleFileUpload(file) {
    var targetId = state.pendingUploadTarget;
    state.pendingUploadTarget = null;
    if (!file || !targetId) return;

    var reader = new FileReader();
    reader.onload = function (evt) {
      if (evt.target && evt.target.result) {
        stopCameraStream();
        assignPhotoToTarget(targetId, evt.target.result);
        state.cameraError = '';
        render();
      }
    };
    reader.readAsDataURL(file);
  }

  /* ---------------- Product Tracking & Live AI Patching ---------------- */

  function isProductTracked(productId) {
    for (var i = 0; i < state.trackedProducts.length; i++) {
      if (state.trackedProducts[i].id === productId) return true;
    }
    return false;
  }

  function addTrackedProduct(item) {
    if (isProductTracked(item.id)) return false;
    state.trackedProducts.unshift({
      id: item.id,
      category: item.category,
      name: item.name,
      daysUsed: item.daysUsed || 1,
      targetDays: item.targetDays || 30,
      status: item.status || 'Day 1 tracking',
      statusTone: item.statusTone || 'calm',
      usedToday: Boolean(item.usedToday)
    });
    return true;
  }

  function logProductUsage(productId) {
    for (var i = 0; i < state.trackedProducts.length; i++) {
      var tp = state.trackedProducts[i];
      if (tp.id === productId && !tp.usedToday) {
        tp.daysUsed = Math.min(tp.targetDays, tp.daysUsed + 1);
        tp.usedToday = true;
        state.profile.glowXp += 10;
        if (tp.statusTone === 'calm' && tp.daysUsed >= 14) {
          tp.status = 'Steady use';
        }
        return tp.name;
      }
    }
    return '';
  }

  function applyAiPatch(patch) {
    if (!patch) return;

    if (patch.name) {
      state.profile.name = patch.name;
    }
    if (patch.skinFeel) {
      state.profile.skinFeel = patch.skinFeel;
    }
    if (patch.budget) {
      state.profile.budget = patch.budget;
    }
    if (patch.markTodayDone) {
      var dashNow = Data.buildDashboardData(state.profile);
      for (var i = 0; i < dashNow.routineSteps.length; i++) {
        state.checkedSteps[dashNow.routineSteps[i].id] = true;
      }
      if (!state.profile.todayDone) {
        state.profile.glowXp += 25;
      }
      state.profile.todayDone = true;
    }
    if (patch.addProduct) {
      addTrackedProduct(patch.addProduct);
    }
    if (patch.logProductKeyword) {
      var kw = patch.logProductKeyword;
      for (var j = 0; j < state.trackedProducts.length; j++) {
        var tp = state.trackedProducts[j];
        if (
          tp.category.toLowerCase().indexOf(kw) !== -1 ||
          tp.name.toLowerCase().indexOf(kw) !== -1
        ) {
          logProductUsage(tp.id);
          break;
        }
      }
    }
    if (patch.pauseProductKeyword) {
      var pkw = patch.pauseProductKeyword;
      for (var k = 0; k < state.trackedProducts.length; k++) {
        var p = state.trackedProducts[k];
        if (
          p.category.toLowerCase().indexOf(pkw) !== -1 ||
          p.name.toLowerCase().indexOf(pkw) !== -1
        ) {
          p.status = 'Paused · may irritate';
          p.statusTone = 'watch';
          break;
        }
      }
    }
    if (patch.homeTab) {
      state.homeTab = patch.homeTab;
    }
  }

  function submitAiPrompt(rawText) {
    var text = (rawText || '').trim();
    if (!text) return;

    var dash = Data.buildDashboardData(state.profile);
    state.aiMessages.push({ role: 'user', text: text, badge: '' });
    var result = Data.processAiChat(text, state, dash);
    applyAiPatch(result.patch);
    state.aiMessages.push({
      role: 'assistant',
      text: result.reply,
      badge: result.badge || ''
    });
    state.aiInput = '';
    render();

    if (result.badge) {
      showToast(result.badge);
    }

    var msgsEl = document.getElementById('ai-messages');
    if (msgsEl) {
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
    var inputEl = document.getElementById('ai-chat-input');
    if (inputEl) {
      inputEl.focus();
    }
  }

  function toggleHomeAiMic() {
    if (state.aiListening) {
      if (Voice) Voice.stopListening();
      state.aiListening = false;
      render();
      return;
    }
    if (!Voice || !Voice.canListen) {
      showToast('Mic not available in this browser — type a message below!');
      return;
    }
    state.aiListening = true;
    render();
    Voice.listen({
      onError: function () {
        state.aiListening = false;
        render();
        showToast('Could not capture audio — try typing instead.');
      },
      onEnd: function (transcript) {
        state.aiListening = false;
        if (transcript) {
          submitAiPrompt(transcript);
        } else {
          render();
        }
      }
    });
  }

  /* ---------------- Screen 1: Gemini Live Pink Voice Intro ---------------- */

  /* ---------------- Splash (Duolingo-style pink brand screen) ---------------- */

  var splashTimers = [];

  function clearSplashTimers() {
    for (var i = 0; i < splashTimers.length; i++) clearTimeout(splashTimers[i]);
    splashTimers = [];
  }

  function leaveSplash() {
    if (state.screen !== 'splash' || state.splashLeaving) return;
    clearSplashTimers();
    state.splashLeaving = true;
    var root = document.querySelector('.splash-screen');
    if (root) root.classList.add('is-leaving');
    splashTimers.push(setTimeout(function () {
      state.splashLeaving = false;
      state.screen = state.user ? 'home' : 'auth_welcome';
      if (state.user && state.user.name) state.profile.name = String(state.user.name).split(' ')[0];
      render();
      window.scrollTo(0, 0);
    }, 560));
  }

  function scheduleSplash() {
    clearSplashTimers();
    splashTimers.push(setTimeout(leaveSplash, DEMO_MODE ? 500 : 1700));
  }

  function renderSplash() {
    return (
      '<section class="splash-screen" data-action="splash-skip" aria-label="Ewà">' +
        '<div class="splash-mascot">' + Mascot.renderGlowForm('iri', 'happy', 156, '', 'pink') + '</div>' +
        '<span class="splash-wordmark ewa-wordmark">ewà</span>' +
      '</section>'
    );
  }

  /* ---------------- Auth: Welcome + Create account / Log in ---------------- */

  function renderAuthWelcome() {
    return (
      '<section class="auth-screen auth-welcome" aria-label="Welcome to Ewà">' +
        '<div class="auth-brand-panel" aria-hidden="true">' +
          '<div class="auth-brand-inner">' +
            Mascot.renderGlowForm('iri', 'happy', 188, '', 'pink') +
            '<p class="auth-brand-quote">Skincare shouldn’t be confusing.</p>' +
            '<p class="auth-brand-sub">Everyone deserves to understand their skin. “Ewà” means beauty in Yoruba.</p>' +
          '</div>' +
        '</div>' +
        '<div class="auth-main">' +
          '<div class="auth-welcome-hero">' +
            '<div class="auth-hero-mascot">' +
              '<span class="auth-sparkle s1"></span><span class="auth-sparkle s2"></span><span class="auth-sparkle s3"></span>' +
              Mascot.renderGlowForm('iri', 'happy', 148, '', 'light') +
            '</div>' +
            '<h1 class="auth-title">Skincare shouldn’t<br/>be confusing.</h1>' +
            '<p class="auth-sub">Everyone deserves to understand their skin. Learn yours in 2 minutes and build a simple routine that sticks.</p>' +
          '</div>' +
          '<div class="auth-actions">' +
            '<button type="button" class="duo-btn primary" data-action="auth-go" data-mode="signup">Get started</button>' +
            '<button type="button" class="duo-btn ghost" data-action="auth-go" data-mode="login">I already have an account</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderAuthForm() {
    var a = state.auth;
    var isSignup = a.mode === 'signup';
    return (
      '<section class="auth-screen auth-form-screen" aria-label="' + (isSignup ? 'Create your account' : 'Log in') + '">' +
        '<div class="auth-brand-panel" aria-hidden="true">' +
          '<div class="auth-brand-inner">' +
            Mascot.renderGlowForm('sola', 'idle', 188, '', 'pink') +
            '<p class="auth-brand-quote">Your skin. Your pace. Your glow.</p>' +
            '<p class="auth-brand-sub">Simple daily steps tailored for your skin type and budget.</p>' +
          '</div>' +
        '</div>' +
        '<div class="auth-main">' +
          '<header class="auth-topbar">' +
            '<button type="button" class="icon-btn-plain" data-action="auth-back" aria-label="Back">' + Mascot.renderIcon('x', 24) + '</button>' +
            '<button type="button" class="auth-switch" data-action="auth-go" data-mode="' + (isSignup ? 'login' : 'signup') + '">' +
              (isSignup ? 'Log in' : 'Sign up') +
            '</button>' +
          '</header>' +
          '<form id="auth-form" class="auth-form" novalidate>' +
            '<h1 class="auth-form-title">' + (isSignup ? 'Create your profile' : 'Welcome back!') + '</h1>' +
            (isSignup
              ? '<input id="auth-name" class="auth-input" type="text" placeholder="First name" autocomplete="given-name" value="' + escapeHtml(a.name) + '" />'
              : '') +
            '<input id="auth-email" class="auth-input" type="email" placeholder="Email" autocomplete="email" value="' + escapeHtml(a.email) + '" />' +
            '<input id="auth-password" class="auth-input" type="password" placeholder="Password" autocomplete="' + (isSignup ? 'new-password' : 'current-password') + '" value="' + escapeHtml(a.password) + '" />' +
            (a.error ? '<p class="auth-error" role="alert">' + escapeHtml(a.error) + '</p>' : '') +
            '<button type="submit" class="duo-btn primary">' + (isSignup ? 'Create account' : 'Log in') + '</button>' +
            '<div class="auth-divider"><span>or</span></div>' +
            '<button type="button" class="duo-btn ghost" data-action="auth-google">' +
              '<span class="g-dot" aria-hidden="true">G</span><span>Continue with Google</span>' +
            '</button>' +
            '<p class="auth-legal">By continuing you agree to Ewà’s Terms and Privacy Policy. Ewà uses AI and may not be 100% accurate.</p>' +
          '</form>' +
        '</div>' +
      '</section>'
    );
  }

  function completeAuth(name, email) {
    var first = String(name || '').trim().split(/\s+/)[0];
    state.user = { name: first || 'Friend', email: email || '' };
    saveUser(state.user);
    state.profile.name = state.user.name;
    state.auth = { mode: 'signup', name: '', email: '', password: '', error: '' };
    resetVoiceIntro();
  }

  function submitAuth() {
    var a = state.auth;
    var email = String(a.email || '').trim();
    if (a.mode === 'signup' && !String(a.name || '').trim()) {
      a.error = 'What should Ewà call you?';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      a.error = 'Please enter a valid email.';
    } else if (String(a.password || '').length < 6) {
      a.error = 'Password needs at least 6 characters.';
    } else {
      a.error = '';
    }
    if (a.error) {
      render();
      return;
    }
    var name = a.mode === 'signup' ? a.name : email.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
    name = name.trim() ? name.trim().charAt(0).toUpperCase() + name.trim().slice(1) : 'Friend';
    completeAuth(name, email);
  }

  /* ---------------- Pixie Dust particle engine (onboarding) ---------------- */

  var pixie = { raf: 0, canvas: null, ctx: null, w: 0, h: 0, dpr: 1, particles: [], t: 0 };

  function makeParticle(w, h, fresh) {
    var cx = w / 2;
    var cy = h * 0.62;
    var ang = Math.random() * Math.PI * 2;
    var dist = fresh ? 40 + Math.random() * Math.min(w, h) * 0.45 : 60 + Math.random() * 40;
    return {
      x: cx + Math.cos(ang) * dist,
      y: cy + Math.sin(ang) * dist,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.15 - Math.random() * 0.35,
      r: 0.6 + Math.random() * 2.2,
      life: fresh ? Math.random() : 0,
      speed: 0.002 + Math.random() * 0.004,
      hue: Math.random() < 0.55 ? 'w' : Math.random() < 0.5 ? 'p' : 'g',
      tw: Math.random() * Math.PI * 2
    };
  }

  function sizePixieCanvas() {
    var c = pixie.canvas;
    if (!c) return;
    var rect = c.getBoundingClientRect();
    pixie.dpr = Math.min(window.devicePixelRatio || 1, 2);
    pixie.w = rect.width;
    pixie.h = rect.height;
    c.width = Math.round(rect.width * pixie.dpr);
    c.height = Math.round(rect.height * pixie.dpr);
    pixie.ctx = c.getContext('2d');
    pixie.ctx.setTransform(pixie.dpr, 0, 0, pixie.dpr, 0, 0);
  }

  function pixieFrame() {
    pixie.raf = 0;
    if (state.screen !== 'voice_intro') return;
    var c = document.getElementById('pixie-canvas');
    if (!c) {
      pixie.raf = requestAnimationFrame(pixieFrame);
      return;
    }
    if (c !== pixie.canvas) {
      pixie.canvas = c;
      sizePixieCanvas();
    }
    var ctx = pixie.ctx;
    var w = pixie.w;
    var h = pixie.h;
    if (!ctx || !w || !h) {
      pixie.raf = requestAnimationFrame(pixieFrame);
      return;
    }
    var target = Math.max(40, Math.min(110, Math.round(w / 6)));
    while (pixie.particles.length < target) pixie.particles.push(makeParticle(w, h, true));

    var mood = state.voice.paused ? 'paused' : state.voice.bubbleState;
    var energy = mood === 'speaking' ? 2.2 : mood === 'listening' ? 1.3 : mood === 'happy' ? 2.8 : mood === 'paused' ? 0.35 : 1;
    var cx = w / 2;
    var cy = h * 0.62;
    pixie.t += 0.016;

    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < pixie.particles.length; i++) {
      var p = pixie.particles[i];
      var dx = p.x - cx;
      var dy = p.y - cy;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (mood === 'listening') {
        // gently drawn toward the orb, like it's breathing your words in
        p.vx -= (dx / d) * 0.012;
        p.vy -= (dy / d) * 0.012;
      } else if (mood === 'thinking') {
        // orbit
        p.vx += (-dy / d) * 0.02;
        p.vy += (dx / d) * 0.02;
      } else {
        // float upward and outward
        p.vx += (dx / d) * 0.004 * energy + Math.sin(pixie.t + p.tw) * 0.004;
        p.vy -= 0.003 * energy;
      }
      p.vx *= 0.97;
      p.vy *= 0.97;
      p.x += p.vx * energy;
      p.y += p.vy * energy;
      p.life += p.speed * energy;
      if (p.life >= 1 || p.y < -10 || p.x < -10 || p.x > w + 10 || p.y > h + 10 || (mood === 'listening' && d < 30)) {
        pixie.particles[i] = makeParticle(w, h, false);
        continue;
      }
      var alpha = Math.sin(p.life * Math.PI) * (0.55 + 0.45 * Math.sin(pixie.t * 4 + p.tw));
      if (alpha <= 0) continue;
      var color = p.hue === 'w' ? '255,255,255' : p.hue === 'p' ? '255,92,151' : '255,214,232';
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + color + ',' + alpha.toFixed(3) + ')';
      ctx.shadowColor = 'rgba(255,92,151,' + (alpha * 0.8).toFixed(3) + ')';
      ctx.shadowBlur = 8;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.r > 2) {
        // little 4-point twinkle on the bigger flecks
        ctx.strokeStyle = 'rgba(255,255,255,' + (alpha * 0.7).toFixed(3) + ')';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x - p.r * 2.4, p.y);
        ctx.lineTo(p.x + p.r * 2.4, p.y);
        ctx.moveTo(p.x, p.y - p.r * 2.4);
        ctx.lineTo(p.x, p.y + p.r * 2.4);
        ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;
    pixie.raf = requestAnimationFrame(pixieFrame);
  }

  function startPixie() {
    if (pixie.raf) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    pixie.canvas = null;
    pixie.raf = requestAnimationFrame(pixieFrame);
  }

  window.addEventListener('resize', function () {
    if (pixie.canvas) sizePixieCanvas();
  });

  /* ---------------- Pixie Dust AI Onboarding (no bottom buttons) ---------------- */

  function renderVoiceIntro() {
    var v = state.voice;
    var saved = v.saved;

    // Word-by-word Satoshi transcription at the top
    var words = String(v.currentPrompt || '').trim().split(/\s+/).filter(Boolean);
    var transcriptHtml = '';
    for (var w = 0; w < words.length; w++) {
      transcriptHtml +=
        '<span class="live-word' + (w < v.revealedWords ? ' spoken' : '') + '" style="--wi:' + (w % 12) + '">' +
          escapeHtml(words[w]) +
        '</span> ';
    }

    var savedHtml = '';
    if (saved.name) {
      savedHtml += '<span class="live-saved-pill">' + Mascot.renderIcon('check', 12) + '<span>' + escapeHtml(saved.name) + '</span></span>';
    }
    if (saved.skinType && Data.SKIN_META[saved.skinType]) {
      savedHtml += '<span class="live-saved-pill pink">' + Mascot.renderIcon('sparkles', 12) + '<span>' + Data.SKIN_META[saved.skinType].label + ' skin</span></span>';
    }
    for (var c = 0; c < saved.concerns.length; c++) {
      savedHtml += '<span class="live-saved-pill">' + escapeHtml(saved.concerns[c]) + '</span>';
    }

    var echoText = v.interimText || v.lastUserText || '';
    var copy = getCopy();
    var currentLang = getLangMeta(state.lang);
    var placeholder =
      v.phase === 'ask_name' ? copy.placeholderName : v.phase === 'ask_skin' ? copy.placeholderSkin : copy.placeholderReply;

    var langMenuHtml = '';
    if (state.langMenuOpen) {
      var items = '';
      for (var li = 0; li < VOICE_LANGS.length; li++) {
        var lg = VOICE_LANGS[li];
        var isSel = lg.id === state.lang;
        items +=
          '<button type="button" class="pixie-lang-opt' + (isSel ? ' active' : '') + '" data-action="set-lang" data-lang="' + lg.id + '" role="menuitemradio" aria-checked="' + (isSel ? 'true' : 'false') + '">' +
            '<span>' + escapeHtml(lg.label) + '</span>' +
            (isSel ? Mascot.renderIcon('check', 15) : '') +
          '</button>';
      }
      langMenuHtml = '<div class="pixie-lang-menu" role="menu" data-stop-prop="true">' + items + '</div>';
    }

    var screenClasses = 'live-voice-screen pixie-screen is-' + v.bubbleState + (v.paused ? ' is-paused' : '');

    return (
      '<section class="' + screenClasses + '" data-action="live-stage-tap" aria-label="Ewà voice check-in">' +
        '<svg class="pixie-defs" width="0" height="0" aria-hidden="true" focusable="false">' +
          '<filter id="pixie-water" x="-20%" y="-20%" width="140%" height="140%">' +
            '<feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves="2" seed="7" result="noise">' +
              '<animate attributeName="baseFrequency" dur="14s" values="0.011 0.016;0.016 0.011;0.011 0.016" repeatCount="indefinite"/>' +
            '</feTurbulence>' +
            '<feDisplacementMap in="SourceGraphic" in2="noise" scale="38" xChannelSelector="R" yChannelSelector="G"/>' +
          '</filter>' +
        '</svg>' +

        '<div class="pixie-bg" aria-hidden="true"><span class="pixie-mist m1"></span><span class="pixie-mist m2"></span></div>' +
        '<canvas id="pixie-canvas" class="pixie-canvas" aria-hidden="true"></canvas>' +

        '<div class="pixie-shell">' +
          '<header class="pixie-topbar">' +
            '<button type="button" class="pixie-glass-btn" data-action="open-home" aria-label="Skip and go to Home">' +
              Mascot.renderIcon('x', 20) +
            '</button>' +
            '<div class="pixie-lang-wrap" data-stop-prop="true">' +
              '<button type="button" class="pixie-lang-pill' + (state.langMenuOpen ? ' open' : '') + '" data-action="toggle-lang-menu" aria-haspopup="menu" aria-expanded="' + (state.langMenuOpen ? 'true' : 'false') + '">' +
                '<span>' + escapeHtml(currentLang.label) + '</span>' +
                Mascot.renderIcon('chevron', 14) +
              '</button>' +
              langMenuHtml +
            '</div>' +
            '<div class="pixie-top-right">' +
              '<button type="button" class="pixie-glass-btn" data-action="open-modal" data-modal="voice_settings" aria-label="Voice settings">' +
                Mascot.renderIcon('sliders', 18) +
              '</button>' +
              '<button type="button" class="pixie-glass-btn' + (v.muted ? ' muted' : '') + '" data-action="toggle-mute" aria-label="' + (v.muted ? 'Unmute voice' : 'Mute voice') + '">' +
                Mascot.renderIcon(v.muted ? 'mute' : 'volume', 18) +
              '</button>' +
            '</div>' +
          '</header>' +

          '<div class="pixie-transcript-zone">' +
            '<div class="live-status-row">' +
              '<span class="live-status-dot" aria-hidden="true"></span>' +
              '<span id="live-status-label" class="live-status-label">' + escapeHtml(getVoiceStatusLabel()) + '</span>' +
            '</div>' +
            '<p id="live-satoshi-text" class="live-satoshi-text" aria-live="polite">' + transcriptHtml + '</p>' +
            '<p id="live-user-echo" class="live-user-echo' + (echoText ? ' visible' : '') + (v.interimText ? ' interim' : '') + '">' +
              (echoText ? '“' + escapeHtml(echoText) + '”' : '') +
            '</p>' +
            (savedHtml ? '<div class="live-saved-row">' + savedHtml + '</div>' : '') +

            (v.keyboardOpen
              ? '<form class="pixie-type-form" id="voice-chat-form" data-stop-prop="true">' +
                  '<input type="text" id="voice-text-input" class="pixie-type-input" placeholder="' + placeholder + '" value="' + escapeHtml(v.typedInput) + '" autocomplete="off" />' +
                  '<button type="submit" class="pixie-type-send" aria-label="Send reply">' + Mascot.renderIcon('arrow_right', 18) + '</button>' +
                '</form>'
              : v.phase === 'handoff'
                ? '<button type="button" class="pixie-text-link" data-action="enter-visual-onboarding">' + escapeHtml(copy.continueLink) + '</button>'
                : '<button type="button" class="pixie-text-link" data-action="toggle-live-keyboard">' + escapeHtml(copy.typeLink) + '</button>') +
          '</div>' +

          '<div class="pixie-orb-zone">' +
            '<button type="button" class="pixie-orb-btn" data-action="pixie-tap" aria-label="' + (v.paused ? 'Resume talking with Ewà' : 'Pause Ewà') + '">' +
              '<span class="pixie-ring r1" aria-hidden="true"></span>' +
              '<span class="pixie-ring r2" aria-hidden="true"></span>' +
              '<span class="pixie-orb" aria-hidden="true">' +
                '<span class="pixie-liquid">' +
                  '<span class="pl b1"></span><span class="pl b2"></span><span class="pl b3"></span><span class="pl b4"></span>' +
                '</span>' +
                '<span class="pixie-gloss"></span>' +
                '<span class="pixie-rim"></span>' +
              '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /* ---------------- Visual Duolingo-Style Onboarding Steps ---------------- */

  function renderCaptureBox(opts) {
    var id = opts.id;
    var title = opts.title;
    var hint = opts.hint;
    var photoUrl = opts.photoUrl;
    var badgeTone = opts.tone || 'pink';
    var isCameraHere = state.activeCameraTarget === id;

    if (isCameraHere) {
      return (
        '<div class="capture-box camera-on">' +
          '<div class="capture-box-head">' +
            '<div class="capture-box-meta">' +
              '<div>' +
                '<span class="capture-title">' + title + '</span>' +
                '<span class="capture-hint">' + hint + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="camera-frame">' +
            '<video id="camera-video" class="camera-video" autoplay playsinline muted></video>' +
            '<div class="camera-guide" aria-hidden="true"></div>' +
          '</div>' +
          '<div class="capture-actions">' +
            '<button type="button" class="duo-btn primary sm" data-action="snap-photo">' +
              Mascot.renderIcon('camera', 16) +
              '<span>Snap Photo</span>' +
            '</button>' +
            '<button type="button" class="duo-btn soft sm" data-action="cancel-camera">' +
              '<span>Cancel</span>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (photoUrl) {
      return (
        '<div class="capture-box filled">' +
          '<div class="capture-box-head">' +
            '<div class="capture-box-meta">' +
              '<img class="capture-thumb" src="' + photoUrl + '" alt="' + title + ' preview" />' +
              '<div>' +
                '<span class="capture-title">' + title + '</span>' +
                '<span class="capture-hint">' + hint + '</span>' +
              '</div>' +
            '</div>' +
            '<span class="capture-badge">' + Mascot.renderIcon('check', 12) + '<span>Added</span></span>' +
          '</div>' +
          '<div class="capture-actions">' +
            '<button type="button" class="duo-btn soft sm" data-action="start-camera" data-target="' + id + '">' +
              Mascot.renderIcon('camera', 15) +
              '<span>Retake</span>' +
            '</button>' +
            '<button type="button" class="duo-btn soft sm" data-action="trigger-upload" data-target="' + id + '">' +
              Mascot.renderIcon('upload', 15) +
              '<span>Upload</span>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="capture-box">' +
        '<div class="capture-box-head">' +
          '<div class="capture-box-meta">' +
            '<span class="zone-icon-chip ' + badgeTone + '" aria-hidden="true">' +
              Mascot.renderIcon(opts.icon || 'camera', 18) +
            '</span>' +
            '<div>' +
              '<span class="capture-title">' + title + '</span>' +
              '<span class="capture-hint">' + hint + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="capture-actions">' +
          '<button type="button" class="duo-btn primary sm" data-action="start-camera" data-target="' + id + '">' +
            Mascot.renderIcon('camera', 15) +
            '<span>Snap live</span>' +
          '</button>' +
          '<button type="button" class="duo-btn soft sm" data-action="trigger-upload" data-target="' + id + '">' +
            Mascot.renderIcon('upload', 15) +
            '<span>Upload</span>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderQuiz() {
    var q = VISUAL_STEPS[state.stepIndex];
    var total = VISUAL_STEPS.length;
    var pct = Math.round(((state.stepIndex + 1) / total) * 100);
    var valid = isStepValid(q);
    var stepKey = 'quiz:' + state.stepIndex;
    var shouldPopBubble = lastStepKey !== stepKey;
    var userName = state.answers.name || state.profile.name || 'friend';

    var bodyControlHtml = '';
    if (q.type === 'zones') {
      var zoneTones = ['pink', 'peach', 'mint'];
      var boxesHtml = '';
      for (var zIdx = 0; zIdx < q.zones.length; zIdx++) {
        var zone = q.zones[zIdx];
        boxesHtml += renderCaptureBox({
          id: zone.id,
          title: zone.label,
          hint: zone.hint,
          photoUrl: state.answers.zones[zone.id],
          tone: zoneTones[zIdx % zoneTones.length],
          icon: 'face_check'
        });
      }
      bodyControlHtml =
        '<input type="file" id="ewa-file-input" accept="image/*" hidden />' +
        (state.cameraError ? '<div class="camera-error-note" role="alert">' + state.cameraError + '</div>' : '') +
        '<div class="capture-boxes">' + boxesHtml + '</div>' +
        '<div class="demo-fill-row">' +
          '<span class="demo-count-note">' + countZonesFilled() + ' / 3 face zones added</span>' +
          '<button type="button" class="link-quiet pink-link" data-action="fill-demo-zones">' +
            Mascot.renderIcon('image', 15) +
            '<span>Fill sample photos</span>' +
          '</button>' +
        '</div>';
    } else if (q.type === 'product_scan') {
      var prod = state.answers.product;
      var scanPreviewHtml = '';
      if (hasProductInput()) {
        scanPreviewHtml =
          '<div class="scan-preview-result">' +
            '<p class="scan-preview-title">Quick ingredient check</p>' +
            '<ul class="scan-preview-list">' +
              '<li>• Cocoa Butter — may clog pores on oily zones</li>' +
              '<li>• Added Fragrance — may irritate sensitive areas</li>' +
            '</ul>' +
          '</div>';
      }

      bodyControlHtml =
        '<input type="file" id="ewa-file-input" accept="image/*" hidden />' +
        (state.cameraError ? '<div class="camera-error-note" role="alert">' + state.cameraError + '</div>' : '') +
        '<div class="capture-boxes">' +
          renderCaptureBox({
            id: 'front',
            title: 'Front of product',
            hint: 'Shows product name & brand',
            photoUrl: prod.front,
            tone: 'pink',
            icon: 'bottle'
          }) +
          renderCaptureBox({
            id: 'back',
            title: 'Back / Ingredients label',
            hint: 'Lets Ewà check pore-cloggers & irritants',
            photoUrl: prod.back,
            tone: 'gold',
            icon: 'scan'
          }) +
        '</div>' +
        '<div class="demo-fill-row">' +
          '<span class="demo-count-note">Non-diagnostic ingredient read</span>' +
          '<button type="button" class="link-quiet pink-link" data-action="fill-demo-product">' +
            Mascot.renderIcon('scan', 15) +
            '<span>Try sample product scan</span>' +
          '</button>' +
        '</div>' +
        scanPreviewHtml;
    } else {
      var selectedVal = state.answers[q.id];
      var optionsHtml = '<div class="options-stack">';
      for (var i = 0; i < q.options.length; i++) {
        var opt = q.options[i];
        var isSelected = selectedVal === opt.id;
        optionsHtml +=
          '<button type="button" class="option-card' +
          (isSelected ? ' selected' : '') +
          '" data-action="select-option" data-option-id="' +
          opt.id +
          '" aria-pressed="' +
          (isSelected ? 'true' : 'false') +
          '">' +
            '<span class="option-icon-wrap">' + Mascot.renderIcon(opt.icon, 20) + '</span>' +
            '<span class="option-copy">' +
              '<span class="option-label">' + opt.label + '</span>' +
              '<span class="option-hint">' + opt.hint + '</span>' +
            '</span>' +
            '<span class="option-check" aria-hidden="true">' +
              (isSelected ? Mascot.renderIcon('check', 13) : '') +
            '</span>' +
          '</button>';
      }
      optionsHtml += '</div>';
      bodyControlHtml = optionsHtml;
    }

    var ctaLabel = state.stepIndex === total - 1 ? 'Build my routine' : 'Continue';
    var showSkip = q.type === 'zones' || q.type === 'product_scan';
    var skipLabel = q.type === 'zones' ? 'Skip face photos for now' : 'Skip product scan for now';
    var bubbleMood = valid ? 'happy' : q.mood === 'camera' ? 'listening' : 'idle';
    var quizCharacter =
      q.type === 'zones' || q.type === 'product_scan'
        ? 'kora'
        : q.id === 'budget'
        ? 'sola'
        : 'iri';
    var contextChip =
      state.answers.skinFeel && Data.SKIN_META[state.answers.skinFeel]
        ? escapeHtml(userName) + ' · ' + Data.SKIN_META[state.answers.skinFeel].label + ' skin'
        : escapeHtml(userName);

    return (
      '<section class="quiz-shell" aria-label="Onboarding step ' + (state.stepIndex + 1) + ' of ' + total + '">' +
        '<div class="quiz-container">' +
          '<header class="quiz-header">' +
            '<button type="button" class="back-btn" data-action="quiz-back" aria-label="Go back">' +
              Mascot.renderIcon('back', 20) +
            '</button>' +
            '<div class="duo-progress-track" role="progressbar" aria-valuenow="' + (state.stepIndex + 1) + '" aria-valuemin="1" aria-valuemax="' + total + '">' +
              '<div class="duo-progress-fill" style="width: ' + pct + '%"></div>' +
            '</div>' +
            (showSkip
              ? '<button type="button" class="header-skip-btn" data-action="skip-step">Skip</button>'
              : '<span class="step-count">' + (state.stepIndex + 1) + ' / ' + total + '</span>') +
          '</header>' +

          '<main class="quiz-main">' +
            '<div class="quiz-profile-chip">' +
              Mascot.renderIcon('sparkles', 13) +
              '<span>' + contextChip + '</span>' +
            '</div>' +

            '<div class="mascot-companion duo-companion" data-step="' + state.stepIndex + '">' +
              '<span class="companion-avatar">' + Mascot.renderGlowForm(quizCharacter, bubbleMood, 58, 'is-mini', 'light') + '</span>' +
              '<div class="companion-bubble duo-speech' + (shouldPopBubble ? ' animate-pop' : '') + '" role="note" aria-label="' + q.factLabel + '">' +
                '<div class="companion-head">' +
                  '<span class="companion-tag">' + q.factLabel + '</span>' +
                  '<button type="button" class="companion-speak-btn" data-action="speak-quiz-tip" aria-label="Listen to Ewà tip">' +
                    Mascot.renderIcon('volume', 14) +
                  '</button>' +
                '</div>' +
                '<p class="companion-text">' + q.factText + '</p>' +
              '</div>' +
            '</div>' +

            '<h2 class="question-title">' + q.title + '</h2>' +
            '<p class="question-subtitle">' + q.subtitle + '</p>' +

            bodyControlHtml +
          '</main>' +

          '<footer class="quiz-footer">' +
            '<button type="button" class="duo-btn primary" data-action="quiz-next"' + (valid ? '' : ' disabled') + '>' +
              '<span>' + ctaLabel + '</span>' +
              Mascot.renderIcon('arrow_right', 18) +
            '</button>' +
            (showSkip
              ? '<button type="button" class="link-quiet" data-action="skip-step">' + skipLabel + '</button>'
              : '') +
          '</footer>' +
        '</div>' +
      '</section>'
    );
  }

  /* ---------------- Analyzing & Celebration Screens ---------------- */

  function renderAnalyzing() {
    var itemsHtml = '';
    for (var i = 0; i < ANALYZING_STEPS.length; i++) {
      var isDone = state.analyzingProgress > i;
      var isActive = state.analyzingProgress === i;
      itemsHtml +=
        '<div class="analyzing-item' +
        (isDone ? ' done' : isActive ? ' active' : '') +
        '">' +
          '<span class="analyzing-dot" aria-hidden="true">' +
            (isDone ? Mascot.renderIcon('check', 12) : '') +
          '</span>' +
          '<span>' + ANALYZING_STEPS[i] + '</span>' +
        '</div>';
    }

    var previewImg =
      state.answers.zones.forehead ||
      state.answers.zones.cheeks ||
      state.answers.zones.jawline ||
      state.answers.product.front;

    return (
      '<section class="analyzing-screen" aria-label="Analyzing your skin and products">' +
        '<div class="analyzing-card">' +
          '<div class="analyzing-visual">' +
            Mascot.renderGlowForm('kora', 'thinking', 134, '', 'light') +
            (previewImg
              ? '<div class="scan-mini-badge"><img src="' + previewImg + '" alt="Zone scan preview" /><span class="scan-mini-beam"></span></div>'
              : '') +
          '</div>' +
          '<h2 class="analyzing-title">Ewà is analyzing your glow...</h2>' +
          '<p class="analyzing-sub">Matching your skin zones, budget, and scanned ingredients.</p>' +
          '<div class="analyzing-list">' + itemsHtml + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderCelebration() {
    var dash = Data.buildDashboardData(state.profile);
    var stepsHtml = '';
    for (var i = 0; i < dash.routineSteps.length; i++) {
      var st = dash.routineSteps[i];
      stepsHtml +=
        '<div class="celebrate-step">' +
          '<span class="time-tag">' + st.timeTag + '</span>' +
          '<span class="celebrate-step-title">' + st.title + '</span>' +
        '</div>';
    }

    return (
      '<section class="celebration-screen" aria-label="Your routine is ready">' +
        '<div class="confetti-layer" aria-hidden="true">' +
          '<span class="cf c1"></span><span class="cf c2"></span><span class="cf c3"></span>' +
          '<span class="cf c4"></span><span class="cf c5"></span><span class="cf c6"></span>' +
        '</div>' +
        '<div class="celebration-card">' +
          '<div class="celebration-mascot">' +
            Mascot.renderGlowForm('iri', 'happy', 146, '', 'light') +
          '</div>' +
          '<span class="celebration-kicker">Check-in complete!</span>' +
          '<h1 class="celebration-title">Your glow plan is ready, ' + escapeHtml(dash.name) + '!</h1>' +
          '<p class="celebration-sub">Simple, gentle steps picked for your ' + dash.skinTypeLabel.toLowerCase() + ' skin and ' + dash.budgetLabel + ' budget.</p>' +

          '<div class="reward-stats-grid">' +
            '<div class="reward-stat gold">' +
              '<span class="reward-label">Earned</span>' +
              '<strong class="reward-val">+50 XP</strong>' +
            '</div>' +
            '<div class="reward-stat pink">' +
              '<span class="reward-label">Skin Type</span>' +
              '<strong class="reward-val">' + dash.skinTypeLabel + '</strong>' +
            '</div>' +
            '<div class="reward-stat flame">' +
              '<span class="reward-label">Streak</span>' +
              '<strong class="reward-val">Day 1</strong>' +
            '</div>' +
          '</div>' +

          '<div class="celebrate-plan-box">' + stepsHtml + '</div>' +

          '<button type="button" class="duo-btn primary" data-action="finish-celebration">' +
            '<span>Open My Home</span>' +
            Mascot.renderIcon('arrow_right', 18) +
          '</button>' +
        '</div>' +
      '</section>'
    );
  }

  /* ---------------- Structured Tactile Home Dashboard (Desktop + Mobile) ---------------- */

  function renderWeekStrip(cal) {
    var stripHtml = '';
    var list = cal.weekStrip || [];
    for (var i = 0; i < list.length; i++) {
      var d = list[i];
      var cls = 'week-day';
      if (d.isToday) cls += ' today';
      if (d.completed) cls += ' done';
      if (d.isFuture) cls += ' future';

      var inner =
        '<span class="week-label">' + d.shortLabel + '</span>' +
        '<span class="week-num">' + d.day + '</span>' +
        '<span class="week-dot" aria-hidden="true"></span>';

      if (d.isToday) {
        stripHtml +=
          '<button type="button" class="' + cls + '" data-action="toggle-today" aria-pressed="' + (d.completed ? 'true' : 'false') + '" aria-label="Today ' + d.shortLabel + ' ' + d.day + '">' +
            inner +
          '</button>';
      } else {
        stripHtml += '<span class="' + cls + '">' + inner + '</span>';
      }
    }

    return '<div class="week-strip" aria-label="This week check-in strip">' + stripHtml + '</div>';
  }

  function renderCalendarCard(cal) {
    var blanks = '';
    for (var b = 0; b < cal.startOffset; b++) {
      blanks += '<span class="cal-cell empty" aria-hidden="true"></span>';
    }

    var cellsHtml = '';
    for (var i = 0; i < cal.days.length; i++) {
      var item = cal.days[i];
      var cls = 'cal-cell';
      if (item.completed) cls += ' done';
      if (item.isToday) cls += ' today';
      if (item.isFuture) cls += ' future';

      var dot = item.hasPhotoCheck ? '<span class="cal-photo-dot" aria-hidden="true"></span>' : '';
      if (item.isToday) {
        cellsHtml +=
          '<button type="button" class="' + cls + '" data-action="toggle-today" aria-pressed="' + (item.completed ? 'true' : 'false') + '" aria-label="Today, day ' + item.day + '">' +
            '<span>' + item.day + '</span>' +
            dot +
          '</button>';
      } else {
        cellsHtml +=
          '<span class="' + cls + '">' +
            '<span>' + item.day + '</span>' +
            dot +
          '</span>';
      }
    }

    var basePhotos = state.profile.baseStreakDays > 1 ? 10 : countZonesFilled() > 0 ? 1 : 0;
    var photoChecksThisMonth = state.profile.todayDone ? basePhotos + 1 : basePhotos;
    var photoPct = Math.min(100, Math.round((photoChecksThisMonth / 12) * 100));

    return (
      '<section class="dash-card" aria-label="Monthly streak calendar">' +
        '<div class="dash-card-head">' +
          '<div>' +
            '<h2 class="dash-card-title">' + cal.monthLabel + '</h2>' +
            '<p class="dash-card-sub">Daily check-ins &amp; photo days</p>' +
          '</div>' +
          '<button type="button" class="status-pill flame-pill" data-action="open-modal" data-modal="streak">' +
            Mascot.renderStreakFlame(15) +
            '<span>' + cal.streakCount + '-day streak</span>' +
          '</button>' +
        '</div>' +

        '<div class="calendar-weekdays" aria-hidden="true">' +
          '<span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>' +
        '</div>' +

        '<div class="calendar-grid">' + blanks + cellsHtml + '</div>' +

        '<div class="month-progress-box">' +
          '<div class="month-progress-top">' +
            '<span>Monthly Before &amp; After</span>' +
            '<span>' + photoChecksThisMonth + ' / 12 photos</span>' +
          '</div>' +
          '<div class="month-progress-track"><div class="month-progress-fill" style="width:' + photoPct + '%"></div></div>' +
        '</div>' +

        '<div class="calendar-cta-row">' +
          '<button type="button" class="duo-btn ' + (state.profile.todayDone ? 'mint' : 'primary') + ' sm" data-action="toggle-today">' +
            Mascot.renderIcon('check', 16) +
            '<span>' + (state.profile.todayDone ? 'Today marked done!' : 'Mark today done') + '</span>' +
          '</button>' +
          '<button type="button" class="link-quiet" data-action="open-modal" data-modal="streak">View streak milestone</button>' +
        '</div>' +
      '</section>'
    );
  }

  function renderHomeOverview(dash) {
    var doneCount = 0;
    for (var i = 0; i < dash.routineSteps.length; i++) {
      if (state.checkedSteps[dash.routineSteps[i].id]) doneCount += 1;
    }

    var routineHtml = '';
    for (var r = 0; r < dash.routineSteps.length; r++) {
      var step = dash.routineSteps[r];
      var checked = Boolean(state.checkedSteps[step.id]);
      routineHtml +=
        '<button type="button" class="routine-row' +
        (checked ? ' checked' : '') +
        '" data-action="toggle-routine-step" data-step-id="' +
        step.id +
        '" aria-pressed="' +
        (checked ? 'true' : 'false') +
        '">' +
          '<span class="routine-checkbox" aria-hidden="true">' +
            (checked ? Mascot.renderIcon('check', 14) : '') +
          '</span>' +
          '<div class="routine-row-main">' +
            '<span class="routine-title-group">' +
              '<span class="time-tag">' + step.timeTag + '</span>' +
              '<span class="routine-step-title">' + step.title + '</span>' +
            '</span>' +
            '<span class="price-tag">' + step.price + '</span>' +
          '</div>' +
        '</button>';
    }

    var usageHtml = '';
    for (var u = 0; u < state.trackedProducts.length; u++) {
      var tp = state.trackedProducts[u];
      var pct = Math.min(100, Math.round((tp.daysUsed / tp.targetDays) * 100));
      var isPaused = tp.statusTone === 'watch';
      var toneClass = isPaused ? 'paused' : getCategoryToneClass(tp.category);
      var iconName = getCategoryIcon(tp.category);
      usageHtml +=
        '<div class="usage-card ' + toneClass + '">' +
          '<div class="usage-row-layout">' +
            '<span class="usage-icon-badge" aria-hidden="true">' +
              Mascot.renderIcon(iconName, 18) +
            '</span>' +
            '<div class="usage-center">' +
              '<div class="usage-top-line">' +
                '<span class="usage-pct">Day ' + tp.daysUsed + ' / ' + tp.targetDays + ' · ' + pct + '% complete</span>' +
                '<span class="tone-badge ' + tp.statusTone + '">' + tp.status + '</span>' +
              '</div>' +
              '<h3 class="usage-name">' + escapeHtml(tp.name) + '</h3>' +
              '<div class="usage-track"><div class="usage-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<button type="button" class="usage-log-btn' + (tp.usedToday ? ' logged' : '') + '" data-action="log-product-use" data-product-id="' + tp.id + '"' + (tp.usedToday ? ' disabled' : '') + ' aria-label="' + (tp.usedToday ? 'Logged today for ' + escapeHtml(tp.name) : 'Log use for ' + escapeHtml(tp.name)) + '">' +
              Mascot.renderIcon(tp.usedToday ? 'check' : 'plus', 14) +
              '<span>' + (tp.usedToday ? 'Done' : 'Log use') + '</span>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="overview-grid">' +
        '<div class="overview-left">' +
          renderWeekStrip(dash.calendar) +

          '<section class="dash-card dash-card-plain" aria-label="Today routine check-in">' +
            '<div class="dash-card-head">' +
              '<div>' +
                '<span class="section-kicker">Daily Plan</span>' +
                '<h2 class="dash-card-title">Today’s Routine</h2>' +
              '</div>' +
              '<span class="status-pill' + (doneCount === dash.routineSteps.length ? ' sage' : '') + '">' + doneCount + ' / ' + dash.routineSteps.length + ' done</span>' +
            '</div>' +
            '<div class="routine-list">' + routineHtml + '</div>' +
          '</section>' +

          '<section class="dash-card" aria-label="Products you are using">' +
            '<div class="dash-card-head">' +
              '<div>' +
                '<h2 class="dash-card-title">Products You’re Using</h2>' +
                '<p class="dash-card-sub">Track 2–4 weeks of consistent daily usage.</p>' +
              '</div>' +
              '<button type="button" class="link-quiet pink-link" data-action="switch-tab" data-tab="products">Browse products</button>' +
            '</div>' +
            '<div class="usage-list">' + usageHtml + '</div>' +
          '</section>' +
        '</div>' +

        '<div class="overview-right">' +
          renderCalendarCard(dash.calendar) +
        '</div>' +
      '</div>'
    );
  }

  function renderHomeSkin(dash) {
    var zonesHtml = '';
    for (var z = 0; z < dash.zoneInsights.length; z++) {
      var zi = dash.zoneInsights[z];
      zonesHtml +=
        '<div class="zone-insight-card">' +
          '<div class="zone-insight-top">' +
            '<span class="zone-insight-title-wrap">' +
              (zi.photoUrl ? '<img class="zone-thumb-mini" src="' + zi.photoUrl + '" alt="' + zi.zoneName + '" />' : '') +
              '<span class="zone-insight-name">' + zi.zoneName + '</span>' +
            '</span>' +
            '<span class="tone-badge ' + zi.tone + '">' + zi.status + '</span>' +
          '</div>' +
          '<p class="zone-insight-note">' + zi.note + '</p>' +
          '<p class="zone-insight-action">' + zi.action + '</p>' +
        '</div>';
    }

    var shelfHtml = '';
    for (var s = 0; s < dash.scannedShelf.length; s++) {
      var item = dash.scannedShelf[s];
      var flagsHtml = '';
      for (var f = 0; f < item.flags.length; f++) {
        flagsHtml += '<li><span class="flag-dot" aria-hidden="true"></span><span>' + item.flags[f] + '</span></li>';
      }
      shelfHtml +=
        '<div class="shelf-item ' + item.verdictTone + '">' +
          '<div class="shelf-item-top">' +
            '<div>' +
              '<p class="shelf-item-name">' + item.name + '</p>' +
              '<p class="shelf-item-sub">' + item.subtitle + '</p>' +
            '</div>' +
            '<span class="tone-badge ' + item.verdictTone + '">' + item.verdictLabel + '</span>' +
          '</div>' +
          '<ul class="shelf-flags">' + flagsHtml + '</ul>' +
        '</div>';
    }

    return (
      '<div class="skin-tab-stack">' +
        '<section class="dash-card" aria-label="Skin zones breakdown">' +
          '<div class="dash-card-head">' +
            '<div>' +
              '<h2 class="dash-card-title">Face Zone Breakdown</h2>' +
              '<p class="dash-card-sub">' + dash.skinSummary + '</p>' +
            '</div>' +
            '<span class="status-pill pink-pill">Skin type: ' + dash.skinTypeLabel + '</span>' +
          '</div>' +
          '<div class="zones-insights-grid">' + zonesHtml + '</div>' +
        '</section>' +

        '<section class="dash-card" aria-label="Checked shelf ingredients">' +
          '<div class="dash-card-head">' +
            '<div>' +
              '<h2 class="dash-card-title">Checked Products on Your Shelf</h2>' +
              '<p class="dash-card-sub">Non-diagnostic ingredient review from your labels</p>' +
            '</div>' +
            '<button type="button" class="duo-btn soft sm auto" data-action="open-modal" data-modal="scan">' +
              Mascot.renderIcon('scan', 15) +
              '<span>Scan product</span>' +
            '</button>' +
          '</div>' +
          '<div class="shelf-list">' + shelfHtml + '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function renderHomeProducts(dash) {
    var categories = ['All', 'Cleanser', 'Moisturizer', 'Sunscreen', 'Treatment'];
    var filtersHtml = '';
    for (var c = 0; c < categories.length; c++) {
      var cat = categories[c];
      filtersHtml +=
        '<button type="button" class="filter-pill' +
        (state.productCategory === cat ? ' active' : '') +
        '" data-action="filter-products" data-category="' +
        cat +
        '">' +
        cat +
        '</button>';
    }

    var productsHtml = '';
    for (var p = 0; p < dash.onlineProducts.length; p++) {
      var prod = dash.onlineProducts[p];
      if (state.productCategory !== 'All' && prod.category !== state.productCategory) {
        continue;
      }

      var tracked = isProductTracked(prod.id);
      var stockBlock = prod.inStock
        ? '<span class="product-stock-ok">' + Mascot.renderIcon('check', 14) + '<span>In stock · ' + prod.storeHint + '</span></span>'
        : '<div class="product-sub-box"><strong>Out of stock · Suggested substitute</strong>' +
            prod.substituteName + ' (' + prod.substitutePrice + ')' +
          '</div>';

      productsHtml +=
        '<div class="product-card">' +
          '<div class="product-top">' +
            '<span class="product-cat">' + prod.category + '</span>' +
            '<span class="product-price">' + prod.approxPrice + '</span>' +
          '</div>' +
          '<h3 class="product-name">' + prod.name + '</h3>' +
          '<span class="product-size">' + prod.size + '</span>' +
          '<p class="product-reason">' + prod.matchReason + '</p>' +
          stockBlock +
          '<div class="product-card-footer">' +
            '<button type="button" class="link-quiet" data-action="open-product" data-product-id="' + prod.id + '">Details</button>' +
            '<button type="button" class="buy-track-btn' + (tracked ? ' tracked' : '') + '" data-action="buy-product" data-product-id="' + prod.id + '"' + (tracked ? ' disabled' : '') + '>' +
              Mascot.renderIcon(tracked ? 'check' : 'plus', 13) +
              '<span>' + (tracked ? 'Tracking usage' : 'I bought this') + '</span>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    return (
      '<section class="dash-card" aria-label="Affordable products online">' +
        '<div class="dash-card-head">' +
          '<div>' +
            '<h2 class="dash-card-title">Products Online for ' + dash.skinTypeLabel + ' Skin</h2>' +
            '<p class="dash-card-sub">Matched to your ' + dash.budgetLabel + ' budget — tap "I bought this" to track usage.</p>' +
          '</div>' +
        '</div>' +
        '<div class="filter-pills">' + filtersHtml + '</div>' +
        '<div class="products-grid">' + productsHtml + '</div>' +
        '<p class="ai-disclaimer">Ewà uses AI and may not be 100% accurate. Prices shown are approximate.</p>' +
      '</section>'
    );
  }

  function renderAiChatInner(showCloseBtn) {
    var msgsHtml = '';
    for (var i = 0; i < state.aiMessages.length; i++) {
      var m = state.aiMessages[i];
      msgsHtml +=
        '<div class="ai-msg ' + m.role + '">' +
          '<div>' + escapeHtml(m.text) + '</div>' +
          (m.badge
            ? '<div class="ai-msg-badge">' + Mascot.renderIcon('check', 12) + '<span>' + escapeHtml(m.badge) + '</span></div>'
            : '') +
        '</div>';
    }

    var prompts = [
      'My skin feels dry now',
      'Drop budget under ₦10k',
      'I bought sunscreen',
      "Mark today's routine done"
    ];
    var promptsHtml = '';
    for (var p = 0; p < prompts.length; p++) {
      promptsHtml +=
        '<button type="button" class="ai-prompt-chip" data-action="ai-chip" data-prompt="' +
        escapeHtml(prompts[p]) +
        '">' +
        escapeHtml(prompts[p]) +
        '</button>';
    }

    return (
      '<div class="ai-header">' +
        '<div class="ai-header-left">' +
          Mascot.renderBubbleMascot(state.aiListening ? 'listening' : 'happy', 40, 'is-mini') +
          '<div>' +
            '<h2 class="ai-title">Ask Ewà AI</h2>' +
            '<p class="ai-sub">Talk or type · updates Home live</p>' +
          '</div>' +
        '</div>' +
        (showCloseBtn
          ? '<button type="button" class="back-btn" data-action="toggle-ai" aria-label="Close Ewà AI">' +
              Mascot.renderIcon('x', 18) +
            '</button>'
          : '') +
      '</div>' +

      '<div class="ai-messages" id="ai-messages">' + msgsHtml + '</div>' +

      '<div class="ai-prompts">' + promptsHtml + '</div>' +

      '<form class="ai-form" id="ai-chat-form">' +
        '<button type="button" class="ai-mic-mini' + (state.aiListening ? ' listening' : '') + '" data-action="home-ai-mic" aria-label="Speak to Ask Ewà">' +
          Mascot.renderIcon(state.aiListening ? 'stop' : 'mic', 17) +
        '</button>' +
        '<input type="text" id="ai-chat-input" class="ai-input" placeholder="e.g. My skin feels dry now..." value="' +
        escapeHtml(state.aiInput) +
        '" autocomplete="off" />' +
        '<button type="submit" class="ai-send-btn" aria-label="Send message">' +
          Mascot.renderIcon('send', 17) +
        '</button>' +
      '</form>' +

      '<p class="ai-panel-note">Ewà uses AI and may not be 100% accurate.</p>'
    );
  }

  function renderHome() {
    var dash = Data.buildDashboardData(state.profile);
    var currentTip = Data.DAILY_TIPS[state.tipIndex % Data.DAILY_TIPS.length];
    var desktopView = isDesktopViewport();

    var tabContentHtml = '';
    if (state.homeTab === 'skin') {
      tabContentHtml = renderHomeSkin(dash);
    } else if (state.homeTab === 'products') {
      tabContentHtml = renderHomeProducts(dash);
    } else if (state.homeTab === 'chat' && !desktopView) {
      tabContentHtml = '<div class="ai-chat-card">' + renderAiChatInner(false) + '</div>';
    } else {
      tabContentHtml = renderHomeOverview(dash);
    }

    var desktopActiveTab = state.homeTab === 'chat' ? 'overview' : state.homeTab;
    var navIndex = { overview: 0, skin: 1, products: 2, chat: 3 }[state.homeTab] || 0;
    var homeBubbleMood = state.profile.todayDone ? 'happy' : 'idle';

    return (
      '<div class="home-workspace">' +
        '<div class="home-content-col">' +
          '<div class="home-nav-wrap">' +
            '<nav class="home-nav" aria-label="Primary navigation">' +
              '<span class="brand-name ewa-wordmark">Ewà</span>' +
              '<div class="home-nav-tabs">' +
                '<button type="button" class="nav-tab' + (desktopActiveTab === 'overview' ? ' active' : '') + '" data-action="switch-tab" data-tab="overview">Overview</button>' +
                '<button type="button" class="nav-tab' + (desktopActiveTab === 'skin' ? ' active' : '') + '" data-action="switch-tab" data-tab="skin">My Skin</button>' +
                '<button type="button" class="nav-tab' + (desktopActiveTab === 'products' ? ' active' : '') + '" data-action="switch-tab" data-tab="products">Products</button>' +
              '</div>' +
              '<div class="home-nav-right">' +
                '<button type="button" class="nav-voice-pill" data-action="restart-voice">' +
                  Mascot.renderIcon('mic', 14) +
                  '<span>Voice Intro</span>' +
                '</button>' +
                '<button type="button" class="nav-ai-pill' + (state.aiOpen ? ' active' : '') + '" data-action="toggle-ai">' +
                  Mascot.renderIcon('message', 15) +
                  '<span>Ask Ewà</span>' +
                '</button>' +
                '<button type="button" class="nav-user-pill" data-action="open-modal" data-modal="profile">' +
                  '<span class="nav-avatar" aria-hidden="true">' + escapeHtml(dash.name.charAt(0)) + '</span>' +
                  '<span>' + escapeHtml(dash.name) + '</span>' +
                '</button>' +
              '</div>' +
            '</nav>' +
          '</div>' +

          '<main class="home-main">' +
            '<header class="home-top-band">' +
              '<div class="home-greeting-col">' +
                '<h1 class="home-greeting"><span>' + dash.greeting + ', </span><span class="greeting-accent">' + escapeHtml(dash.name) + '</span></h1>' +
                '<div class="snapshot-pills">' +
                  '<span class="snap-pill skin">Skin type: ' + dash.skinTypeLabel + '</span>' +
                  '<button type="button" class="snap-pill streak" data-action="open-modal" data-modal="streak">' +
                    Mascot.renderStreakFlame(15) +
                    '<span>' + dash.calendar.streakCount + '-day streak</span>' +
                  '</button>' +
                  '<span class="snap-pill xp">' +
                    Mascot.renderIcon('sparkles', 13) +
                    '<span>' + state.profile.glowXp + ' XP</span>' +
                  '</span>' +
                  '<span class="snap-pill">Budget: ' + dash.budgetLabel + '</span>' +
                '</div>' +
              '</div>' +

              '<div class="mascot-companion duo-companion top-mascot-companion" aria-label="Daily skin tip">' +
                '<span class="companion-avatar">' + Mascot.renderGlowForm('puff', homeBubbleMood, 58, 'is-mini', 'light') + '</span>' +
                '<div class="companion-bubble duo-speech">' +
                  '<div class="companion-head">' +
                    '<span class="companion-tag">Daily skin tip</span>' +
                    '<div class="companion-head-actions">' +
                      '<button type="button" class="companion-speak-btn" data-action="speak-home-tip" aria-label="Read tip aloud">' +
                        Mascot.renderIcon('volume', 14) +
                      '</button>' +
                      '<button type="button" class="companion-next-btn" data-action="next-tip">Next tip</button>' +
                    '</div>' +
                  '</div>' +
                  '<p class="companion-text">' + currentTip + '</p>' +
                '</div>' +
              '</div>' +
            '</header>' +

            tabContentHtml +
          '</main>' +

          '<nav class="mobile-bottom-nav glass-nav" aria-label="Mobile Home navigation" style="--nav-index:' + navIndex + '">' +
            '<span class="glass-nav-indicator" aria-hidden="true"></span>' +
            '<button type="button" class="mobile-tab-btn' + (state.homeTab === 'overview' ? ' active' : '') + '" data-action="switch-tab" data-tab="overview" aria-label="Home"' + (state.homeTab === 'overview' ? ' aria-current="page"' : '') + '>' +
              Mascot.renderIcon('home', 22) +
              '<span class="sr-only">Home</span>' +
            '</button>' +
            '<button type="button" class="mobile-tab-btn' + (state.homeTab === 'skin' ? ' active' : '') + '" data-action="switch-tab" data-tab="skin" aria-label="My Skin"' + (state.homeTab === 'skin' ? ' aria-current="page"' : '') + '>' +
              Mascot.renderIcon('face_check', 22) +
              '<span class="sr-only">My Skin</span>' +
            '</button>' +
            '<button type="button" class="mobile-tab-btn' + (state.homeTab === 'products' ? ' active' : '') + '" data-action="switch-tab" data-tab="products" aria-label="Products"' + (state.homeTab === 'products' ? ' aria-current="page"' : '') + '>' +
              Mascot.renderIcon('bottle', 22) +
              '<span class="sr-only">Products</span>' +
            '</button>' +
            '<button type="button" class="mobile-tab-btn' + (state.homeTab === 'chat' ? ' active' : '') + '" data-action="switch-tab" data-tab="chat" aria-label="Ask Ewà"' + (state.homeTab === 'chat' ? ' aria-current="page"' : '') + '>' +
              Mascot.renderIcon('sparkles', 22) +
              '<span class="sr-only">Ask Ewà</span>' +
            '</button>' +
          '</nav>' +
        '</div>' +

        (desktopView && !state.aiOpen
          ? '<button type="button" class="ai-fab" data-action="' + (desktopView ? 'toggle-ai' : 'switch-tab') + '"' + (desktopView ? '' : ' data-tab="chat"') + ' aria-label="Open Ask Ewà AI">' +
              Mascot.renderBubbleMascot('happy', 38, 'is-mini') +
              '<span class="ai-fab-label">Ask Ewà</span>' +
            '</button>'
          : '') +

        (state.aiOpen && desktopView
          ? '<aside class="ai-panel" aria-label="Ewà AI assistant">' + renderAiChatInner(true) + '</aside>'
          : '') +
      '</div>'
    );
  }

  /* ---------------- Modals (Dark Streak Celebration, Profile, Product Details, Info) ---------------- */

  function renderModal() {
    if (!state.modal) return '';

    if (state.modal === 'streak') {
      var streakDash = Data.buildDashboardData(state.profile);
      var weekDays = streakDash.calendar.weekStrip || [];
      var weekHtml = '';
      for (var w = 0; w < weekDays.length; w++) {
        var wd = weekDays[w];
        weekHtml +=
          '<div class="streak-week-cell' + (wd.completed ? ' done' : wd.isToday ? ' today' : '') + '">' +
            '<span class="streak-week-dot" aria-hidden="true">' +
              (wd.completed ? Mascot.renderStreakFlame(16) : '') +
            '</span>' +
            '<span class="streak-week-letter">' + wd.letter + '</span>' +
          '</div>';
      }

      return (
        '<div class="modal-backdrop dark-backdrop" data-action="close-modal" role="dialog" aria-modal="true" aria-label="Streak milestone">' +
          '<div class="modal-sheet streak-modal-sheet" data-stop-prop="true">' +
            '<div class="streak-hero-emblem">' + Mascot.renderGlowForm('sola', 'happy', 104, '', 'dark') + '</div>' +
            '<div class="streak-big-number">' + streakDash.calendar.streakCount + '</div>' +
            '<div class="streak-dark-card">' +
              '<p class="streak-dark-lead">A streak is born! Keep showing up gently every day to let it grow.</p>' +
              '<div class="streak-week-row">' + weekHtml + '</div>' +
            '</div>' +
            '<button type="button" class="duo-btn primary streak-commit-btn" data-action="close-modal">I’m committed</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (state.modal === 'product_detail' && state.selectedProduct) {
      var prod = state.selectedProduct;
      return (
        '<div class="modal-backdrop" data-action="close-modal" role="dialog" aria-modal="true" aria-label="' + prod.name + '">' +
          '<div class="modal-sheet" data-stop-prop="true">' +
            '<div class="sheet-handle" aria-hidden="true"></div>' +
            '<div class="sheet-header">' +
              '<span class="sheet-icon">' + Mascot.renderIcon('shopping_bag', 20) + '</span>' +
              '<div>' +
                '<h3 class="sheet-title">' + prod.name + '</h3>' +
                '<span style="font-size:0.8rem; color:var(--ink-secondary);">' + prod.category + ' · ' + prod.approxPrice + ' (approx.)</span>' +
              '</div>' +
            '</div>' +
            '<p class="sheet-body">' + prod.matchReason + '</p>' +
            '<ul class="sheet-bullets">' +
              '<li><span class="sheet-dot" aria-hidden="true"></span><span>Where to check: ' + prod.storeHint + '</span></li>' +
              (prod.inStock
                ? '<li><span class="sheet-dot" aria-hidden="true"></span><span>Currently available — patch test on your jawline for 24h before full-face use.</span></li>'
                : '<li><span class="sheet-dot" aria-hidden="true"></span><span>Suggested substitute while out of stock: <strong>' + prod.substituteName + '</strong> (' + prod.substitutePrice + ')</span></li>') +
            '</ul>' +
            '<p class="ai-disclaimer" style="margin:0 0 14px;">Ewà uses AI and may not be 100% accurate. Prices shown are approximate.</p>' +
            '<button type="button" class="duo-btn primary sm" data-action="close-modal">Close</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (state.modal === 'voice_settings') {
      var ys = Voice && Voice.getStatus ? Voice.getStatus() : { yarngptActive: false, voice: 'Idera', femaleVoices: [] };
      var voicesHtml = '';
      var fList = ys.femaleVoices || [];
      for (var vi = 0; vi < fList.length; vi++) {
        var fv = fList[vi];
        var isPicked = fv.id.toLowerCase() === String(ys.voice || '').toLowerCase();
        voicesHtml +=
          '<button type="button" class="yarn-voice-pill' + (isPicked ? ' active' : '') + '" data-action="select-yarn-voice" data-voice-id="' + escapeHtml(fv.id) + '">' +
            '<span class="yarn-voice-name">' + escapeHtml(fv.name) + '</span>' +
            '<span class="yarn-voice-sub">' + escapeHtml(fv.note || 'Nigerian female') + '</span>' +
          '</button>';
      }

      return (
        '<div class="modal-backdrop" data-action="close-modal" role="dialog" aria-modal="true" aria-label="YarnGPT Nigerian voice settings">' +
          '<div class="modal-sheet yarn-sheet" data-stop-prop="true">' +
            '<div class="sheet-handle" aria-hidden="true"></div>' +
            '<div class="sheet-header">' +
              '<span class="sheet-icon">' + Mascot.renderIcon('volume', 20) + '</span>' +
              '<div>' +
                '<h3 class="sheet-title">YarnGPT Nigerian Voice</h3>' +
                '<span class="yarn-status-pill ' + (ys.yarngptActive ? 'live' : 'setup') + '">' +
                  (ys.yarngptActive ? 'Connected · ' + escapeHtml(ys.voice) : 'Fallback active · add API key') +
                '</span>' +
              '</div>' +
            '</div>' +

            (ys.lastError
              ? '<div class="camera-error-note" style="margin-bottom:12px;">' + escapeHtml(ys.lastError) + '</div>'
              : '') +

            '<p class="sheet-body" style="margin-bottom:10px;">Choose a female Nigerian voice from YarnGPT so Ewà sounds warm and local.</p>' +

            '<div class="yarn-voice-grid">' + voicesHtml + '</div>' +

            '<form id="yarn-voice-form" class="yarn-form">' +
              '<label class="yarn-field-label" for="yarn-api-key-input">' +
                '<span>YarnGPT API Key</span>' +
                '<a href="https://yarngpt.ai/api-docs" target="_blank" rel="noopener noreferrer" class="yarn-docs-link">Get key ↗</a>' +
              '</label>' +
              '<input type="password" id="yarn-api-key-input" class="yarn-key-input" placeholder="' +
                (ys.serverConfigured ? 'Saved in .env (enter new key to replace)' : 'Paste your YarnGPT Bearer API key...') +
              '" value="' + escapeHtml(state.yarnKeyDraft) + '" autocomplete="off" />' +
              '<label class="yarn-persist-row">' +
                '<input type="checkbox" id="yarn-persist-check"' + (state.yarnPersist ? ' checked' : '') + ' />' +
                '<span>Save key locally to <code>.env</code> on this computer</span>' +
              '</label>' +

              '<div class="modal-actions-stack">' +
                '<button type="submit" class="duo-btn primary sm"' + (state.yarnSaving ? ' disabled' : '') + '>' +
                  Mascot.renderIcon('volume', 16) +
                  '<span>' + (state.yarnSaving ? 'Connecting...' : 'Save & Test Female Voice') + '</span>' +
                '</button>' +
                '<button type="button" class="duo-btn soft sm" data-action="close-modal">Done</button>' +
              '</div>' +
            '</form>' +
          '</div>' +
        '</div>'
      );
    }

    if (state.modal === 'profile') {
      return (
        '<div class="modal-backdrop" data-action="close-modal" role="dialog" aria-modal="true" aria-label="Profile options">' +
          '<div class="modal-sheet" data-stop-prop="true">' +
            '<div class="sheet-handle" aria-hidden="true"></div>' +
            '<div class="sheet-header">' +
              '<span class="sheet-icon">' + Mascot.renderGlowForm('iri', 'happy', 34, 'is-mini', 'light') + '</span>' +
              '<h3 class="sheet-title">' + escapeHtml(state.profile.name) + '’s Profile</h3>' +
            '</div>' +
            '<p class="sheet-body">Chat with Ewà anytime to redo your live voice check-in, configure YarnGPT Nigerian voice, or adjust your routine.</p>' +
            '<div class="modal-actions-stack">' +
              '<button type="button" class="duo-btn primary sm" data-action="restart-voice">' +
                Mascot.renderIcon('mic', 16) +
                '<span>Redo voice check-in</span>' +
              '</button>' +
              '<button type="button" class="duo-btn soft sm" data-action="open-modal" data-modal="voice_settings">' +
                Mascot.renderIcon('volume', 16) +
                '<span>Nigerian voice settings</span>' +
              '</button>' +
              '<button type="button" class="duo-btn ghost sm" data-action="logout">Log out</button>' +
              '<button type="button" class="duo-btn soft sm" data-action="close-modal">Done</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    var config = {
      scan: {
        icon: 'scan',
        title: 'Scan a Skincare Product',
        body: 'Snap or upload the front and back ingredient label of any soap, cream, or serum you want to check.',
        bullets: [
          'Flags ingredients that "may clog pores" or "may irritate" — never a medical diagnosis',
          'Also built into Step 3 of the visual onboarding check-in'
        ],
        cta: 'Got it'
      },
      face: {
        icon: 'face_check',
        title: 'Weekly Face Check',
        body: 'Upload photos of your forehead, cheeks, and jawline 2–3 times a week to track changes over time.',
        bullets: [
          'Your photos stay organized by face zone for easy comparison',
          'Unlocks your monthly before-and-after recap at month end'
        ],
        cta: 'Got it'
      }
    }[state.modal];

    if (!config) return '';

    var bulletsHtml = '';
    for (var i = 0; i < config.bullets.length; i++) {
      bulletsHtml +=
        '<li><span class="sheet-dot" aria-hidden="true"></span><span>' +
        config.bullets[i] +
        '</span></li>';
    }

    return (
      '<div class="modal-backdrop" data-action="close-modal" role="dialog" aria-modal="true" aria-label="' + config.title + '">' +
        '<div class="modal-sheet" data-stop-prop="true">' +
          '<div class="sheet-handle" aria-hidden="true"></div>' +
          '<div class="sheet-header">' +
            '<span class="sheet-icon">' + Mascot.renderIcon(config.icon, 20) + '</span>' +
            '<h3 class="sheet-title">' + config.title + '</h3>' +
          '</div>' +
          '<p class="sheet-body">' + config.body + '</p>' +
          '<ul class="sheet-bullets">' + bulletsHtml + '</ul>' +
          '<button type="button" class="duo-btn primary sm" data-action="close-modal">' + config.cta + '</button>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------------- Root Render & Event Wiring ---------------- */

  function render() {
    var html = '';
    if (state.screen === 'splash') {
      html = renderSplash();
    } else if (state.screen === 'auth_welcome') {
      html = renderAuthWelcome();
    } else if (state.screen === 'auth_form') {
      html = renderAuthForm();
    } else if (state.screen === 'voice_intro') {
      html = renderVoiceIntro();
    } else if (state.screen === 'quiz') {
      html = renderQuiz();
    } else if (state.screen === 'analyzing') {
      html = renderAnalyzing();
    } else if (state.screen === 'celebration') {
      html = renderCelebration();
    } else {
      html = renderHome();
    }

    if (state.toast) {
      html += '<div id="ewa-live-toast" class="live-toast" role="status">' + escapeHtml(state.toast) + '</div>';
    }

    html += renderModal();
    appEl.innerHTML = html;
    appEl.setAttribute('data-screen', state.screen);
    lastStepKey = state.screen + ':' + state.stepIndex;
    if (state.screen === 'voice_intro') startPixie();
  }

  appEl.addEventListener('click', function (event) {
    var target = event.target;
    if (target.closest('[data-stop-prop="true"]') && !target.closest('[data-action]')) {
      return;
    }

    var actionEl = target.closest('[data-action]');
    if (!actionEl) return;

    var action = actionEl.getAttribute('data-action');
    if (action === 'splash-skip') {
      leaveSplash();
      return;
    } else if (action === 'auth-go') {
      state.auth.mode = actionEl.getAttribute('data-mode') || 'signup';
      state.auth.error = '';
      if (DEMO_MODE) {
        state.auth.name = state.auth.name || 'Ayo';
        state.auth.email = state.auth.email || 'ayo@ewa.app';
        state.auth.password = state.auth.password || 'glowup';
      }
      state.screen = 'auth_form';
      render();
      var firstField = document.getElementById(state.auth.mode === 'signup' ? 'auth-name' : 'auth-email');
      if (firstField && !DEMO_MODE) firstField.focus();
      return;
    } else if (action === 'auth-back') {
      state.screen = 'auth_welcome';
      state.auth.error = '';
      render();
      return;
    } else if (action === 'auth-google') {
      completeAuth(state.auth.name || 'Friend', 'google-demo@ewa.app');
      return;
    } else if (action === 'logout') {
      stopAllAudio();
      clearUser();
      state.user = null;
      state.modal = null;
      state.screen = 'auth_welcome';
      render();
      return;
    } else if (action === 'toggle-lang-menu') {
      state.langMenuOpen = !state.langMenuOpen;
      render();
      return;
    } else if (action === 'set-lang') {
      switchVoiceLanguage(actionEl.getAttribute('data-lang'));
      return;
    } else if (action === 'pixie-tap') {
      if (state.langMenuOpen) {
        state.langMenuOpen = false;
        render();
        return;
      }
      if (state.voice.autoplayBlocked) {
        state.voice.autoplayBlocked = false;
        state.voice.paused = false;
        speakEwaLine(state.voice.currentPrompt, state.voice.phase === 'handoff' ? 'happy' : 'idle');
      } else {
        toggleVoiceHold();
      }
      return;
    } else if (action === 'live-stage-tap') {
      if (state.langMenuOpen) {
        state.langMenuOpen = false;
        render();
        return;
      }
      if (state.voice.autoplayBlocked) {
        state.voice.autoplayBlocked = false;
        state.voice.paused = false;
        speakEwaLine(state.voice.currentPrompt, state.voice.phase === 'handoff' ? 'happy' : 'idle');
      }
      return;
    } else if (action === 'bubble-tap') {
      state.voice.paused = false;
      state.voice.autoplayBlocked = false;
      speakEwaLine(state.voice.currentPrompt, state.voice.phase === 'handoff' ? 'happy' : 'idle');
    } else if (action === 'voice-hold-toggle') {
      toggleVoiceHold();
    } else if (action === 'toggle-live-keyboard') {
      state.voice.keyboardOpen = !state.voice.keyboardOpen;
      render();
      if (state.voice.keyboardOpen) {
        var liveInp = document.getElementById('voice-text-input');
        if (liveInp) liveInp.focus();
      }
    } else if (action === 'voice-end') {
      stopAllAudio();
      if (state.voice.saved.name || state.voice.saved.skinType) {
        enterVisualOnboarding();
      } else {
        state.screen = 'home';
        state.homeTab = 'overview';
        render();
        window.scrollTo(0, 0);
      }
    } else if (action === 'toggle-mute') {
      state.voice.muted = !state.voice.muted;
      if (Voice) Voice.setMuted(state.voice.muted);
      if (state.voice.muted) {
        state.voice.bubbleState = state.voice.phase === 'handoff' ? 'happy' : 'idle';
      }
      render();
      showToast(state.voice.muted ? 'Voice muted' : 'Voice sound on');
    } else if (action === 'enter-visual-onboarding') {
      enterVisualOnboarding();
    } else if (action === 'restart-voice') {
      resetVoiceIntro();
    } else if (action === 'finish-celebration' || action === 'open-home') {
      stopAllAudio();
      stopCameraStream();
      state.screen = 'home';
      state.homeTab = 'overview';
      state.modal = null;
      render();
      window.scrollTo(0, 0);
    } else if (action === 'speak-quiz-tip') {
      var curQ = VISUAL_STEPS[state.stepIndex];
      if (curQ && Voice) Voice.speak(curQ.factText);
    } else if (action === 'speak-home-tip') {
      var curTip = Data.DAILY_TIPS[state.tipIndex % Data.DAILY_TIPS.length];
      if (curTip && Voice) Voice.speak(curTip);
    } else if (action === 'quiz-back') {
      goBackQuiz();
    } else if (action === 'quiz-next') {
      advanceQuiz();
    } else if (action === 'skip-step') {
      skipCurrentStep();
    } else if (action === 'select-option') {
      var optId = actionEl.getAttribute('data-option-id');
      var q = VISUAL_STEPS[state.stepIndex];
      state.answers[q.id] = optId;
      render();
    } else if (action === 'start-camera') {
      startCameraFor(actionEl.getAttribute('data-target'));
    } else if (action === 'cancel-camera') {
      stopCameraStream();
      render();
    } else if (action === 'snap-photo') {
      snapCameraPhoto();
    } else if (action === 'trigger-upload') {
      state.pendingUploadTarget = actionEl.getAttribute('data-target');
      var fileInput = document.getElementById('ewa-file-input');
      if (fileInput) fileInput.click();
    } else if (action === 'fill-demo-zones') {
      stopCameraStream();
      state.answers.zones = {
        forehead: Mascot.getZoneDemoPhoto('forehead'),
        cheeks: Mascot.getZoneDemoPhoto('cheeks'),
        jawline: Mascot.getZoneDemoPhoto('jawline')
      };
      state.cameraError = '';
      render();
    } else if (action === 'fill-demo-product') {
      stopCameraStream();
      state.answers.product = {
        front: Mascot.getProductDemoPhoto('front'),
        back: Mascot.getProductDemoPhoto('back'),
        demoScanned: true
      };
      state.cameraError = '';
      render();
    } else if (action === 'switch-tab') {
      state.homeTab = actionEl.getAttribute('data-tab');
      render();
      window.scrollTo(0, 0);
    } else if (action === 'toggle-ai') {
      state.aiOpen = !state.aiOpen;
      render();
      if (state.aiOpen) {
        var inputEl = document.getElementById('ai-chat-input');
        if (inputEl) inputEl.focus();
      }
    } else if (action === 'home-ai-mic') {
      toggleHomeAiMic();
    } else if (action === 'ai-chip') {
      submitAiPrompt(actionEl.getAttribute('data-prompt'));
    } else if (action === 'toggle-routine-step') {
      var stepId = actionEl.getAttribute('data-step-id');
      var nextVal = !state.checkedSteps[stepId];
      state.checkedSteps[stepId] = nextVal;
      if (nextVal) state.profile.glowXp += 10;
      var dash = Data.buildDashboardData(state.profile);
      var allDone = true;
      for (var i = 0; i < dash.routineSteps.length; i++) {
        if (!state.checkedSteps[dash.routineSteps[i].id]) {
          allDone = false;
          break;
        }
      }
      if (allDone) {
        state.profile.todayDone = true;
      }
      render();
      if (allDone) showToast('All steps done! +10 Glow XP');
    } else if (action === 'toggle-today') {
      state.profile.todayDone = !state.profile.todayDone;
      if (state.profile.todayDone) state.profile.glowXp += 15;
      render();
    } else if (action === 'log-product-use') {
      var loggedName = logProductUsage(actionEl.getAttribute('data-product-id'));
      render();
      if (loggedName) showToast('+10 XP · Logged ' + loggedName);
    } else if (action === 'buy-product') {
      var buyId = actionEl.getAttribute('data-product-id');
      var allOnline = Data.buildDashboardData(state.profile).onlineProducts;
      for (var b = 0; b < allOnline.length; b++) {
        if (allOnline[b].id === buyId) {
          var item = allOnline[b];
          var chosenName = item.inStock ? item.name : item.substituteName || item.name;
          addTrackedProduct({
            id: item.id,
            category: item.category,
            name: chosenName,
            daysUsed: 1,
            targetDays: 30,
            status: 'Day 1 tracking',
            statusTone: 'calm',
            usedToday: true
          });
          render();
          showToast('Added to Products You’re Using');
          break;
        }
      }
    } else if (action === 'filter-products') {
      state.productCategory = actionEl.getAttribute('data-category');
      render();
    } else if (action === 'open-product') {
      var pid = actionEl.getAttribute('data-product-id');
      var allProds = Data.buildDashboardData(state.profile).onlineProducts;
      for (var p = 0; p < allProds.length; p++) {
        if (allProds[p].id === pid) {
          state.selectedProduct = allProds[p];
          state.modal = 'product_detail';
          render();
          break;
        }
      }
    } else if (action === 'next-tip') {
      state.tipIndex = (state.tipIndex + 1) % Data.DAILY_TIPS.length;
      render();
    } else if (action === 'select-yarn-voice') {
      var nextVoice = actionEl.getAttribute('data-voice-id');
      if (Voice && nextVoice) {
        Voice.setVoice(nextVoice);
        render();
      }
    } else if (action === 'open-modal') {
      state.modal = actionEl.getAttribute('data-modal');
      if (state.modal === 'voice_settings' && Voice) {
        Voice.loadVoices(false);
      }
      render();
    } else if (action === 'close-modal') {
      state.modal = null;
      state.selectedProduct = null;
      render();
    }
  });

  appEl.addEventListener('input', function (event) {
    if (!event.target) return;
    if (event.target.id === 'auth-name') {
      state.auth.name = event.target.value;
    } else if (event.target.id === 'auth-email') {
      state.auth.email = event.target.value;
    } else if (event.target.id === 'auth-password') {
      state.auth.password = event.target.value;
    } else if (event.target.id === 'ai-chat-input') {
      state.aiInput = event.target.value;
    } else if (event.target.id === 'voice-text-input') {
      state.voice.typedInput = event.target.value;
    } else if (event.target.id === 'yarn-api-key-input') {
      state.yarnKeyDraft = event.target.value;
    }
  });

  appEl.addEventListener('submit', function (event) {
    if (!event.target) return;
    if (event.target.id === 'auth-form') {
      event.preventDefault();
      submitAuth();
    } else if (event.target.id === 'ai-chat-form') {
      event.preventDefault();
      submitAiPrompt(state.aiInput);
    } else if (event.target.id === 'voice-chat-form') {
      event.preventDefault();
      handleVoiceReply(state.voice.typedInput);
    } else if (event.target.id === 'yarn-voice-form') {
      event.preventDefault();
      if (!Voice) return;
      state.yarnSaving = true;
      render();
      var chosenVoice = Voice.getStatus().voice;
      Voice.configureYarnGpt(state.yarnKeyDraft, chosenVoice, state.yarnPersist).then(function (status) {
        state.yarnSaving = false;
        state.yarnKeyDraft = '';
        render();
        var sample = "Hey there, I'm Ewà! Ready to help your skin glow naturally.";
        Voice.speak(sample);
        showToast(status.yarngptActive ? 'YarnGPT connected · ' + status.voice : 'Voice set to ' + status.voice);
      });
    }
  });

  appEl.addEventListener('change', function (event) {
    if (!event.target) return;
    if (event.target.id === 'ewa-file-input') {
      var file = event.target.files && event.target.files[0];
      handleFileUpload(file);
    } else if (event.target.id === 'yarn-persist-check') {
      state.yarnPersist = Boolean(event.target.checked);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && state.modal) {
      state.modal = null;
      state.selectedProduct = null;
      render();
      return;
    }

    if (event.key === 'Enter' && !state.modal && state.screen === 'quiz') {
      var activeEl = document.activeElement;
      if (activeEl && activeEl.getAttribute('data-action') === 'select-option') {
        return;
      }
      var q = VISUAL_STEPS[state.stepIndex];
      if (q && isStepValid(q)) {
        advanceQuiz();
      }
    }
  });

  window.addEventListener('beforeunload', function () {
    stopAllAudio();
    stopCameraStream();
  });

  if (Voice && Voice.onStatusChange) {
    Voice.onStatusChange(function () {
      if (state.modal === 'voice_settings') {
        render();
      } else if (state.screen === 'voice_intro') {
        syncBubbleDom();
      }
    });
  }

  render();
  // Duolingo-style pink splash, then zoom into auth (or straight Home for returning users)
  scheduleSplash();
})();
