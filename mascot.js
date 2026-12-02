(function () {
  var svgUid = 0;

  function nextId(prefix) {
    svgUid += 1;
    return prefix + '_' + svgUid;
  }

  /**
   * Minimalist continuous-line editorial artwork with blush-pink & warm-peach glow.
   */
  function renderHeroIllustration() {
    var auraGrad = nextId('ewaAura');
    var peachGrad = nextId('ewaPeach');

    return (
      '<svg class="hero-svg" viewBox="0 0 320 230" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minimalist editorial face profile and botanical leaf illustration">' +
        '<defs>' +
          '<radialGradient id="' + auraGrad + '" cx="48%" cy="46%" r="52%">' +
            '<stop offset="0%" stop-color="#FFD6E6" stop-opacity="0.78"/>' +
            '<stop offset="58%" stop-color="#FFF0F6" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#FCF9FA" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + peachGrad + '" cx="68%" cy="62%" r="40%">' +
            '<stop offset="0%" stop-color="#FFE4D1" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#FCF9FA" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +

        '<circle cx="160" cy="112" r="102" fill="url(#' + auraGrad + ')"/>' +
        '<circle cx="192" cy="138" r="68" fill="url(#' + peachGrad + ')"/>' +

        '<!-- Subtle orbital stillness rings -->' +
        '<circle cx="160" cy="114" r="76" stroke="#171316" stroke-opacity="0.08" stroke-width="1"/>' +
        '<ellipse cx="160" cy="126" rx="84" ry="26" transform="rotate(-14 160 126)" stroke="#E93E78" stroke-opacity="0.18" stroke-width="1.2"/>' +

        '<!-- Continuous single-line serene profile -->' +
        '<path d="M188 52 C164 48 144 62 140 84 L129 107 C126 113 130 118 136 119 L136 127 C136 132 138 136 142 138 L141 146 C141 153 147 158 156 158 L168 158 C178 158 186 168 189 188" stroke="#171316" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M174 58 C196 66 208 92 204 122 C201 140 194 156 198 184" stroke="#171316" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M148 93 Q155 98 162 93" stroke="#171316" stroke-width="1.7" stroke-linecap="round"/>' +
        '<path d="M141 134 C146 136 151 135 154 133" stroke="#171316" stroke-width="1.4" stroke-linecap="round"/>' +

        '<!-- Resting botanical sprig -->' +
        '<path d="M114 156 C128 152 140 144 152 132" stroke="#171316" stroke-width="1.45" stroke-linecap="round"/>' +
        '<path d="M138 143 C131 129 120 124 109 128 C111 140 122 148 138 143 Z" fill="#171316"/>' +
        '<path d="M134 147 C146 157 160 156 166 145 C154 140 142 140 134 147 Z" fill="#FFFFFF" stroke="#171316" stroke-width="1.4" stroke-linejoin="round"/>' +

        '<!-- Tiny serene spark -->' +
        '<path d="M214 66 L216 72 L222 74 L216 76 L214 82 L212 76 L206 74 L212 72 Z" fill="#E93E78"/>' +
        '<circle cx="102" cy="88" r="3" fill="#FF8C5A" opacity="0.85"/>' +
      '</svg>'
    );
  }

  /**
   * Ewà's pink magic bubble mascot.
   * state: 'idle' | 'speaking' | 'listening' | 'thinking' | 'happy' | 'sleepy'
   * The face parts are toggled with CSS classes (see .bubble-mascot in styles.css).
   */
  function renderBubbleMascot(state, size, extraClass) {
    var st = state || 'idle';
    var s = size || 200;
    var body = nextId('bbBody');
    var rim = nextId('bbRim');
    var gloss = nextId('bbGloss');
    var cheek = nextId('bbCheek');
    var star = nextId('bbStar');

    function sparkle(x, y, r, cls) {
      return (
        '<path class="bb-sparkle ' + (cls || '') + '" d="M' + x + ' ' + (y - r) +
        ' Q' + (x + r * 0.18) + ' ' + (y - r * 0.18) + ' ' + (x + r) + ' ' + y +
        ' Q' + (x + r * 0.18) + ' ' + (y + r * 0.18) + ' ' + x + ' ' + (y + r) +
        ' Q' + (x - r * 0.18) + ' ' + (y + r * 0.18) + ' ' + (x - r) + ' ' + y +
        ' Q' + (x - r * 0.18) + ' ' + (y - r * 0.18) + ' ' + x + ' ' + (y - r) + ' Z" fill="url(#' + star + ')"/>'
      );
    }

    return (
      '<svg class="bubble-mascot is-' + st + (extraClass ? ' ' + extraClass : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ewà, the pink magic bubble">' +
        '<defs>' +
          '<radialGradient id="' + body + '" cx="38%" cy="30%" r="78%">' +
            '<stop offset="0%" stop-color="#FFC2DA"/>' +
            '<stop offset="45%" stop-color="#FF6FA3"/>' +
            '<stop offset="100%" stop-color="#D81F63"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + rim + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="78%" stop-color="#FFFFFF" stop-opacity="0"/>' +
            '<stop offset="100%" stop-color="#FFE1EE" stop-opacity="0.85"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + gloss + '" x1="60" y1="40" x2="96" y2="86" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + cheek + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#FF3D7F" stop-opacity="0.75"/>' +
            '<stop offset="100%" stop-color="#FF3D7F" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + star + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FFE38A"/>' +
            '<stop offset="100%" stop-color="#FFB13D"/>' +
          '</linearGradient>' +
        '</defs>' +

        '<ellipse class="bb-shadow" cx="100" cy="186" rx="50" ry="7" fill="#B0124E" opacity="0.16"/>' +

        '<g class="bb-float">' +
          '<g class="bb-body">' +
            '<path d="M100 22 C146 22 178 56 178 100 C178 146 146 176 100 176 C54 176 22 146 22 100 C22 56 54 22 100 22 Z" fill="url(#' + body + ')"/>' +
            '<path d="M100 22 C146 22 178 56 178 100 C178 146 146 176 100 176 C54 176 22 146 22 100 C22 56 54 22 100 22 Z" fill="url(#' + rim + ')"/>' +
            '<ellipse cx="72" cy="58" rx="26" ry="14" transform="rotate(-28 72 58)" fill="url(#' + gloss + ')"/>' +
            '<circle cx="52" cy="84" r="5" fill="#FFFFFF" opacity="0.7"/>' +
            '<circle cx="146" cy="142" r="3" fill="#FFFFFF" opacity="0.45"/>' +
          '</g>' +

          // Cheeks
          '<ellipse cx="58" cy="118" rx="15" ry="9" fill="url(#' + cheek + ')"/>' +
          '<ellipse cx="142" cy="118" rx="15" ry="9" fill="url(#' + cheek + ')"/>' +

          // Open eyes (idle / speaking / listening / thinking)
          '<g class="bb-eyes-open">' +
            '<g class="bb-eye">' +
              '<ellipse cx="76" cy="96" rx="13" ry="16" fill="#FFFFFF"/>' +
              '<ellipse class="bb-pupil" cx="78" cy="99" rx="8" ry="10" fill="#2A0F1C"/>' +
              '<circle class="bb-pupil" cx="81" cy="94" r="3" fill="#FFFFFF"/>' +
            '</g>' +
            '<g class="bb-eye">' +
              '<ellipse cx="124" cy="96" rx="13" ry="16" fill="#FFFFFF"/>' +
              '<ellipse class="bb-pupil" cx="126" cy="99" rx="8" ry="10" fill="#2A0F1C"/>' +
              '<circle class="bb-pupil" cx="129" cy="94" r="3" fill="#FFFFFF"/>' +
            '</g>' +
          '</g>' +

          // Happy eyes ^ ^
          '<g class="bb-eyes-happy">' +
            '<path d="M63 100 Q76 84 89 100" stroke="#2A0F1C" stroke-width="6" stroke-linecap="round"/>' +
            '<path d="M111 100 Q124 84 137 100" stroke="#2A0F1C" stroke-width="6" stroke-linecap="round"/>' +
          '</g>' +

          // Sleepy eyes – –
          '<g class="bb-eyes-sleepy">' +
            '<path d="M64 98 Q76 106 88 98" stroke="#2A0F1C" stroke-width="5" stroke-linecap="round"/>' +
            '<path d="M112 98 Q124 106 136 98" stroke="#2A0F1C" stroke-width="5" stroke-linecap="round"/>' +
          '</g>' +

          // Mouths
          '<path class="bb-mouth-smile" d="M86 124 Q100 138 114 124" stroke="#2A0F1C" stroke-width="5" stroke-linecap="round"/>' +
          '<g class="bb-mouth-talk">' +
            '<ellipse cx="100" cy="130" rx="11" ry="9" fill="#5A0F2C"/>' +
            '<ellipse cx="100" cy="134" rx="6" ry="3.5" fill="#FF7FAA"/>' +
          '</g>' +
          '<path class="bb-mouth-o" d="M100 122 m-6 6 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" fill="#5A0F2C"/>' +
          '<path class="bb-mouth-grin" d="M82 122 Q100 146 118 122 Z" fill="#5A0F2C" stroke="#2A0F1C" stroke-width="3" stroke-linejoin="round"/>' +
        '</g>' +

        // Floating magic sparkles
        sparkle(170, 34, 11, 'sp-1') +
        sparkle(28, 46, 7, 'sp-2') +
        sparkle(182, 120, 6, 'sp-3') +
        sparkle(18, 150, 8, 'sp-4') +
      '</svg>'
    );
  }

  /**
   * Small version of the bubble mascot for companions, chat headers & FAB.
   */
  function renderMiniMascot(mood, size) {
    var map = { fact: 'idle', camera: 'listening', budget: 'happy', celebrate: 'happy' };
    return renderBubbleMascot(map[mood] || 'idle', size || 48, 'is-mini');
  }

  /**
   * Legacy pearl-orb mascot (kept for reference, no longer used).
   */
  function renderPearlOrb(mood, size) {
    var m = mood || 'fact';
    var s = size || 48;
    var sphereGrad = nextId('orbSphere');
    var rimGrad = nextId('orbRim');
    var glossGrad = nextId('orbGloss');
    var face = '';
    var glint = '';

    if (m === 'camera') {
      face =
        '<path d="M19.5 23.5 Q21.5 21.5 23.5 23.5" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M26.5 23.5 Q28.5 21.5 30.5 23.5" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M22.2 28.2 Q25 30.6 27.8 28.2" stroke="#361423" stroke-width="1.7" stroke-linecap="round"/>';
      glint = '<circle cx="38" cy="14" r="3" fill="#E93E78"/>';
    } else if (m === 'budget') {
      face =
        '<path d="M19.5 23.2 Q21.2 24.8 22.9 23.2" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M27.1 23.2 Q28.8 24.8 30.5 23.2" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M22 28.5 Q25 31.2 28 28.5" stroke="#361423" stroke-width="1.7" stroke-linecap="round"/>';
      glint = '<circle cx="37.5" cy="14.5" r="2.8" fill="#FF8C42"/>';
    } else if (m === 'celebrate') {
      face =
        '<path d="M18.8 24 Q20.8 21.6 22.8 24" stroke="#361423" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M27.2 24 Q29.2 21.6 31.2 24" stroke="#361423" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M21.4 28.2 Q25 31.8 28.6 28.2" stroke="#361423" stroke-width="1.8" stroke-linecap="round"/>';
      glint =
        '<path d="M38 10 L39.2 13 L42 14 L39.2 15 L38 18 L36.8 15 L34 14 L36.8 13 Z" fill="#E93E78"/>';
    } else {
      face =
        '<path d="M19.2 23.2 Q21 25 22.8 23.2" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M27.2 23.2 Q29 25 30.8 23.2" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M21.8 28.2 Q25 31 28.2 28.2" stroke="#361423" stroke-width="1.75" stroke-linecap="round"/>';
      glint = '<circle cx="37.5" cy="13.5" r="2.6" fill="#E93E78" opacity="0.88"/>';
    }

    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="' + sphereGrad + '" cx="38%" cy="32%" r="68%">' +
            '<stop offset="0%" stop-color="#FFFFFF"/>' +
            '<stop offset="68%" stop-color="#FFF1F6"/>' +
            '<stop offset="100%" stop-color="#F9C4D9"/>' +
          '</radialGradient>' +
          '<linearGradient id="' + rimGrad + '" x1="8" y1="8" x2="42" y2="42" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
            '<stop offset="100%" stop-color="#F490B5" stop-opacity="0.72"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + glossGrad + '" x1="16" y1="10" x2="26" y2="20" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>' +
            '<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<circle cx="25" cy="25" r="21" fill="url(#' + sphereGrad + ')" stroke="url(#' + rimGrad + ')" stroke-width="1.5"/>' +
        '<ellipse cx="20" cy="15.5" rx="7" ry="3.2" transform="rotate(-18 20 15.5)" fill="url(#' + glossGrad + ')"/>' +
        face +
        glint +
      '</svg>'
    );
  }

  /**
   * Headspace-inspired calm rising dome in Ewà rose-pink with serene expression.
   */
  function renderBreatheOrb() {
    var domeGrad = nextId('breatheDome');
    return (
      '<svg class="breathe-svg" viewBox="0 0 280 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + domeGrad + '" x1="140" y1="18" x2="140" y2="150" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FF78A5"/>' +
            '<stop offset="100%" stop-color="#E93E78"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path d="M18 150 C34 72 82 26 140 26 C198 26 246 72 262 150 Z" fill="url(#' + domeGrad + ')"/>' +
        '<path d="M108 78 Q116 86 124 78" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M156 78 Q164 86 172 78" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M118 96 Q140 112 162 96" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  /**
   * Me+-inspired glossy 3D warm orange streak flame emblem.
   */
  function renderStreakFlame(size) {
    var s = size || 80;
    var outerGrad = nextId('flameOuter');
    var innerGrad = nextId('flameInner');
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + outerGrad + '" x1="40" y1="8" x2="40" y2="72" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFB142"/>' +
            '<stop offset="52%" stop-color="#FF7828"/>' +
            '<stop offset="100%" stop-color="#F25613"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + innerGrad + '" x1="40" y1="28" x2="40" y2="66" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="#FFE082"/>' +
            '<stop offset="100%" stop-color="#FF963B"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<path d="M43 10 C48 22 61 28 61 45 C61 59.5 51.5 70 39.5 70 C27.5 70 19 60 19 46 C19 35 26 27 32 22.5 C32 29.5 36.5 33 40 33 C37.5 24 39.5 16 43 10 Z" fill="url(#' + outerGrad + ')"/>' +
        '<path d="M41 32 C45 38 51 42 51 50.5 C51 58.2 46 64 39.5 64 C33 64 28.5 58.5 28.5 51 C28.5 45 32 40.5 35.5 38 C35.5 41.5 37.8 43.2 40 43.2 C38.8 39 39.5 35 41 32 Z" fill="url(#' + innerGrad + ')"/>' +
      '</svg>'
    );
  }

  /**
   * Inline SVG data URLs for each face zone sample ('forehead' | 'cheeks' | 'jawline').
   */
  function getZoneDemoPhoto(zone) {
    var highlight = '';
    if (zone === 'forehead') {
      highlight =
        '<ellipse cx="120" cy="64" rx="34" ry="16" fill="#FFEAD8" opacity="0.55" stroke="#E93E78" stroke-width="2" stroke-dasharray="5 4"/>';
    } else if (zone === 'cheeks') {
      highlight =
        '<circle cx="94" cy="108" r="18" fill="#FFD3DF" opacity="0.48" stroke="#E93E78" stroke-width="2" stroke-dasharray="5 4"/>' +
        '<circle cx="146" cy="108" r="18" fill="#FFD3DF" opacity="0.48" stroke="#E93E78" stroke-width="2" stroke-dasharray="5 4"/>';
    } else {
      highlight =
        '<path d="M76 116 Q120 166 164 116" fill="none" stroke="#E93E78" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 5"/>';
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">' +
        '<defs>' +
          '<linearGradient id="zbg" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FDF2F6"/>' +
            '<stop offset="100%" stop-color="#F6EFF3"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="240" height="180" fill="url(#zbg)"/>' +
        '<ellipse cx="120" cy="95" rx="48" ry="58" fill="#AE6F4E"/>' +
        '<path d="M72 86 C72 52 94 34 120 34 C146 34 168 52 168 86 C160 66 142 58 120 58 C98 58 80 66 72 86 Z" fill="#1F181D"/>' +
        '<circle cx="102" cy="92" r="3.4" fill="#23191F"/>' +
        '<circle cx="138" cy="92" r="3.4" fill="#23191F"/>' +
        '<path d="M108 123 Q120 131 132 123" stroke="#6E3926" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
        highlight +
      '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /**
   * Inline SVG data URLs for product scan demo ('front' | 'back').
   */
  function getProductDemoPhoto(side) {
    var content = '';
    if (side === 'front') {
      content =
        '<rect x="78" y="34" width="84" height="118" rx="18" fill="#FFFFFF" stroke="#EADCE4" stroke-width="2"/>' +
        '<rect x="98" y="18" width="44" height="20" rx="5" fill="#E93E78"/>' +
        '<rect x="90" y="64" width="60" height="58" rx="8" fill="#FDF2F6"/>' +
        '<text x="120" y="90" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="11" fill="#171316">GLOW</text>' +
        '<text x="120" y="105" text-anchor="middle" font-family="sans-serif" font-size="9" fill="#6C6168">FACE CREAM</text>';
    } else {
      content =
        '<rect x="72" y="28" width="96" height="126" rx="14" fill="#FFFFFF" stroke="#EADCE4" stroke-width="2"/>' +
        '<text x="86" y="54" font-family="sans-serif" font-weight="700" font-size="9" fill="#171316">INGREDIENTS:</text>' +
        '<line x1="86" y1="68" x2="152" y2="68" stroke="#DFD4DA" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="86" y1="82" x2="148" y2="82" stroke="#E93E78" stroke-opacity="0.65" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="86" y1="96" x2="142" y2="96" stroke="#DFD4DA" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="86" y1="110" x2="150" y2="110" stroke="#F59E0B" stroke-opacity="0.7" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="86" y1="124" x2="130" y2="124" stroke="#DFD4DA" stroke-width="4" stroke-linecap="round"/>';
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180">' +
        '<rect width="240" height="180" fill="#FDF2F6"/>' +
        content +
      '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  /**
   * Minimalist iOS-style 1.75px line icons inheriting currentColor.
   */
  function renderIcon(name, size) {
    var s = size || 20;
    var icons = {
      back: '<path d="M15 6 L9 12 L15 18"/>',
      chevron: '<path d="M7 10 L12 15 L17 10"/>',
      check: '<path d="M5.5 12.5 L10 17 L18.5 8"/>',
      x: '<path d="M6.5 6.5 L17.5 17.5 M17.5 6.5 L6.5 17.5"/>',
      calendar:
        '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/>' +
        '<line x1="4" y1="10" x2="20" y2="10"/>' +
        '<line x1="8.5" y1="3.5" x2="8.5" y2="6.5"/>' +
        '<line x1="15.5" y1="3.5" x2="15.5" y2="6.5"/>',
      shopping_bag:
        '<path d="M6 8.5 H18 L19 19.5 H5 L6 8.5 Z"/>' +
        '<path d="M9 8.5 V6.8 C9 5.2 10.3 4 12 4 C13.7 4 15 5.2 15 6.8 V8.5"/>',
      alert:
        '<circle cx="12" cy="12" r="9"/>' +
        '<line x1="12" y1="8" x2="12" y2="12.5"/>' +
        '<circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none"/>',
      smartphone:
        '<rect x="7" y="3" width="10" height="18" rx="2.2"/>' +
        '<line x1="11" y1="18" x2="13" y2="18"/>',
      home:
        '<path d="M4 10.5 L12 4 L20 10.5 V19 C20 19.8 19.3 20.5 18.5 20.5 H5.5 C4.7 20.5 4 19.8 4 19 Z"/>' +
        '<path d="M9.5 20.5 V14 H14.5 V20.5"/>',
      sliders:
        '<line x1="4" y1="7" x2="20" y2="7"/>' +
        '<circle cx="9" cy="7" r="2" fill="#FFFFFF"/>' +
        '<line x1="4" y1="12.5" x2="20" y2="12.5"/>' +
        '<circle cx="15" cy="12.5" r="2" fill="#FFFFFF"/>' +
        '<line x1="4" y1="18" x2="20" y2="18"/>' +
        '<circle cx="10" cy="18" r="2" fill="#FFFFFF"/>',
      bottle:
        '<rect x="9" y="3.5" width="6" height="3.5" rx="1"/>' +
        '<rect x="7" y="7" width="10" height="13.5" rx="2.5"/>' +
        '<line x1="9.5" y1="12" x2="14.5" y2="12"/>',
      external:
        '<path d="M14 5 H19 V10"/>' +
        '<path d="M10 14 L19 5"/>' +
        '<path d="M19 14 V18.5 C19 19.3 18.3 20 17.5 20 H5.5 C4.7 20 4 19.3 4 18.5 V6.5 C4 5.7 4.7 5 5.5 5 H10"/>',
      message:
        '<path d="M20 12 C20 16.1 16.4 19.5 12 19.5 C10.6 19.5 9.3 19.2 8.2 18.6 L4.5 19.5 L5.5 16.1 C4.9 14.9 4.5 13.5 4.5 12 C4.5 7.9 8.1 4.5 12.5 4.5 C16.7 4.5 20 7.9 20 12 Z"/>',
      send:
        '<path d="M20 4 L11 13"/>' +
        '<path d="M20 4 L13.8 20 L10.6 13.4 L4 10.2 L20 4 Z"/>',
      plus:
        '<line x1="12" y1="5" x2="12" y2="19"/>' +
        '<line x1="5" y1="12" x2="19" y2="12"/>',
      layers:
        '<path d="M12 3.5 L20 8 L12 12.5 L4 8 Z"/>' +
        '<path d="M4 12.5 L12 17 L20 12.5"/>' +
        '<path d="M4 16.5 L12 21 L20 16.5"/>',
      clock:
        '<circle cx="12" cy="12" r="8.5"/>' +
        '<path d="M12 7.5 V12 L15 13.8"/>',
      pause:
        '<line x1="9.5" y1="6.5" x2="9.5" y2="17.5"/>' +
        '<line x1="14.5" y1="6.5" x2="14.5" y2="17.5"/>',
      camera:
        '<path d="M4 8.5 C4 7.4 4.9 6.5 6 6.5 H8.4 L9.8 4.5 H14.2 L15.6 6.5 H18 C19.1 6.5 20 7.4 20 8.5 V17.5 C20 18.6 19.1 19.5 18 19.5 H6 C4.9 19.5 4 18.6 4 17.5 Z"/>' +
        '<circle cx="12" cy="13" r="3.2"/>',
      upload:
        '<path d="M12 15.5 V5.5 M8.5 9 L12 5.5 L15.5 9"/>' +
        '<path d="M5 16.5 V18 C5 19.1 5.9 20 7 20 H17 C18.1 20 19 19.1 19 18 V16.5"/>',
      image:
        '<rect x="4" y="5" width="16" height="14" rx="2.5"/>' +
        '<circle cx="9" cy="9.5" r="1.4"/>' +
        '<path d="M5.5 17 L10.2 12.5 L13.5 15.5 L16 13.2 L18.5 17"/>',
      refresh:
        '<path d="M4.5 12 A7.5 7.5 0 0 1 17.2 6.8 L19 8.5 M19 4.5 V8.5 H15"/>' +
        '<path d="M19.5 12 A7.5 7.5 0 0 1 6.8 17.2 L5 15.5 M5 19.5 V15.5 H9"/>',
      shield:
        '<path d="M12 3.8 L18.8 6.6 V11.8 C18.8 16 15.8 19.2 12 20.5 C8.2 19.2 5.2 16 5.2 11.8 V6.6 L12 3.8 Z"/>' +
        '<path d="M9.5 12.2 L11.2 13.9 L14.8 10.3"/>',
      flame:
        '<path d="M12.5 3.5 C14.5 7 18 9 18 13.8 C18 17.4 15.3 20.5 12 20.5 C8.7 20.5 6 17.5 6 14 C6 11.2 7.8 9.2 9.4 7.8 C9.5 9.8 10.6 10.8 11.4 10.8 C10.8 8.2 11.4 5.5 12.5 3.5 Z"/>',
      bulb:
        '<path d="M9.5 17.5 H14.5 M10.2 20.5 H13.8"/>' +
        '<path d="M12 3.5 C8.5 3.5 6 6 6 9.3 C6 11.4 7.1 13 8.4 14.2 C9 14.7 9.4 15.4 9.5 16 H14.5 C14.6 15.4 15 14.7 15.6 14.2 C16.9 13 18 11.4 18 9.3 C18 6 15.5 3.5 12 3.5 Z"/>',
      scan:
        '<path d="M4 8.5 V5.5 C4 4.7 4.7 4 5.5 4 H8.5 M15.5 4 H18.5 C19.3 4 20 4.7 20 5.5 V8.5 M20 15.5 V18.5 C20 19.3 19.3 20 18.5 20 H15.5 M8.5 20 H5.5 C4.7 20 4 19.3 4 18.5 V15.5"/>' +
        '<line x1="7" y1="12" x2="17" y2="12"/>',
      face_check:
        '<circle cx="12" cy="12" r="8.5"/>' +
        '<circle cx="9.3" cy="10.5" r="0.9" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.7" cy="10.5" r="0.9" fill="currentColor" stroke="none"/>' +
        '<path d="M9.2 14.6 Q12 16.8 14.8 14.6"/>',
      sun_drop:
        '<circle cx="12" cy="12" r="4"/>' +
        '<path d="M12 3.5 V5.5 M12 18.5 V20.5 M3.5 12 H5.5 M18.5 12 H20.5 M6 6 L7.4 7.4 M16.6 16.6 L18 18 M18 6 L16.6 7.4 M7.4 16.6 L6 18"/>',
      feather_wind:
        '<path d="M4 9 H14.5 C16.2 9 17.5 7.8 17.5 6.3 C17.5 4.9 16.3 3.9 14.9 4.1"/>' +
        '<path d="M4 13.5 H17.5 C19 13.5 20 14.6 20 16 C20 17.4 18.9 18.5 17.5 18.5"/>' +
        '<path d="M4 17.5 H11.5"/>',
      yin_drop:
        '<path d="M12 3.5 C15 7.5 18 10.6 18 14.5 C18 17.8 15.3 20.5 12 20.5 C8.7 20.5 6 17.8 6 14.5 C6 10.6 9 7.5 12 3.5 Z"/>' +
        '<path d="M12 4 V20"/>',
      smile_leaf:
        '<path d="M5.5 17.5 C5.5 10.2 10.6 5.5 18.5 5.5 C18.5 13.4 13.8 18.5 6.5 18.5 C5.9 18.5 5.5 18.1 5.5 17.5 Z"/>' +
        '<path d="M7.5 16.5 L13.5 10.5"/>',
      coin_lean:
        '<circle cx="12" cy="12" r="8"/>' +
        '<path d="M9.5 15 V9 L14.5 15 V9 M8.5 11.2 H15.5 M8.5 13 H15.5"/>',
      wallet_steady:
        '<rect x="4" y="6.5" width="16" height="11.5" rx="2.8"/>' +
        '<path d="M14.8 10.8 H20 V13.8 H14.8 C14 13.8 13.3 13.1 13.3 12.3 C13.3 11.5 14 10.8 14.8 10.8 Z"/>',
      bag_comfort:
        '<path d="M6 8.5 H18 L19 19.5 H5 L6 8.5 Z"/>' +
        '<path d="M9 8.5 V6.8 C9 5.2 10.3 4 12 4 C13.7 4 15 5.2 15 6.8 V8.5"/>',
      recycle_zero:
        '<circle cx="12" cy="12" r="8"/>' +
        '<path d="M9.2 11.2 L12 8.4 L14.8 11.2 M12 8.4 V15.6"/>',
      swap:
        '<path d="M6.5 8.5 H17.5 L14.8 5.8 M17.5 15.5 H6.5 L9.2 18.2"/>',
      sparkles:
        '<path d="M12 4 L13.6 8.6 L18.2 10.2 L13.6 11.8 L12 16.4 L10.4 11.8 L5.8 10.2 L10.4 8.6 Z"/>' +
        '<path d="M18.2 14.8 L18.9 16.8 L20.9 17.5 L18.9 18.2 L18.2 20.2 L17.5 18.2 L15.5 17.5 L17.5 16.8 Z"/>',
      droplet:
        '<path d="M12 3.5 C15.8 8.5 18.5 12.2 18.5 15.5 C18.5 19.1 15.6 21.5 12 21.5 C8.4 21.5 5.5 19.1 5.5 15.5 C5.5 12.2 8.2 8.5 12 3.5 Z"/>',
      mic:
        '<rect x="9" y="3.5" width="6" height="11" rx="3"/>' +
        '<path d="M5.5 11.5 C5.5 15.1 8.4 18 12 18 C15.6 18 18.5 15.1 18.5 11.5"/>' +
        '<line x1="12" y1="18" x2="12" y2="21"/>',
      keyboard:
        '<rect x="3" y="6" width="18" height="12" rx="2.5"/>' +
        '<path d="M7 10 H7.01 M10.5 10 H10.51 M14 10 H14.01 M17 10 H17.01 M7 14 H17"/>',
      volume:
        '<path d="M4.5 9.5 H8 L12.5 5.5 V18.5 L8 14.5 H4.5 Z"/>' +
        '<path d="M16 9 C17.2 10.2 17.2 13.8 16 15 M18.5 6.5 C21 9 21 15 18.5 17.5"/>',
      mute:
        '<path d="M4.5 9.5 H8 L12.5 5.5 V18.5 L8 14.5 H4.5 Z"/>' +
        '<path d="M16 9.5 L20.5 14 M20.5 9.5 L16 14"/>',
      arrow_right:
        '<path d="M5 12 H19 M13.5 6.5 L19 12 L13.5 17.5"/>',
      stop:
        '<rect x="7" y="7" width="10" height="10" rx="2"/>',
      user:
        '<circle cx="12" cy="8.5" r="3.5"/>' +
        '<path d="M5.8 19.5 C5.8 16.2 8.6 14 12 14 C15.4 14 18.2 16.2 18.2 19.5"/>'
    };

    var body = icons[name] || icons.sparkles;
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        body +
      '</svg>'
    );
  }

  window.EwaMascot = {
    renderHeroIllustration: renderHeroIllustration,
    renderMiniMascot: renderMiniMascot,
    renderBubbleMascot: renderBubbleMascot,
    renderBreatheOrb: renderBreatheOrb,
    renderStreakFlame: renderStreakFlame,
    getZoneDemoPhoto: getZoneDemoPhoto,
    getProductDemoPhoto: getProductDemoPhoto,
    renderIcon: renderIcon
  };
})();
