(function () {
  'use strict';

  var STORAGE_KEY = 'sanskrit_100days_v1';
  var DATA = globalThis.SANSKRIT_DATA;
  var IAST = globalThis.SanskritIAST;
  var STEP_META = [
    { key: 'recite', tag: '背', label: '背 · 2 分钟', secs: 120, hint: '大声诵读 3 遍，先求上口不求懂' },
    { key: 'words', tag: '词', label: '词 · 3 分钟', secs: 180, hint: '手写一遍 IAST，只看形状不拆语法' },
    { key: 'step', tag: '一步', label: '一步 · 4 分钟', secs: 240, hint: '今天只做这一个动作，到点就停' },
    { key: 'line', tag: '一行', label: '一行 · 1 分钟', secs: 60, hint: '记下锚点答案，可一键导出 day-NNN.md' }
  ];

  var VERSE_MAP = Object.create(null);
  DATA.verses.forEach(function (v) {
    VERSE_MAP[v.id] = v;
  });

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function defaultState() {
    return {
      version: 1,
      days: {},
      prefs: {
        hideIast: false,
        maskWords: false,
        speechRate: 0.85
      }
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      var base = defaultState();
      base.days = parsed.days && typeof parsed.days === 'object' ? parsed.days : {};
      if (parsed.prefs && typeof parsed.prefs === 'object') {
        base.prefs.hideIast = Boolean(parsed.prefs.hideIast);
        base.prefs.maskWords = Boolean(parsed.prefs.maskWords);
        var r = Number(parsed.prefs.speechRate);
        if ([0.7, 0.85, 1.0].indexOf(r) >= 0) base.prefs.speechRate = r;
      }
      return base;
    } catch (err) {
      return defaultState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }

  function getEntry(dayNum) {
    var key = String(dayNum);
    if (!state.days[key] || typeof state.days[key] !== 'object') {
      state.days[key] = {
        steps: [false, false, false, false],
        anchor: '',
        note: '',
        reviewNote: '',
        updatedAt: ''
      };
    }
    var e = state.days[key];
    if (!Array.isArray(e.steps) || e.steps.length !== 4) {
      e.steps = [false, false, false, false];
    }
    return e;
  }

  function doneStepsCount(dayNum) {
    var e = state.days[String(dayNum)];
    if (!e || !Array.isArray(e.steps)) return 0;
    return e.steps.filter(Boolean).length;
  }

  function completedDaysCount() {
    var c = 0;
    for (var d = 1; d <= 100; d++) {
      if (doneStepsCount(d) === 4) c++;
    }
    return c;
  }

  function firstIncompleteDay() {
    for (var d = 1; d <= 100; d++) {
      if (doneStepsCount(d) < 4) return d;
    }
    return 100;
  }

  function parseInitialDay() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = Number(params.get('day'));
      if (Number.isInteger(q) && q >= 1 && q <= 100) return q;
    } catch (err) {
      // Fallback below
    }
    return firstIncompleteDay();
  }

  function getDayData(dayNum) {
    return DATA.days[dayNum - 1];
  }

  function getBlockData(blockId) {
    return DATA.blocks[blockId - 1];
  }

  var curDay = parseInitialDay();
  var curStep = 0;
  var activeVerseId = getDayData(curDay).recite.verseId;
  var timeLeft = STEP_META[curStep].secs;
  var timerId = null;
  var isRunning = false;
  var audioCtx = null;
  var drawerTab = 'alphabet';
  var verseQuery = '';
  var speechNotice = '';
  var revealedWords = {};

  function pickFirstUndoneStep(dayNum) {
    var idx = getEntry(dayNum).steps.findIndex(function (v) { return !v; });
    return idx >= 0 ? idx : 0;
  }

  curStep = pickFirstUndoneStep(curDay);
  timeLeft = STEP_META[curStep].secs;

  function $(id) {
    return document.getElementById(id);
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('on');
    }, 2000);
  }

  function fmtTime(secs) {
    var m = Math.floor(secs / 60);
    var s = secs % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function playGentleBell() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === 'suspended' && audioCtx.resume) {
        audioCtx.resume().catch(function () {});
      }
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var t = audioCtx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    } catch (err) {
      // Audio playback may be blocked by browser policy.
    }
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    isRunning = false;
  }

  function resetTimer() {
    stopTimer();
    timeLeft = STEP_META[curStep].secs;
    renderTimer();
  }

  function toggleTimer() {
    if (isRunning) {
      stopTimer();
      renderTimer();
      return;
    }
    if (timeLeft <= 0) timeLeft = STEP_META[curStep].secs;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && !audioCtx) audioCtx = new Ctx();
    } catch (err) {}
    isRunning = true;
    renderTimer();
    timerId = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        stopTimer();
        playGentleBell();
        toast('时间到 · 停不停由你决定');
      }
      renderTimer();
    }, 1000);
  }

  function renderTimer() {
    var el = $('timerDisplay');
    if (!el) return;
    el.textContent = fmtTime(timeLeft);
    el.classList.toggle('idle', !isRunning && timeLeft === STEP_META[curStep].secs);
    el.classList.toggle('over', timeLeft === 0);
    $('btnTimer').textContent = isRunning ? '暂停' : (timeLeft === 0 ? '重来' : '开始');
  }

  // Safe Web Speech API helper
  function findSanskritVoice() {
    try {
      if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return null;
      var voices = window.speechSynthesis.getVoices() || [];
      var sa = voices.find(function (v) { return /^sa(\b|[-_])/i.test(v.lang); });
      if (sa) return sa;
      var hi = voices.find(function (v) { return /^hi(\b|[-_])/i.test(v.lang); });
      if (hi) return hi;
      return null;
    } catch (err) {
      return null;
    }
  }

  function stopSpeech() {
    try {
      if ('speechSynthesis' in window && window.speechSynthesis.cancel) {
        window.speechSynthesis.cancel();
      }
    } catch (err) {}
  }

  function speakText(devText, label) {
    try {
      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
        speechNotice = '当前浏览器不支持 Web Speech 朗读，请直接跟着 IAST 慢念。';
        renderSpeechHint();
        toast('浏览器不支持语音朗读');
        return;
      }
      var voice = findSanskritVoice();
      if (!voice) {
        speechNotice = '当前设备未检测到梵语/印地语（sa/hi）语音包，已自动跳过朗读，建议慢读天城体。';
        renderSpeechHint();
        toast('缺少 sa/hi 语音包，可先自行跟读');
        return;
      }
      stopSpeech();
      var clean = String(devText || '').replace(/[।॥]/g, '। ');
      var u = new SpeechSynthesisUtterance(clean);
      u.voice = voice;
      u.lang = voice.lang || 'hi-IN';
      u.rate = state.prefs.speechRate || 0.85;
      u.onerror = function () {
        speechNotice = '朗读未能启动（系统语音服务暂不可用），请直接跟读文本。';
        renderSpeechHint();
      };
      speechNotice = '使用语音：' + voice.name + '（' + voice.lang + '） · ' + u.rate.toFixed(2).replace(/\.00$/, '.0') + 'x';
      renderSpeechHint();
      window.speechSynthesis.speak(u);
      if (label) toast('朗读：' + label);
    } catch (err) {
      speechNotice = '朗读功能暂不可用，不影响跟练。';
      renderSpeechHint();
    }
  }

  function renderSpeechHint() {
    var el = $('speechHint');
    if (el) {
      el.textContent = speechNotice || '优先调用浏览器 sa/hi 语音包；若设备无语音包会温和提示。';
    }
  }

  function buildDaySelect() {
    var sel = $('daySelect');
    if (!sel) return;
    sel.innerHTML = DATA.days.map(function (d) {
      var mark = doneStepsCount(d.day) === 4 ? '✓ ' : '';
      var rv = d.isReview ? ' ⟲' : '';
      return '<option value="' + d.day + '">' + mark + 'Day ' + pad3(d.day) + ' · ' + esc(d.title) + rv + '</option>';
    }).join('');
    sel.value = String(curDay);
  }

  function updateUrlDay(d) {
    try {
      if (window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        url.searchParams.set('day', String(d));
        window.history.replaceState(null, '', url.toString());
      }
    } catch (err) {}
  }

  function renderHeader() {
    var d = getDayData(curDay);
    var b = getBlockData(d.block);
    $('dayMark').textContent = pad3(curDay);
    $('dayTitle').textContent = 'DAY ' + pad3(curDay) + ' · ' + d.title;
    $('dayMeta').textContent = '块 ' + b.id + ' · ' + b.name + '（' + b.range + '）' + (b.reciteHint ? ' · 背 ' + b.reciteHint : '');
    $('reviewBadge').classList.toggle('hidden', !d.isReview);
    $('checkpointBadge').classList.toggle('hidden', !d.isCheckpoint);
    $('prevDay').disabled = curDay <= 1;
    $('nextDay').disabled = curDay >= 100;
    buildDaySelect();
    document.title = 'Day ' + pad3(curDay) + ' · 梵语百日';
  }

  function renderRail() {
    var e = getEntry(curDay);
    var done = e.steps.filter(Boolean).length;
    $('stepNav').innerHTML = STEP_META.map(function (s, i) {
      var cls = 'step-row' + (i === curStep ? ' on' : '') + (e.steps[i] ? ' done' : '');
      return (
        '<li><button type="button" class="' + cls + '" data-step="' + i + '">' +
        '<span class="step-dot">' + (e.steps[i] ? '✓' : '') + '</span>' +
        '<span class="step-tag">' + s.tag + '</span>' +
        '<span class="step-min">' + Math.round(s.secs / 60) + '′</span>' +
        '</button></li>'
      );
    }).join('');
    $('stepNav').querySelectorAll('.step-row').forEach(function (btn) {
      btn.onclick = function () {
        curStep = Number(btn.dataset.step);
        resetTimer();
        renderRail();
        renderStage();
      };
    });
    $('dayBar').style.width = (done * 25) + '%';
    $('dayCount').textContent = done + ' / 4';
    $('globalCount').textContent = '累计 ' + completedDaysCount() + ' / 100';
  }

  function renderReciteStep(d) {
    var ids = [d.recite.verseId].concat(d.recite.extraVerseIds || []).filter(function (id, idx, arr) {
      return VERSE_MAP[id] && arr.indexOf(id) === idx;
    });
    if (ids.indexOf(activeVerseId) < 0) activeVerseId = ids[0];
    var v = VERSE_MAP[activeVerseId];
    var tabsHtml = ids.length > 1
      ? '<div class="verse-tabs">' + ids.map(function (id) {
          return '<button type="button" class="btn sm' + (id === v.id ? ' active' : '') + '" data-vid="' + esc(id) + '">Gītā ' + esc(id) + '</button>';
        }).join('') + '</div>'
      : '';

    var rate = state.prefs.speechRate;
    var hideIast = state.prefs.hideIast;
    var speakerHtml = v.speaker
      ? '<div class="verse-speaker"><span class="dev">' + esc(v.speakerDevanagari) + '</span><span class="iast">' + esc(v.speaker) + '</span>' + (v.speakerZh ? ' · ' + esc(v.speakerZh) : '') + '</div>'
      : '';

    var padacchedaRows = v.padaccheda.map(function (p) {
      return '<tr><td class="dev-sm">' + esc(p.devanagari) + '</td><td class="iast"><code>' + esc(p.iast) + '</code></td><td>' + esc(p.gloss) + '</td></tr>';
    }).join('');

    return (
      '<div class="verse-box">' +
      tabsHtml +
      '<div class="verse-head">' +
      '<span class="verse-id">《薄伽梵歌》 ' + esc(v.id) + (v.speakerZh && !v.speaker ? ' · ' + esc(v.speakerZh) : '') + '</span>' +
      '<span class="verse-meter">' + esc(v.meter) + '</span>' +
      '</div>' +
      speakerHtml +
      '<p class="verse-lines-dev dev-lg">' + v.devanagariLines.map(esc).join('<br>') + '</p>' +
      '<p class="verse-lines-iast iast' + (hideIast ? ' masked' : '') + '" id="verseIastText" title="' + (hideIast ? '点击临时显示 IAST' : '') + '">' + v.lines.map(esc).join('<br>') + '</p>' +
      '<div class="toolbar">' +
      '<button type="button" class="btn primary sm" id="btnSpeakVerse">朗读本偈</button>' +
      '<button type="button" class="btn sm" id="btnStopSpeech">停止</button>' +
      '<div class="speed-group" aria-label="语速">' +
      [0.7, 0.85, 1.0].map(function (r) {
        return '<button type="button" class="speed-btn' + (rate === r ? ' on' : '') + '" data-rate="' + r + '">' + r.toFixed(2).replace(/\.00$/, '.0').replace(/\.70$/, '.7') + 'x</button>';
      }).join('') +
      '</div>' +
      '<button type="button" class="btn sm' + (hideIast ? ' active' : '') + '" id="btnToggleIast">' + (hideIast ? '显示 IAST' : '隐藏 IAST（盲读）') + '</button>' +
      '</div>' +
      '<p class="speech-hint" id="speechHint">' + esc(speechNotice || '优先调用浏览器 sa/hi 语音包；若设备无语音包会温和提示。') + '</p>' +
      '<details class="fold"><summary>展开逐词切分（padaccheda）与节奏提示</summary><div class="fold-body">' +
      '<p class="muted" style="font-size:12px;margin:10px 0 6px;"><strong>节奏：</strong>' + esc(v.rhythm) + '</p>' +
      '<p class="muted" style="font-size:12px;margin:0 0 10px;"><strong>大意：</strong>' + esc(v.summaryZh) + '</p>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>天城体</th><th>IAST</th><th>词义与形态</th></tr></thead><tbody>' + padacchedaRows + '</tbody></table></div>' +
      '</div></details>' +
      '</div>'
    );
  }

  function renderWordsStep(d) {
    var mask = state.prefs.maskWords;
    var labelNote = d.wordsSource === 'pick'
      ? '推荐自当日偈挑选的 3 个高频词（你也可在笔记中替换为自挑词）'
      : (d.wordsSource === 'review' ? '今日复习词卡' : '今日词卡 · 每个手写一遍 IAST');

    var cards = d.words.map(function (w, idx) {
      var isMasked = mask && !revealedWords[curDay + ':' + idx];
      return (
        '<div class="word-card' + (isMasked ? ' masked' : '') + '" data-widx="' + idx + '">' +
        '<div class="word-top">' +
        '<span class="word-dev">' + esc(w.devanagari) + '</span>' +
        '<button type="button" class="btn sm ghost" data-speak-word="' + idx + '" title="朗读此词">读</button>' +
        '</div>' +
        '<div class="word-iast">' + esc(w.iast) + '</div>' +
        '<div class="word-gloss">' + esc(w.gloss) + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="toolbar" style="margin-top:0;justify-content:space-between">' +
      '<span class="muted" style="font-size:12px">' + esc(labelNote) + '</span>' +
      '<button type="button" class="btn sm' + (mask ? ' active' : '') + '" id="btnToggleMask">' + (mask ? '取消遮罩默写' : '遮罩默写') + '</button>' +
      '</div>' +
      '<div class="words-grid">' + cards + '</div>'
    );
  }

  function alphabetItemsForDay(dayNum) {
    var ref = DATA.reference;
    if (dayNum === 1) return { title: '短/长元音 a–ū（点击听读与看附标）', items: ref.vowels.slice(0, 6).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.kind + ' · 附标：' + x.matra + ' · ' + x.tip }; }) };
    if (dayNum === 2) return { title: '卷舌元音与复合元音 ṛ–au', items: ref.vowels.slice(6, 13).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.kind + ' · 附标：' + x.matra + ' · ' + x.tip }; }) };
    if (dayNum === 3) return { title: '喉音五字母（软腭）', items: ref.stopGroups[0].items.map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 4) return { title: '腭音五字母与 jñ', items: ref.stopGroups[1].items.concat([{ dev: 'ज्ञ', iast: 'jñ', role: '连写', tip: 'j + ñ，古读 jñ，今常读 gyã' }]).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 5) return { title: '卷舌音 vs 齿音对比', items: ref.stopGroups[2].items.concat(ref.stopGroups[3].items).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 6) return { title: '唇音五字母（ph 绝非 f）', items: ref.stopGroups[4].items.map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 7) return { title: '半元音 y r l v 与咝音 ś ṣ s h', items: ref.semivowels.concat(ref.sibilants).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 8) return { title: '辅助符号 ṃ · ḥ · avagraha · daṇḍa', items: ref.marks.map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.role + ' · ' + x.tip }; }) };
    if (dayNum === 9) return { title: '高频连写字拆解', items: ref.conjuncts.map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.parts + ' · ' + x.tip }; }) };
    return { title: '全表高频元音与连写速览', items: ref.vowels.slice(0, 6).concat(ref.conjuncts.slice(0, 4).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.parts + ' · ' + x.tip }; })).map(function (x) { return { dev: x.dev, iast: x.iast, tip: x.tip || (x.kind + ' · 附标：' + x.matra) }; }) };
  }

  function renderDeclensionTable(hlCol) {
    var cols = [
      { k: 'nom', label: '主格 -aḥ' },
      { k: 'acc', label: '宾格 -am' },
      { k: 'ins', label: '具格 -ena/-eṇa' },
      { k: 'gen', label: '属格 -asya' },
      { k: 'loc', label: '处格 -e' }
    ];
    var head = '<tr><th>词干</th>' + cols.map(function (c) {
      return '<th class="' + (hlCol === c.k ? 'hl-col' : '') + '">' + c.label + '</th>';
    }).join('') + '</tr>';
    var rows = DATA.reference.declensions.map(function (r) {
      return '<tr><td><strong>' + esc(r.stem) + '</strong><div class="muted" style="font-size:11px">' + esc(r.gender) + '</div></td>' +
        cols.map(function (c) {
          return '<td class="' + (hlCol === c.k ? 'hl-col' : '') + '"><div class="dev-sm">' + esc(r[c.k + 'Dev']) + '</div><div class="iast">' + esc(r[c.k]) + '</div></td>';
        }).join('') +
        '</tr>';
    }).join('');
    return '<div class="table-wrap"><table class="data-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderSixColTable(rows) {
    return (
      '<div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>词形</th><th>词根</th><th>格位/人称</th><th>功能</th><th>义项</th><th>试译</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="iast"><code>' + esc(r.form) + '</code></td><td>' + esc(r.root) + '</td><td>' + esc(r.grammar) + '</td><td>' + esc(r.func) + '</td><td>' + esc(r.gloss) + '</td><td>' + esc(r.draft) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>'
    );
  }

  function renderStepAid(d) {
    var ref = DATA.reference;
    if (d.block === 1) {
      var group = alphabetItemsForDay(d.day);
      return (
        '<div class="ref-card"><h3><span>' + esc(group.title) + '</span></h3>' +
        '<div class="glyph-grid">' +
        group.items.map(function (it, i) {
          return '<button type="button" class="glyph-btn" data-gidx="' + i + '" data-gdev="' + esc(it.dev) + '" data-gtip="' + esc(it.iast + ' — ' + it.tip) + '"><span class="dev">' + esc(it.dev) + '</span><small>' + esc(it.iast) + '</small></button>';
        }).join('') +
        '</div>' +
        '<div class="glyph-detail" id="glyphDetail">点按任意字母查看发音部位与中文直观提示。</div>' +
        '</div>'
      );
    }

    if (d.block === 2) {
      var hlMap = { 11: 'nom', 12: 'acc', 13: 'ins', 14: 'gen', 15: 'loc' };
      var extraHtml = '';
      if (d.day >= 17 && d.day <= 19) {
        extraHtml = '<div class="ref-card"><h3>核心动词三根 & 不变词</h3><div class="kv-list">' +
          ref.verbRoots.map(function (v) {
            return '<div class="kv-item"><strong>' + esc(v.root) + '</strong>（' + esc(v.meaning) + '）：' + esc(v.forms) + '</div>';
          }).join('') +
          '<div class="kv-item"><strong>高频不变词</strong>：ca（与）· eva（正）· iti（如是）· mā（切莫）· hi（诚然）· tu（而）</div>' +
          '</div></div>';
      }
      return (
        '<div class="ref-card"><h3>a 结尾五格视觉卡（* 表示 r/ṣ 引发 ṇ 变；kṣetra 为中性主宾同形）</h3>' +
        renderDeclensionTable(hlMap[d.day] || '') +
        '</div>' + extraHtml
      );
    }

    if (d.block === 3) {
      return (
        '<div class="ref-card"><h3>阴性 / 中性词尾 & 复合词入门</h3><div class="kv-list">' +
        ref.extraDeclensions.map(function (x) {
          return '<div class="kv-item"><strong>' + esc(x.label) + '</strong>：' + esc(x.forms) + '</div>';
        }).join('') +
        '</div></div>' +
        '<div class="ref-card"><h3>六栏表范例（kurukṣetre · pāṇḍavāḥ）</h3>' +
        renderSixColTable(ref.sixColExamples.slice(0, 2)) +
        '</div>'
      );
    }

    if (d.block >= 4 && d.block <= 7) {
      var v = VERSE_MAP[d.recite.verseId];
      var padaFold = v
        ? '<details class="fold" style="margin-top:0"><summary>查看当日主偈 ' + esc(v.id) + ' 逐词切分对照</summary><div class="fold-body">' +
          '<div class="table-wrap" style="margin-top:10px"><table class="data-table"><thead><tr><th>天城体</th><th>IAST</th><th>词义与形态</th></tr></thead><tbody>' +
          v.padaccheda.map(function (p) {
            return '<tr><td class="dev-sm">' + esc(p.devanagari) + '</td><td class="iast"><code>' + esc(p.iast) + '</code></td><td>' + esc(p.gloss) + '</td></tr>';
          }).join('') +
          '</tbody></table></div></div></details>'
        : '';
      return (
        padaFold +
        '<div class="ref-card"><h3>四类复合词（samāsa）速查</h3><div class="kv-list">' +
        ref.compounds.map(function (c) {
          return '<div class="kv-item"><strong>' + esc(c.name) + ' ' + esc(c.skt) + '</strong>：' + esc(c.pattern) + ' · 例：<code>' + esc(c.example) + '</code></div>';
        }).join('') +
        '</div></div>' +
        '<div class="ref-card"><h3>六栏表范例（2.47 核心词）</h3>' +
        renderSixColTable(ref.sixColExamples.slice(2, 4)) +
        '</div>'
      );
    }

    if (d.block === 8) {
      return (
        '<div class="ref-card"><h3>Day 71–80 连声与语法回灌表</h3><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>Day</th><th>规则</th><th>1.1 / 2.47 实例</th><th>出处</th></tr></thead><tbody>' +
        ref.sandhiRules.map(function (r) {
          return '<tr class="' + (r.day === d.day ? 'hl' : '') + '"><td>' + pad3(r.day) + '</td><td>' + esc(r.rule) + '</td><td class="iast"><code>' + esc(r.example) + '</code></td><td>' + esc(r.ref) + '</td></tr>';
        }).join('') +
        '</tbody></table></div></div>'
      );
    }

    // Blocks 9–10
    return (
      '<div class="ref-card"><h3>' + (d.block === 9 ? '陌生文本四步核对清单' : '结业四件套清单') + '</h3>' +
      '<div class="checklist">' +
      (d.block === 9
        ? '<div>① 拆字转写：标出连声与省音符 avagraha</div><div>② 找词根与词尾：报出格位/人称，不靠词义硬猜</div><div>③ 切复合词：从后向前定中心词</div><div>④ 点 daṇḍa：再与 Sanskrit Heritage 对照吻合率</div>'
        : '<div>① 逐词六栏表（3 词以上，先填前四栏）</div><div>② 点好 daṇḍa（। / ॥）的转写文本</div><div>③ 白话译与骈文味译文对照</div><div>④ 复盘哪一步最卡、哪些判断被推翻</div>') +
      '</div></div>' +
      '<div class="ref-card"><h3>六栏表标准范例</h3>' +
      renderSixColTable(ref.sixColExamples) +
      '</div>'
    );
  }

  function renderOneStep(d) {
    return (
      '<div class="step-hero">' +
      '<p class="step-subject">对象：' + esc(d.step.subject) + '</p>' +
      '<h2 class="step-task">' + esc(d.step.task) + '</h2>' +
      '<p class="step-anchor"><strong>今日锚点：</strong>' + esc(d.anchor) + '</p>' +
      '</div>' +
      renderStepAid(d)
    );
  }

  function generateDayMarkdown(d) {
    var e = getEntry(d.day);
    var v = VERSE_MAP[d.recite.verseId];
    var chapter = v ? v.id.split('.')[0] : '___';
    var verseNum = v ? v.id.split('.')[1] : '___';
    var wordsList = d.words.map(function (w) { return w.iast; }).join(', ');
    var stepDone = e.steps.map(function (b, i) { return STEP_META[i].tag + (b ? '✓' : '○'); }).join(' ');
    var reviewLine = d.isReview
      ? '周日回翻补一句：' + (e.reviewNote ? e.reviewNote.trim() : '后来发现……')
      : '周日回翻补一句：后来发现……';

    return [
      'Day ' + pad3(d.day) + '｜' + todayIso(),
      '',
      '背｜新偈 ' + (v ? v.id : '___') + '（' + chapter + ' 章 ' + verseNum + ' 偈）；复习 ' + d.recite.label,
      '词｜新词 ' + d.words.length + ' 个（' + wordsList + '）',
      '',
      '四步｜' + stepDone,
      '① 拆字：',
      '② 词根词尾：',
      '③ 复合词：',
      '④ 标点：',
      '',
      '六栏｜词形｜词根｜格位/人称｜功能｜义项｜试译',
      e.note && e.note.indexOf('｜') >= 0 ? e.note.trim() : '｜',
      '｜',
      '｜',
      '',
      '骈译｜',
      '',
      '---',
      '',
      '原句｜' + (v ? v.lines[0] : ''),
      '卡住｜' + (e.note ? e.note.trim().replace(/\n+/g, ' / ') : ''),
      '判断｜' + (e.anchor ? e.anchor.trim() : '（锚点：' + d.anchor + '）'),
      '',
      reviewLine
    ].join('\n');
  }

  function renderLineStep(d) {
    var e = getEntry(d.day);
    var md = generateDayMarkdown(d);
    var reviewField = d.isReview
      ? '<div class="field"><label for="reviewInput">⟲ 今日回翻补一句（后来发现……）</label><input type="text" id="reviewInput" value="' + esc(e.reviewNote || '') + '" placeholder="翻看任意旧记录，写一句后来发现…"></div>'
      : '';
    return (
      '<div class="field">' +
      '<label for="anchorInput">锚点问题：' + esc(d.anchor) + '</label>' +
      '<input type="text" id="anchorInput" value="' + esc(e.anchor || '') + '" placeholder="一句话写下你的判断或卡点（自动保存）">' +
      '</div>' +
      '<div class="field">' +
      '<label for="noteInput">今日笔记 / 六栏记录（自动保存至本机）</label>' +
      '<textarea id="noteInput" rows="4" placeholder="记词形、六栏草稿、拆解疑问或骈译一句…">' + esc(e.note || '') + '</textarea>' +
      '</div>' +
      reviewField +
      '<div class="toolbar">' +
      '<button type="button" class="btn primary" id="btnCopyMd">复制 day-' + pad3(d.day) + '.md</button>' +
      '<button type="button" class="btn" id="btnDownloadMd">下载 day-' + pad3(d.day) + '.md</button>' +
      '</div>' +
      '<details class="fold"><summary>预览导出的 day-' + pad3(d.day) + '.md</summary><div class="fold-body">' +
      '<pre class="md-preview" id="mdPreview">' + esc(md) + '</pre>' +
      '</div></details>'
    );
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(okMsg);
      }).catch(function () {
        fallbackCopy(text, okMsg);
      });
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast(okMsg);
    } catch (err) {
      toast('复制失败，请展开预览手动复制');
    }
    document.body.removeChild(ta);
  }

  function downloadFile(filename, content) {
    var blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('已下载 ' + filename);
  }

  function bindStepEvents(d) {
    if (curStep === 0) {
      $('stepContent').querySelectorAll('[data-vid]').forEach(function (btn) {
        btn.onclick = function () {
          activeVerseId = btn.dataset.vid;
          renderStage();
        };
      });
      var speakBtn = $('btnSpeakVerse');
      if (speakBtn) {
        speakBtn.onclick = function () {
          var v = VERSE_MAP[activeVerseId];
          if (v) speakText(v.devanagariLines.join(' '), 'Gītā ' + v.id);
        };
      }
      var stopBtn = $('btnStopSpeech');
      if (stopBtn) stopBtn.onclick = stopSpeech;
      $('stepContent').querySelectorAll('[data-rate]').forEach(function (btn) {
        btn.onclick = function () {
          state.prefs.speechRate = Number(btn.dataset.rate);
          saveState();
          renderStage();
        };
      });
      var iastBtn = $('btnToggleIast');
      if (iastBtn) {
        iastBtn.onclick = function () {
          state.prefs.hideIast = !state.prefs.hideIast;
          saveState();
          renderStage();
        };
      }
      var iastText = $('verseIastText');
      if (iastText) {
        iastText.onclick = function () {
          if (iastText.classList.contains('masked')) iastText.classList.remove('masked');
        };
      }
    } else if (curStep === 1) {
      var maskBtn = $('btnToggleMask');
      if (maskBtn) {
        maskBtn.onclick = function () {
          state.prefs.maskWords = !state.prefs.maskWords;
          revealedWords = {};
          saveState();
          renderStage();
        };
      }
      $('stepContent').querySelectorAll('[data-speak-word]').forEach(function (btn) {
        btn.onclick = function (ev) {
          ev.stopPropagation();
          var w = d.words[Number(btn.dataset.speakWord)];
          if (w) speakText(w.devanagari, w.iast);
        };
      });
      $('stepContent').querySelectorAll('.word-card').forEach(function (card) {
        card.onclick = function () {
          if (!state.prefs.maskWords) return;
          var key = curDay + ':' + card.dataset.widx;
          revealedWords[key] = !revealedWords[key];
          card.classList.toggle('masked', !revealedWords[key]);
        };
      });
    } else if (curStep === 2) {
      $('stepContent').querySelectorAll('.glyph-btn').forEach(function (btn) {
        btn.onclick = function () {
          $('stepContent').querySelectorAll('.glyph-btn').forEach(function (b) { b.classList.remove('on'); });
          btn.classList.add('on');
          var detail = $('glyphDetail');
          if (detail) detail.textContent = btn.dataset.gtip;
          speakText(btn.dataset.gdev, btn.dataset.gdev);
        };
      });
    } else if (curStep === 3) {
      var e = getEntry(d.day);
      var syncPreview = function () {
        var pre = $('mdPreview');
        if (pre) pre.textContent = generateDayMarkdown(d);
      };
      var ai = $('anchorInput');
      if (ai) {
        ai.oninput = function () {
          e.anchor = ai.value;
          e.updatedAt = new Date().toISOString();
          saveState();
          syncPreview();
        };
      }
      var ni = $('noteInput');
      if (ni) {
        ni.oninput = function () {
          e.note = ni.value;
          e.updatedAt = new Date().toISOString();
          saveState();
          syncPreview();
        };
      }
      var ri = $('reviewInput');
      if (ri) {
        ri.oninput = function () {
          e.reviewNote = ri.value;
          e.updatedAt = new Date().toISOString();
          saveState();
          syncPreview();
        };
      }
      var copyBtn = $('btnCopyMd');
      if (copyBtn) copyBtn.onclick = function () { copyText(generateDayMarkdown(d), '已复制 day-' + pad3(d.day) + '.md'); };
      var dlBtn = $('btnDownloadMd');
      if (dlBtn) dlBtn.onclick = function () { downloadFile('day-' + pad3(d.day) + '.md', generateDayMarkdown(d)); };
    }
  }

  function renderStage() {
    var d = getDayData(curDay);
    var meta = STEP_META[curStep];
    var e = getEntry(curDay);

    var pill = $('stepPill');
    pill.textContent = meta.label;
    pill.className = 'pill s-' + curStep;
    $('stepHint').textContent = meta.hint;
    $('btnDone').textContent = e.steps[curStep]
      ? (curStep < 3 ? '下一步 →' : '已完成本天')
      : (curStep < 3 ? '完成 → 下一步' : '完成 Day ' + pad3(curDay));

    var html = '';
    if (curStep === 0) html = renderReciteStep(d);
    else if (curStep === 1) html = renderWordsStep(d);
    else if (curStep === 2) html = renderOneStep(d);
    else html = renderLineStep(d);

    $('stepContent').innerHTML = html;
    bindStepEvents(d);
    renderTimer();
  }

  function renderAll() {
    renderHeader();
    renderRail();
    renderStage();
  }

  function goDay(d) {
    stopSpeech();
    curDay = Math.max(1, Math.min(100, d));
    activeVerseId = getDayData(curDay).recite.verseId;
    curStep = pickFirstUndoneStep(curDay);
    revealedWords = {};
    resetTimer();
    updateUrlDay(curDay);
    renderAll();
  }

  function completeStep() {
    var e = getEntry(curDay);
    if (!e.steps[curStep]) {
      e.steps[curStep] = true;
      e.updatedAt = new Date().toISOString();
      saveState();
    }
    var done = e.steps.filter(Boolean).length;
    if (done === 4) {
      renderRail();
      renderStage();
      buildDaySelect();
      toast('Day ' + pad3(curDay) + ' 四段完成');
      return;
    }
    var next = e.steps.findIndex(function (v, i) { return i > curStep && !v; });
    if (next < 0) next = e.steps.findIndex(function (v) { return !v; });
    if (next >= 0) curStep = next;
    resetTimer();
    renderRail();
    renderStage();
  }

  // Reference Drawer
  function renderDrawer() {
    var ref = DATA.reference;
    var body = $('drawerBody');
    $('drawerTabs').querySelectorAll('[data-tab]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === drawerTab);
    });

    if (drawerTab === 'alphabet') {
      var vowelRows = ref.vowels.map(function (v) {
        return '<tr><td class="dev-sm">' + esc(v.dev) + '</td><td class="iast"><code>' + esc(v.iast) + '</code></td><td class="dev-sm">' + esc(v.matra) + '</td><td>' + esc(v.tip) + '</td></tr>';
      }).join('');
      var stopHtml = ref.stopGroups.map(function (g) {
        return '<div class="kv-item"><strong>' + esc(g.name) + '</strong>：' +
          g.items.map(function (it) { return '<span class="dev-sm">' + esc(it.dev) + '</span> <code>' + esc(it.iast) + '</code>'; }).join(' · ') +
          '</div>';
      }).join('');
      body.innerHTML =
        '<div class="ref-card"><h3>元音（独立形与附标 mātrā）</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>独立</th><th>IAST</th><th>附标</th><th>提示</th></tr></thead><tbody>' + vowelRows + '</tbody></table></div></div>' +
        '<div class="ref-card"><h3>五组塞音（清 · 清送气 · 浊 · 浊送气 · 鼻）</h3><div class="kv-list">' + stopHtml + '</div></div>' +
        '<div class="ref-card"><h3>半元音 · 咝音 · 连写</h3><div class="kv-list">' +
        '<div class="kv-item"><strong>半元音</strong>：' + ref.semivowels.map(function (x) { return x.dev + ' ' + x.iast; }).join(' · ') + '</div>' +
        '<div class="kv-item"><strong>咝音/h</strong>：' + ref.sibilants.map(function (x) { return x.dev + ' ' + x.iast; }).join(' · ') + '</div>' +
        '<div class="kv-item"><strong>连写</strong>：' + ref.conjuncts.map(function (x) { return x.dev + ' ' + x.iast + '（' + x.parts + '）'; }).join(' · ') + '</div>' +
        '</div></div>';
      return;
    }

    if (drawerTab === 'grammar') {
      body.innerHTML =
        '<div class="ref-card"><h3>a 结尾五格视觉卡</h3>' + renderDeclensionTable('') + '</div>' +
        '<div class="ref-card"><h3>阴性 / 中性 & 动词三根</h3><div class="kv-list">' +
        ref.extraDeclensions.map(function (x) { return '<div class="kv-item"><strong>' + esc(x.label) + '</strong>：' + esc(x.forms) + '</div>'; }).join('') +
        ref.verbRoots.map(function (v) { return '<div class="kv-item"><strong>' + esc(v.root) + '</strong>（' + esc(v.meaning) + '）：' + esc(v.forms) + '</div>'; }).join('') +
        '</div></div>' +
        '<div class="ref-card"><h3>Day 71–80 连声与规则</h3><div class="kv-list">' +
        ref.sandhiRules.map(function (r) { return '<div class="kv-item"><strong>D' + pad3(r.day) + ' ' + esc(r.rule) + '</strong>：<code>' + esc(r.example) + '</code></div>'; }).join('') +
        '</div></div>';
      return;
    }

    if (drawerTab === 'verses') {
      var q = verseQuery.trim().toLowerCase();
      var list = DATA.verses.filter(function (v) {
        if (!q) return true;
        return v.id.toLowerCase().indexOf(q) >= 0 ||
          v.lines.join(' ').toLowerCase().indexOf(q) >= 0 ||
          v.summaryZh.toLowerCase().indexOf(q) >= 0;
      });
      body.innerHTML =
        '<input type="search" id="verseSearch" placeholder="按偈号、IAST 词形或中文大意筛选…" value="' + esc(verseQuery) + '">' +
        list.map(function (v) {
          return '<div class="ref-card"><h3><span>Gītā ' + esc(v.id) + '</span><span class="muted" style="font-size:11px">' + esc(v.meter) + '</span></h3>' +
            '<div class="dev-sm" style="margin-bottom:6px">' + v.devanagariLines.map(esc).join('<br>') + '</div>' +
            '<div class="iast" style="font-size:12px;color:#433930;margin-bottom:6px">' + v.lines.map(esc).join('<br>') + '</div>' +
            '<div class="muted" style="font-size:12px">' + esc(v.summaryZh) + '</div></div>';
        }).join('');
      var inp = $('verseSearch');
      if (inp) {
        inp.oninput = function () {
          verseQuery = inp.value;
          var pos = inp.selectionStart;
          renderDrawer();
          var nextInp = $('verseSearch');
          if (nextInp) {
            nextInp.focus();
            try { nextInp.setSelectionRange(pos, pos); } catch (err) {}
          }
        };
      }
      return;
    }

    // sixcol
    var tpl = '六栏｜词形｜词根｜格位/人称｜功能｜义项｜试译\n｜\n｜\n｜';
    body.innerHTML =
      '<div class="ref-card"><h3><span>六栏表空白模板</span><button type="button" class="btn sm primary" id="copySixColTpl">复制模板</button></h3>' +
      '<pre class="md-preview">' + esc(tpl) + '</pre></div>' +
      '<div class="ref-card"><h3>填表范例</h3>' + renderSixColTable(ref.sixColExamples) + '</div>' +
      '<div class="ref-card"><h3>四类复合词</h3><div class="kv-list">' +
      ref.compounds.map(function (c) { return '<div class="kv-item"><strong>' + esc(c.name) + ' ' + esc(c.skt) + '</strong>：' + esc(c.pattern) + ' · <code>' + esc(c.example) + '</code></div>'; }).join('') +
      '</div></div>';
    var copyBtn = $('copySixColTpl');
    if (copyBtn) copyBtn.onclick = function () { copyText(tpl, '已复制六栏表模板'); };
  }

  function setDrawerOpen(open) {
    $('refDrawer').classList.toggle('open', open);
    $('refDrawer').setAttribute('aria-hidden', open ? 'false' : 'true');
    $('drawerBackdrop').classList.toggle('open', open);
    if (open) renderDrawer();
  }

  // Bind global controls
  $('btnTimer').onclick = toggleTimer;
  $('btnDone').onclick = completeStep;
  $('btnResetTimer').onclick = resetTimer;
  $('prevDay').onclick = function () { goDay(curDay - 1); };
  $('nextDay').onclick = function () { goDay(curDay + 1); };
  $('daySelect').onchange = function (ev) { goDay(Number(ev.target.value)); };
  $('openRefBtn').onclick = function () { setDrawerOpen(true); };
  $('closeRefBtn').onclick = function () { setDrawerOpen(false); };
  $('drawerBackdrop').onclick = function () { setDrawerOpen(false); };
  $('drawerTabs').querySelectorAll('[data-tab]').forEach(function (btn) {
    btn.onclick = function () {
      drawerTab = btn.dataset.tab;
      renderDrawer();
    };
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && $('refDrawer').classList.contains('open')) {
      setDrawerOpen(false);
      return;
    }
    var tag = (ev.target && ev.target.tagName ? ev.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (ev.code === 'Space') {
      ev.preventDefault();
      toggleTimer();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      completeStep();
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      if (curStep < 3) {
        curStep += 1;
        resetTimer();
        renderRail();
        renderStage();
      }
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      if (curStep > 0) {
        curStep -= 1;
        resetTimer();
        renderRail();
        renderStage();
      }
    }
  });

  // Warm up voices list on browsers that populate asynchronously.
  try {
    if ('speechSynthesis' in window && window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', function () {});
    }
  } catch (err) {}

  renderAll();
  if (IAST && typeof IAST.iastToDevanagari === 'function') {
    // Module confirmed loaded for browser runtime.
  }
})();
