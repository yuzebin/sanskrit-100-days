(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SanskritIAST = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VOWELS = {
    ai: 'ऐ',
    au: 'औ',
    a: 'अ',
    ā: 'आ',
    i: 'इ',
    ī: 'ई',
    u: 'उ',
    ū: 'ऊ',
    ṛ: 'ऋ',
    ṝ: 'ॠ',
    ḷ: 'ऌ',
    ḹ: 'ॡ',
    e: 'ए',
    o: 'ओ'
  };

  var MATRAS = {
    ai: 'ै',
    au: 'ौ',
    a: '',
    ā: 'ा',
    i: 'ि',
    ī: 'ी',
    u: 'ु',
    ū: 'ू',
    ṛ: 'ृ',
    ṝ: 'ॄ',
    ḷ: 'ॢ',
    ḹ: 'ॣ',
    e: 'े',
    o: 'ो'
  };

  var CONSONANTS = {
    kh: 'ख',
    gh: 'घ',
    ch: 'छ',
    jh: 'झ',
    ṭh: 'ठ',
    ḍh: 'ढ',
    th: 'थ',
    dh: 'ध',
    ph: 'फ',
    bh: 'भ',
    k: 'क',
    g: 'ग',
    ṅ: 'ङ',
    c: 'च',
    j: 'ज',
    ñ: 'ञ',
    ṭ: 'ट',
    ḍ: 'ड',
    ṇ: 'ण',
    t: 'त',
    d: 'द',
    n: 'न',
    p: 'प',
    b: 'ब',
    m: 'म',
    y: 'य',
    r: 'र',
    l: 'ल',
    v: 'व',
    ś: 'श',
    ṣ: 'ष',
    s: 'स',
    h: 'ह'
  };

  var VIRAMA = '्';
  var ANUSVARA = 'ं';
  var VISARGA = 'ः';
  var AVAGRAHA = 'ऽ';
  var DANDA = '।';
  var DOUBLE_DANDA = '॥';

  var DEV_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  var RESIDUAL_LATIN_RE = /[A-Za-zāīūṛṝḷḹṅñṭḍṇśṣṃḥṁ]/;

  function normalizeInput(text) {
    return String(text || '')
      .normalize('NFC')
      .replace(/ṛ\u0304/gi, 'ṝ')
      .replace(/Ṛ\u0304/g, 'ṝ')
      .replace(/ḷ\u0304/gi, 'ḹ')
      .replace(/Ḷ\u0304/g, 'ḹ')
      .replace(/ṁ/gi, 'ṃ')
      .replace(/[’‘]/g, "'")
      .replace(/\/\//g, '॥')
      .replace(/(^|\s)\/(\s|$)/g, '$1।$2')
      .replace(/\/$/gm, '।')
      .toLowerCase();
  }

  function matchTwo(s, i, table) {
    if (i + 1 < s.length) {
      var pair = s.slice(i, i + 2);
      if (Object.prototype.hasOwnProperty.call(table, pair)) {
        return pair;
      }
    }
    return null;
  }

  function isDevanagariChar(ch) {
    if (!ch) return false;
    var code = ch.charCodeAt(0);
    return code >= 0x0900 && code <= 0x097f;
  }

  function iastToDevanagari(text) {
    var s = normalizeInput(text);
    var out = '';
    var i = 0;

    while (i < s.length) {
      var ch = s[i];

      if (ch === '|' && s[i + 1] === '|') {
        out += DOUBLE_DANDA;
        i += 2;
        continue;
      }
      if (ch === '|') {
        out += DANDA;
        i += 1;
        continue;
      }
      if (ch === 'ṃ') {
        out += ANUSVARA;
        i += 1;
        continue;
      }
      if (ch === 'ḥ') {
        out += VISARGA;
        i += 1;
        continue;
      }
      if (ch === "'") {
        // Merge preceding whitespace when avagraha follows a Devanagari word (e.g. saṅgo 'stv -> सङ्गोऽस्त्व्)
        var trimmed = out.replace(/[ \t]+$/, '');
        if (trimmed.length < out.length && trimmed.length > 0 && isDevanagariChar(trimmed[trimmed.length - 1])) {
          out = trimmed + AVAGRAHA;
        } else {
          out += AVAGRAHA;
        }
        i += 1;
        continue;
      }

      var cKey = matchTwo(s, i, CONSONANTS);
      if (!cKey && Object.prototype.hasOwnProperty.call(CONSONANTS, ch)) {
        cKey = ch;
      }
      if (cKey) {
        out += CONSONANTS[cKey];
        i += cKey.length;

        var nextV = matchTwo(s, i, VOWELS);
        if (!nextV && i < s.length && Object.prototype.hasOwnProperty.call(VOWELS, s[i])) {
          nextV = s[i];
        }
        if (nextV) {
          out += MATRAS[nextV];
          i += nextV.length;
        } else {
          out += VIRAMA;
        }
        continue;
      }

      var vKey = matchTwo(s, i, VOWELS);
      if (!vKey && Object.prototype.hasOwnProperty.call(VOWELS, ch)) {
        vKey = ch;
      }
      if (vKey) {
        out += VOWELS[vKey];
        i += vKey.length;
        continue;
      }

      out += ch;
      i += 1;
    }

    return out;
  }

  function toDevanagariDigits(str) {
    return String(str || '').replace(/[0-9]/g, function (d) {
      return DEV_DIGITS[Number(d)];
    });
  }

  function hasResidualLatin(str) {
    return RESIDUAL_LATIN_RE.test(String(str || ''));
  }

  return {
    VOWELS: VOWELS,
    MATRAS: MATRAS,
    CONSONANTS: CONSONANTS,
    iastToDevanagari: iastToDevanagari,
    toDevanagariDigits: toDevanagariDigits,
    hasResidualLatin: hasResidualLatin
  };
});
