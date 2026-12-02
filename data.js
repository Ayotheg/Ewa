(function () {
  var QUESTIONS = [
    {
      id: 'skinFeel',
      title: "What's your skin type?",
      subtitle: "Pick yours if you already know it — or take our quick test if you're not sure.",
      type: 'single',
      mood: 'fact',
      factLabel: 'Skin fact',
      factText:
        'Skin can feel oily and dehydrated at the same time — harsh soaps strip natural oil and make your face produce even more.',
      options: [
        {
          id: 'oily',
          label: 'Oily',
          hint: 'Shiny across forehead, nose, or cheeks by midday',
          icon: 'sun_drop'
        },
        {
          id: 'dry',
          label: 'Dry',
          hint: 'Feels tight, stretched, or rough in patches',
          icon: 'feather_wind'
        },
        {
          id: 'combination',
          label: 'Combination',
          hint: 'Oily T-zone (forehead & nose), calm or dry cheeks',
          icon: 'yin_drop'
        },
        {
          id: 'balanced',
          label: 'Normal / Balanced',
          hint: 'Generally calm — neither too oily nor too dry',
          icon: 'smile_leaf'
        }
      ],
      skinTest: {
        title: "Let's find your skin type",
        subtitle: 'Around 12pm, touch your cheek and forehead. What do you feel?',
        factLabel: 'Quick test',
        factText:
          'Wash with plain water, wait about 1 hour without cream, then gently touch your cheek and forehead.',
        options: [
          {
            id: 'oily',
            label: 'Slick or shiny all over',
            hint: 'Fingers pick up shine on cheeks and forehead',
            icon: 'sun_drop',
            resultLabel: 'Likely Oily skin'
          },
          {
            id: 'dry',
            label: 'Tight, dry, or rough',
            hint: 'Feels stretched after washing or slightly flaky',
            icon: 'feather_wind',
            resultLabel: 'Likely Dry skin'
          },
          {
            id: 'combination',
            label: 'Shiny forehead/nose, calm cheeks',
            hint: 'Oily in the center, normal or dry on the sides',
            icon: 'yin_drop',
            resultLabel: 'Likely Combination skin'
          },
          {
            id: 'balanced',
            label: 'Soft and comfortable',
            hint: 'Neither greasy nor tight most days',
            icon: 'smile_leaf',
            resultLabel: 'Likely Balanced skin'
          }
        ]
      }
    },
    {
      id: 'faceZones',
      title: 'Snap each part of your face',
      subtitle:
        'Each zone behaves differently — take a live photo or upload a clear shot for your forehead, cheeks, and jawline.',
      type: 'zones',
      mood: 'camera',
      factLabel: 'Quick tip',
      factText:
        'Stand near natural window light with a bare face — soft daylight gives the clearest read across your forehead, cheeks, and jawline.',
      zones: [
        {
          id: 'forehead',
          label: 'Forehead',
          hint: 'Midday shine & tiny bumps'
        },
        {
          id: 'cheeks',
          label: 'Cheeks',
          hint: 'Pores, dryness & dark spots'
        },
        {
          id: 'jawline',
          label: 'Jawline',
          hint: 'Breakouts & razor bumps'
        }
      ]
    },
    {
      id: 'budget',
      title: "What's a comfortable skincare budget for you?",
      subtitle:
        'Next we will check what you already own before suggesting anything new. Prices shown are approximate.',
      type: 'single',
      mood: 'budget',
      factLabel: 'Skin fact',
      factText:
        'Pricey serums are not automatically better. A gentle cleanser, simple moisturizer, and daily sunscreen solve most everyday skin struggles.',
      options: [
        {
          id: 'lean',
          label: 'Under ₦10,000',
          hint: 'Pharmacy staples that do the job gently',
          icon: 'coin_lean'
        },
        {
          id: 'steady',
          label: '₦10,000 – ₦25,000',
          hint: 'Solid everyday cleanser, moisturizer & sunscreen',
          icon: 'wallet_steady'
        },
        {
          id: 'comfortable',
          label: '₦25,000 – ₦50,000',
          hint: 'Core basics plus one gentle targeted step',
          icon: 'bag_comfort'
        },
        {
          id: 'zero',
          label: 'Use what I have — ₦0 now',
          hint: 'Start with free habits and what is already on your shelf',
          icon: 'recycle_zero'
        }
      ]
    },
    {
      id: 'productScan',
      title: 'Scan what you already use',
      subtitle:
        'Snap or upload the front and back of a product you use so Ewà checks the ingredients before recommending anything new.',
      type: 'product_scan',
      mood: 'fact',
      factLabel: 'Ingredient tip',
      factText:
        'Before spending money on new bottles, checking your current shelf often spots the one ingredient quietly causing bumps or dryness.'
    }
  ];

  var DAILY_TIPS = [
    "Don't touch your face — hands carry oil and bacteria from phones, keys, and desks.",
    'The skin around your lips is thin, so avoid applying active products directly there.',
    'Pat your face dry with a clean towel instead of rubbing hard.',
    'Give a gentle new product 2–4 weeks before switching — unless it stings, burns, or irritates.',
    'Change or flip your pillowcase every few days if you notice breakouts along your cheek or jawline.'
  ];

  var SKIN_META = {
    oily: {
      label: 'Oily',
      summary: 'Active oil production through midday, especially across your T-zone. Light gel hydration keeps shine calm without stripping.'
    },
    dry: {
      label: 'Dry',
      summary: 'Your barrier loses moisture quickly after washing. Mild fragrance-free cleansing and damp-skin moisturizing soften tightness.'
    },
    combination: {
      label: 'Combination',
      summary: 'Extra midday shine on the forehead and nose while cheeks stay calmer or drier. Balanced, lightweight steps work best.'
    },
    balanced: {
      label: 'Balanced',
      summary: 'Steady moisture and calm texture most days. A consistent gentle cleanser, light lotion, and SPF keep your barrier healthy.'
    }
  };

  var BUDGET_MAP = {
    lean: 'Under ₦10,000',
    steady: '₦10k – ₦25k',
    comfortable: '₦25k – ₦50k',
    zero: '₦0 (Use what you have)'
  };

  function getGreeting() {
    var hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function getZoneInsights(skinId, zones) {
    var z = zones || {};
    if (skinId === 'oily') {
      return [
        {
          id: 'forehead',
          zoneName: 'Forehead',
          status: 'Extra shine',
          tone: 'warn',
          note: 'Visible midday oiliness and mild congestion near the hairline.',
          action: 'Cleanse gently twice daily; skip heavy hair pomades near edges.',
          photoUrl: z.forehead || null
        },
        {
          id: 'cheeks',
          zoneName: 'Cheeks',
          status: 'Mild pores',
          tone: 'watch',
          note: 'Some visible pore texture and faint post-blemish marks.',
          action: 'Use oil-free gel moisture + daily SPF 30+ so marks fade evenly.',
          photoUrl: z.cheeks || null
        },
        {
          id: 'jawline',
          zoneName: 'Jawline',
          status: 'Watch gently',
          tone: 'watch',
          note: 'Occasional bumps along the jaw or beard/chin area.',
          action: 'Avoid touching your jaw at your desk; flip pillowcases regularly.',
          photoUrl: z.jawline || null
        }
      ];
    }

    if (skinId === 'dry') {
      return [
        {
          id: 'forehead',
          zoneName: 'Forehead',
          status: 'Mild dryness',
          tone: 'watch',
          note: 'Fine dry lines or tightness shortly after rinsing.',
          action: 'Switch from bar soaps to a non-foaming mild facial wash.',
          photoUrl: z.forehead || null
        },
        {
          id: 'cheeks',
          zoneName: 'Cheeks',
          status: 'Needs moisture',
          tone: 'warn',
          note: 'Cheek barrier feels tight and sensitive to scented creams.',
          action: 'Apply lotion while skin is still slightly damp after washing.',
          photoUrl: z.cheeks || null
        },
        {
          id: 'jawline',
          zoneName: 'Jawline',
          status: 'Calm',
          tone: 'calm',
          note: 'Generally steady texture with occasional rough patches.',
          action: 'Seal dry spots at night with a thin layer of plain barrier cream.',
          photoUrl: z.jawline || null
        }
      ];
    }

    if (skinId === 'balanced') {
      return [
        {
          id: 'forehead',
          zoneName: 'Forehead',
          status: 'Balanced',
          tone: 'calm',
          note: 'Smooth tone with light, healthy midday glow.',
          action: 'Maintain your gentle cleanser and daily morning sunscreen.',
          photoUrl: z.forehead || null
        },
        {
          id: 'cheeks',
          zoneName: 'Cheeks',
          status: 'Calm',
          tone: 'calm',
          note: 'Even texture and comfortable moisture levels.',
          action: 'Keep products simple — avoid over-exfoliating healthy skin.',
          photoUrl: z.cheeks || null
        },
        {
          id: 'jawline',
          zoneName: 'Jawline',
          status: 'Steady',
          tone: 'calm',
          note: 'Minimal congestion; occasional bump after shaving or sweat.',
          action: 'Rinse sweat promptly after workouts and use clean towels.',
          photoUrl: z.jawline || null
        }
      ];
    }

    return [
      {
        id: 'forehead',
        zoneName: 'Forehead',
        status: 'Oily T-zone',
        tone: 'warn',
        note: 'Midday shine collects across the center of the forehead.',
        action: 'Focus gentle gel cleansing here without scrubbing hard.',
        photoUrl: z.forehead || null
      },
      {
        id: 'cheeks',
        zoneName: 'Cheeks',
        status: 'Calm & dry',
        tone: 'calm',
        note: 'Cheeks feel comfortable to slightly tight later in the day.',
        action: 'Add an extra pea-sized touch of soothing moisturizer on cheeks.',
        photoUrl: z.cheeks || null
      },
      {
        id: 'jawline',
        zoneName: 'Jawline',
        status: 'Mild spots',
        tone: 'watch',
        note: 'Occasional uneven marks or bumps near chin & jaw.',
        action: 'Daily no-white-cast SPF 30+ helps marks fade smoothly.',
        photoUrl: z.jawline || null
      }
    ];
  }

  function getScannedShelf(productScan) {
    var shelf = [];
    var hasUserScan =
      productScan && (productScan.front || productScan.back || productScan.demoScanned);

    if (hasUserScan) {
      shelf.push({
        id: 'user_scanned',
        name: productScan.demoScanned ? 'Glow Rich Face Cream (Scanned)' : 'Your Scanned Product',
        subtitle: 'Checked from your front & back scan',
        verdictTone: 'warn',
        verdictLabel: '2 ingredients to watch',
        flags: [
          'Cocoa Butter — may clog pores on oily or breakout-prone zones',
          'Added Fragrance — may irritate sensitive skin around cheeks & lips'
        ],
        frontUrl: productScan.front || null,
        backUrl: productScan.back || null
      });
    } else {
      shelf.push({
        id: 'sample_cream',
        name: 'Shea & Cocoa Body Cream',
        subtitle: 'Scanned from Ayo’s shelf · Back label',
        verdictTone: 'warn',
        verdictLabel: 'Best kept for body only',
        flags: [
          'Heavy Cocoa Butter & Coconut Oil — may clog pores on oily facial zones',
          'Perfume / Fragrance — may irritate freshly washed skin'
        ]
      });
    }

    shelf.push({
      id: 'gentle_wash',
      name: 'Simple Refreshing Facial Wash',
      subtitle: 'Scanned earlier · Back label',
      verdictTone: 'calm',
      verdictLabel: 'Looks gentle',
      flags: ['Soap-free & fragrance-free — gentle enough for morning and night use']
    });

    return shelf;
  }

  function getRoutineSteps(skinId, budgetId) {
    var isZero = budgetId === 'zero';
    var prices =
      budgetId === 'zero'
        ? { c: '~₦0 (Use current wash)', m: '~₦0 (Use current gel)', s: '~₦0 (Shade & towel)' }
        : budgetId === 'lean'
          ? { c: '~₦2,500 – ₦3,500', m: '~₦2,200 – ₦3,200', s: '~₦2,800 – ₦3,800' }
          : budgetId === 'comfortable'
            ? { c: '~₦7,000 – ₦10,500', m: '~₦7,500 – ₦11,500', s: '~₦8,000 – ₦12,000' }
            : { c: '~₦3,800 – ₦5,500', m: '~₦4,000 – ₦6,000', s: '~₦4,500 – ₦7,000' };

    return [
      {
        id: 'step_cleanse',
        timeTag: 'AM + PM',
        title: isZero
          ? 'Gentle 30-Second Rinse (Current Wash)'
          : skinId === 'dry'
            ? 'Mild Non-Foaming Facial Wash'
            : 'Gentle Gel Cleanser',
        why: isZero
          ? 'Wash gently with lukewarm water and pat dry with a clean towel — skip rough sponges.'
          : 'Removes sweat, dust, and excess oil without stripping your barrier.',
        price: prices.c,
        availability: isZero
          ? '0 cost · Scan bottle label if skin stings'
          : 'In local pharmacies · Substitute: mild fragrance-free baby wash'
      },
      {
        id: 'step_moisturize',
        timeTag: 'AM + PM',
        title: isZero
          ? 'Pea-Sized Light Cream (Skip Heavy Body Oils)'
          : skinId === 'oily'
            ? 'Oil-Free Hydrating Gel Lotion'
            : 'Soothing Barrier Cream',
        why: isZero
          ? 'Keeps cheeks calm without clogging your forehead or jawline.'
          : 'Balances moisture so skin does not overproduce midday oil or feel tight.',
        price: prices.m,
        availability: isZero
          ? '0 cost · Pause if new bumps appear'
          : 'Widely stocked · Substitute: plain panthenol or glycerin gel'
      },
      {
        id: 'step_spf',
        timeTag: 'AM',
        title: isZero
          ? 'Midday Shade & Hands-Off Habit'
          : 'No-White-Cast Daily Sunscreen (SPF 30+)',
        why: isZero
          ? 'Protects healing spots between 11am–3pm while you save for daily SPF.'
          : 'Stops dark marks from deepening in bright sun without chalky residue.',
        price: prices.s,
        availability: isZero
          ? '0 cost · Aim for SPF 30+ next'
          : 'Usually online & pharmacies · Substitute: fluid SPF lotion'
      }
    ];
  }

  function getOnlineProducts(skinId, budgetId) {
    var skinText = (SKIN_META[skinId] || SKIN_META.oily).label.toLowerCase();
    var isLean = budgetId === 'lean' || budgetId === 'zero';
    var isHigh = budgetId === 'comfortable';

    return [
      {
        id: 'prod_cleanser',
        category: 'Cleanser',
        name: isHigh ? 'Simple Water Boost Micellar Gel Wash' : 'Simple Refreshing Facial Wash Gel',
        size: '150ml · Fragrance-free',
        approxPrice: isHigh ? '~₦7,500' : isLean ? '~₦3,200' : '~₦4,800',
        matchReason: 'Soap-free gel texture suits ' + skinText + ' skin without leaving cheeks tight.',
        inStock: true,
        storeHint: 'MedPlus, HealthPlus & online stores'
      },
      {
        id: 'prod_moisturizer',
        category: 'Moisturizer',
        name:
          skinId === 'dry'
            ? 'CeraVe Moisturising Lotion (Travel Size)'
            : 'Nivea Soft Light Hydration Gel-Cream',
        size: skinId === 'dry' ? '88ml · Ceramides' : '100ml · Lightweight',
        approxPrice: isHigh ? '~₦9,500' : isLean ? '~₦2,600' : '~₦5,200',
        matchReason:
          skinId === 'oily'
            ? 'Absorbs fast on oily skin without heavy mineral-oil shine.'
            : 'Locks gentle hydration into ' + skinText + ' zones smoothly.',
        inStock: true,
        storeHint: 'Local pharmacies & Lagos beauty marts'
      },
      {
        id: 'prod_spf',
        category: 'Sunscreen',
        name: 'Skin Aqua UV Super Moisture Gel SPF 50+',
        size: '110g · No white cast',
        approxPrice: isHigh ? '~₦11,500' : isLean ? '~₦6,500' : '~₦8,500',
        matchReason: 'Sheer watery gel finish that feels invisible on deeper tones and ' + skinText + ' skin.',
        inStock: false,
        substituteName: 'Biore UV Aqua Rich Watery Essence (SPF 50+)',
        substitutePrice: '~₦7,800',
        storeHint: 'Currently low stock online · Substitute ready'
      },
      {
        id: 'prod_treatment',
        category: 'Treatment',
        name:
          skinId === 'dry'
            ? 'Cosrx Snail 96 Mucin Essence (Mini / Decant)'
            : 'The Ordinary Niacinamide 10% + Zinc 1% (or 5% Gentle Serum)',
        size: '30ml · Targeted step',
        approxPrice: isHigh ? '~₦11,000' : isLean ? '~₦4,200' : '~₦6,800',
        matchReason:
          skinId === 'oily' || skinId === 'combination'
            ? 'Helps calm midday shine and gradually even out old dark marks.'
            : 'Calms dryness and supports a smoother skin barrier.',
        inStock: true,
        storeHint: 'Verified skincare retailers online'
      },
      {
        id: 'prod_lip_sun',
        category: 'Sunscreen',
        name: 'Vaseline Aloe Fresh Lip & Cheek Balm + SPF Fluid',
        size: 'Duo staple · Travel-friendly',
        approxPrice: '~₦3,000',
        matchReason: 'Protects thin lip-border skin while staying gentle and budget-friendly.',
        inStock: true,
        storeHint: 'Supermarkets & neighborhood pharmacies'
      }
    ];
  }

  function buildCalendarData(baseStreakDays, todayDone) {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var todayDate = now.getDate();

    var monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    var firstDay = new Date(year, month, 1).getDay();
    var startOffset = (firstDay + 6) % 7; // Monday = 0
    var daysInMonth = new Date(year, month + 1, 0).getDate();

    var streakStart = Math.max(1, todayDate - baseStreakDays);
    var days = [];
    for (var d = 1; d <= daysInMonth; d++) {
      var isFuture = d > todayDate;
      var isToday = d === todayDate;
      var inRecentStreak = baseStreakDays > 0 && d >= streakStart && d < todayDate;
      var earlierHabit = baseStreakDays > 0 && !isFuture && d < streakStart && (d % 3 === 1 || d % 5 === 0);
      var completed = isToday ? Boolean(todayDone) : inRecentStreak || earlierHabit;
      var hasPhotoCheck = !isFuture && completed && (d % 3 === 0 || isToday);

      days.push({
        day: d,
        isFuture: isFuture,
        isToday: isToday,
        completed: completed,
        hasPhotoCheck: hasPhotoCheck
      });
    }

    var streakCount = todayDone ? baseStreakDays + 1 : baseStreakDays;

    var weekdayShorts = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var weekdayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    var todayMidnight = new Date(year, month, todayDate);
    var todayWeekday = (now.getDay() + 6) % 7;
    var weekStrip = [];
    for (var w = 0; w < 7; w++) {
      var cellDate = new Date(year, month, todayDate - todayWeekday + w);
      var cellDay = cellDate.getDate();
      var cellMonth = cellDate.getMonth();
      var cellYear = cellDate.getFullYear();
      var cellIsToday = cellDay === todayDate && cellMonth === month && cellYear === year;
      var cellIsFuture = cellDate > todayMidnight;
      var cellCompleted = false;

      if (cellIsToday) {
        cellCompleted = Boolean(todayDone);
      } else if (!cellIsFuture) {
        if (cellMonth === month && cellYear === year && days[cellDay - 1]) {
          cellCompleted = days[cellDay - 1].completed;
        } else if (baseStreakDays > 0) {
          var daysAgo = Math.round((todayMidnight - cellDate) / 86400000);
          cellCompleted = daysAgo > 0 && daysAgo <= baseStreakDays;
        }
      }

      weekStrip.push({
        shortLabel: weekdayShorts[w],
        letter: weekdayLetters[w],
        day: cellDay,
        isToday: cellIsToday,
        isFuture: cellIsFuture,
        completed: cellCompleted
      });
    }

    return {
      monthLabel: monthNames[month] + ' ' + year,
      startOffset: startOffset,
      todayDate: todayDate,
      streakCount: streakCount,
      weekStrip: weekStrip,
      days: days
    };
  }

  function buildDashboardData(profile) {
    var skinId = profile.skinFeel || 'oily';
    var budgetId = profile.budget || 'steady';
    var skinMeta = SKIN_META[skinId] || SKIN_META.oily;
    var baseStreak = typeof profile.baseStreakDays === 'number' ? profile.baseStreakDays : 6;

    return {
      greeting: getGreeting(),
      name: profile.name || 'Ayo',
      skinTypeLabel: skinMeta.label,
      skinSummary: skinMeta.summary,
      budgetLabel: BUDGET_MAP[budgetId] || BUDGET_MAP.steady,
      zoneInsights: getZoneInsights(skinId, profile.zones),
      scannedShelf: getScannedShelf(profile.product),
      routineSteps: getRoutineSteps(skinId, budgetId),
      onlineProducts: getOnlineProducts(skinId, budgetId),
      calendar: buildCalendarData(baseStreak, profile.todayDone)
    };
  }

  function getInitialTrackedProducts() {
    return [
      {
        id: 'prod_cleanser',
        category: 'Cleanser',
        name: 'Simple Refreshing Facial Wash Gel',
        daysUsed: 14,
        targetDays: 30,
        status: 'Gentle',
        statusTone: 'calm',
        usedToday: false
      },
      {
        id: 'prod_moisturizer',
        category: 'Moisturizer',
        name: 'Nivea Soft Light Hydration Gel-Cream',
        daysUsed: 9,
        targetDays: 30,
        status: 'Gentle',
        statusTone: 'calm',
        usedToday: false
      }
    ];
  }

  function processAiChat(rawMessage, currentState, dash) {
    var msg = (rawMessage || '').trim();
    var lower = msg.toLowerCase();
    var patch = {};
    var badge = '';
    var reply = '';

    // 1. Name update ("call me X" / "my name is X")
    var nameMatch = msg.match(/(?:call me|my name is|i am)\s+([A-Za-zÀ-ÿ]{2,18})/i);
    if (nameMatch && nameMatch[1]) {
      var nextName = nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
      patch.name = nextName;
      badge = 'Updated profile name';
      reply = 'Got it, ' + nextName + '! I updated your Home greeting to ' + nextName + '.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 2. Skin type updates
    if (
      lower.indexOf('dry') !== -1 ||
      lower.indexOf('tight') !== -1 ||
      lower.indexOf('flaky') !== -1
    ) {
      patch.skinFeel = 'dry';
      badge = 'Updated Skin type -> Dry';
      reply =
        'Updated your profile to Dry skin. I refreshed your skin zones, routine, and Online Products to focus on gentle hydration.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (
      lower.indexOf('combination') !== -1 ||
      lower.indexOf('combo') !== -1 ||
      lower.indexOf('t-zone') !== -1
    ) {
      patch.skinFeel = 'combination';
      badge = 'Updated Skin type -> Combination';
      reply =
        'Switched your skin profile to Combination. Your zone plan and product recommendations now balance your T-zone and cheeks.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (lower.indexOf('oily') !== -1 || lower.indexOf('greasy') !== -1 || lower.indexOf('shiny') !== -1) {
      patch.skinFeel = 'oily';
      badge = 'Updated Skin type -> Oily';
      reply =
        'Updated your skin type to Oily. Your routine and product picks now prioritize oil-free gel hydration and lightweight SPF.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (lower.indexOf('balanced') !== -1 || lower.indexOf('normal') !== -1) {
      patch.skinFeel = 'balanced';
      badge = 'Updated Skin type -> Balanced';
      reply =
        'Updated your profile to Balanced skin! Your Home routine and product matches now focus on simple daily maintenance.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 3. Budget updates
    if (
      lower.indexOf('under 10') !== -1 ||
      lower.indexOf('10k') !== -1 ||
      lower.indexOf('10,000') !== -1 ||
      lower.indexOf('cheaper') !== -1 ||
      lower.indexOf('low budget') !== -1
    ) {
      patch.budget = 'lean';
      badge = 'Updated Budget -> Under ₦10,000';
      reply =
        'Adjusted your budget to Under ₦10,000 and updated approximate prices across your routine and online products.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (lower.indexOf('25k') !== -1 || lower.indexOf('25,000') !== -1 || lower.indexOf('50k') !== -1) {
      patch.budget = lower.indexOf('50') !== -1 ? 'comfortable' : 'steady';
      badge = 'Updated Budget -> ' + (patch.budget === 'comfortable' ? '₦25k–₦50k' : '₦10k–₦25k');
      reply =
        'Updated your budget tier on Home and adjusted your product recommendations accordingly.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (lower.indexOf('₦0') !== -1 || lower.indexOf('zero') !== -1 || lower.indexOf('no budget') !== -1 || lower.indexOf('use what i have') !== -1) {
      patch.budget = 'zero';
      badge = 'Updated Budget -> ₦0';
      reply =
        'Switched you to ₦0 (Use what I have). Your routine now focuses on gentle free habits and auditing your current shelf.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 4. Mark routine / streak done
    if (
      (lower.indexOf('done') !== -1 || lower.indexOf('complete') !== -1 || lower.indexOf('finished') !== -1) &&
      (lower.indexOf('routine') !== -1 || lower.indexOf('today') !== -1 || lower.indexOf('streak') !== -1)
    ) {
      patch.markTodayDone = true;
      badge = 'Marked today’s routine done';
      reply =
        'Nice consistency! I checked off today’s routine steps and marked today on your monthly streak calendar.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 5. Stinging / irritation on a tracked product
    if (lower.indexOf('sting') !== -1 || lower.indexOf('burn') !== -1 || lower.indexOf('irritat') !== -1) {
      patch.pauseProductKeyword = lower.indexOf('wash') !== -1 || lower.indexOf('cleanser') !== -1 ? 'cleanser' : 'moisturizer';
      badge = 'Paused irritating product';
      reply =
        'Good call listening to your skin — this formula may irritate your barrier. I marked it as Paused in Products You’re Using. Stick to plain water + a gentle staple for a few days.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 6. Buying / adding or logging a product
    if (
      lower.indexOf('bought') !== -1 ||
      lower.indexOf('buy') !== -1 ||
      lower.indexOf('ordered') !== -1 ||
      lower.indexOf('add ') !== -1
    ) {
      var candidate = null;
      var prods = dash.onlineProducts || [];
      for (var i = 0; i < prods.length; i++) {
        var catLower = prods[i].category.toLowerCase();
        var nameLower = prods[i].name.toLowerCase();
        if (
          (lower.indexOf('sunscreen') !== -1 || lower.indexOf('spf') !== -1) && catLower === 'sunscreen'
        ) {
          candidate = prods[i];
          break;
        }
        if (lower.indexOf('niacinamide') !== -1 || lower.indexOf('serum') !== -1 || lower.indexOf('treatment') !== -1) {
          if (catLower === 'treatment') {
            candidate = prods[i];
            break;
          }
        }
        if (lower.indexOf('cleanser') !== -1 || lower.indexOf('wash') !== -1) {
          if (catLower === 'cleanser') {
            candidate = prods[i];
            break;
          }
        }
        if (lower.indexOf('cream') !== -1 || lower.indexOf('moisturizer') !== -1 || lower.indexOf('lotion') !== -1) {
          if (catLower === 'moisturizer') {
            candidate = prods[i];
            break;
          }
        }
        if (nameLower.indexOf('biore') !== -1 && lower.indexOf('biore') !== -1) {
          candidate = prods[i];
          break;
        }
      }
      if (!candidate && prods.length > 0) {
        candidate = prods[2] || prods[0];
      }
      if (candidate) {
        var addName = candidate.inStock ? candidate.name : candidate.substituteName || candidate.name;
        patch.addProduct = {
          id: candidate.id,
          category: candidate.category,
          name: addName,
          daysUsed: 1,
          targetDays: 30,
          status: 'Day 1 tracking',
          statusTone: 'calm',
          usedToday: true
        };
        badge = 'Added to Products You’re Using';
        reply =
          'Added ' + addName + ' to your "Products You’re Using" tracker on Home (Day 1 / 30). Give it 2–4 gentle weeks unless it stings or irritates.';
        return { reply: reply, patch: patch, badge: badge };
      }
    }

    if (lower.indexOf('used ') !== -1 || lower.indexOf('log ') !== -1) {
      patch.logProductKeyword = lower.indexOf('sunscreen') !== -1 || lower.indexOf('spf') !== -1
        ? 'sunscreen'
        : lower.indexOf('cream') !== -1 || lower.indexOf('moisturizer') !== -1
          ? 'moisturizer'
          : 'cleanser';
      badge = 'Logged product usage';
      reply = 'Logged today’s usage in your Products You’re Using tracker on Home!';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 7. View switching
    if (lower.indexOf('show product') !== -1 || lower.indexOf('online product') !== -1) {
      patch.homeTab = 'products';
      badge = 'Opened Products tab';
      reply = 'Switched your main view to Products Online matched for ' + dash.skinTypeLabel + ' skin.';
      return { reply: reply, patch: patch, badge: badge };
    }
    if (lower.indexOf('my skin') !== -1 || lower.indexOf('zones') !== -1 || lower.indexOf('shelf') !== -1) {
      patch.homeTab = 'skin';
      badge = 'Opened My Skin tab';
      reply = 'Switched to My Skin so you can check your Forehead, Cheeks, Jawline, and scanned shelf.';
      return { reply: reply, patch: patch, badge: badge };
    }

    // 8. General non-diagnostic skincare answers
    if (lower.indexOf('dark spot') !== -1 || lower.indexOf('hyperpigmentation') !== -1 || lower.indexOf('marks') !== -1) {
      return {
        reply:
          'For dark spots, daily SPF 30+ is the biggest difference-maker so marks stop darkening in the sun. You can pair it with a gentle 4–5% niacinamide serum at night — avoid harsh scrubs that may irritate.',
        patch: {},
        badge: ''
      };
    }
    if (lower.indexOf('lip') !== -1) {
      return {
        reply:
          'The skin around your lips is extra thin, so avoid applying strong acne washes or active serums there — stick to a plain protective balm.',
        patch: {},
        badge: ''
      };
    }
    if (lower.indexOf('acne') !== -1 || lower.indexOf('bump') !== -1 || lower.indexOf('pimple') !== -1) {
      return {
        reply:
          'Keep things simple: gentle cleanser, light non-clogging gel moisturizer, and hands off your face during the day. Heavy body creams or fragrances may clog pores or irritate.',
        patch: {},
        badge: ''
      };
    }

    return {
      reply:
        'I can update your Home dashboard directly — try saying "My skin feels dry now", "Drop budget under ₦10k", "I bought sunscreen", or "Mark today’s routine done".',
      patch: {},
      badge: ''
    };
  }

  /* ---------- Voice onboarding parsing (name + free-form skin description) ---------- */

  function parseName(raw) {
    var text = String(raw || '').trim();
    if (!text) return null;
    text = text
      .replace(/[.!?,]/g, ' ')
      .replace(/^(hi|hello|hey|ehn|ok|okay|so)\s+/i, '')
      .replace(/^(you can call me|just call me|call me|my name is|my name's|i am|i'm|im|it is|it's|its|na|this is)\s+/i, '')
      .trim();
    var words = text.split(/\s+/);
    for (var i = 0; i < words.length; i++) {
      var w = words[i].replace(/[^A-Za-zÀ-ÿ'-]/g, '');
      if (w.length >= 2) {
        w = w.slice(0, 18);
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      }
    }
    return null;
  }

  function parseSkinDescription(raw) {
    var t = String(raw || '').toLowerCase();
    var result = { skinType: null, unsure: false, concerns: [] };
    if (!t.trim()) return result;

    if (/acne|pimple|breakout|break out|bump/.test(t)) result.concerns.push('Breakouts');
    if (/dark spot|hyperpig|dark mark|marks|uneven|discolou?r/.test(t)) result.concerns.push('Dark spots');
    if (/sensitiv|sting|burn|itch|react|irritat/.test(t)) result.concerns.push('Sensitivity');
    if (/razor|shav/.test(t)) result.concerns.push('Razor bumps');
    if (/pore/.test(t)) result.concerns.push('Visible pores');

    if (/not sure|don'?t know|dont know|no idea|dunno|unsure|i'?m confused/.test(t)) {
      result.unsure = true;
    }

    var hasOily = /oil|shin|greas|sweat|slick/.test(t);
    var hasDry = /dry|tight|flak|rough|ash|peel|stretch/.test(t);

    if (/combo|combination|t-?zone|mix|both|forehead.*(only|but)|nose.*(only|but)/.test(t) || (hasOily && hasDry)) {
      result.skinType = 'combination';
    } else if (hasOily) {
      result.skinType = 'oily';
    } else if (hasDry) {
      result.skinType = 'dry';
    } else if (/normal|balanced|fine|okay|\bok\b|calm|good|soft|comfortable/.test(t)) {
      result.skinType = 'balanced';
    }

    if (result.skinType) result.unsure = false;
    return result;
  }

  window.EwaData = {
    QUESTIONS: QUESTIONS,
    DAILY_TIPS: DAILY_TIPS,
    SKIN_META: SKIN_META,
    BUDGET_MAP: BUDGET_MAP,
    parseName: parseName,
    parseSkinDescription: parseSkinDescription,
    getInitialTrackedProducts: getInitialTrackedProducts,
    processAiChat: processAiChat,
    buildDashboardData: buildDashboardData
  };
})();
