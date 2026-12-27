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
  var audioStatusMsg = '';
  var audioStatusKind = '';
  var playToken = 0;
  var pendingSpeechTimer = null;
  var cachedVoices = [];
  var revealedWords = {};

  function rateLabel(r) {
    return Number(r).toFixed(2).replace(/\.00$/, '.0').replace(/\.70$/, '.7') + 'x';
  }

  function speedButtonsHtml() {
    var rate = state.prefs.speechRate;
    return '<div class="speed-group" aria-label="语速">' +
      [0.7, 0.85, 1.0].map(function (r) {
        return '<button type="button" class="speed-btn' + (rate === r ? ' on' : '') + '" data-rate="' + r + '">' + rateLabel(r) + '</button>';
      }).join('') +
      '</div>';
  }

  function setAudioStatus(msg, kind) {
    audioStatusMsg = msg || '';
    audioStatusKind = kind || '';
    var els = document.querySelectorAll('.audio-status');
    els.forEach(function (el) {
      el.textContent = audioStatusMsg || '内置人声 MP3 优先，播放失败时自动切换系统语音兜底。';
      el.className = 'audio-status' + (audioStatusKind ? ' ' + audioStatusKind : '');
    });
  }

  function audioStatusHtml() {
    return '<p class="audio-status' + (audioStatusKind ? ' ' + audioStatusKind : '') + '" id="audioStatus">' +
      esc(audioStatusMsg || '内置人声 MP3 优先，播放失败时自动切换系统语音兜底。') +
      '</p>';
  }

  function audioPlayerEl() {
    return $('audioPlayer');
  }

  function refreshVoices() {
    try {
      if ('speechSynthesis' in window && window.speechSynthesis.getVoices) {
        cachedVoices = window.speechSynthesis.getVoices() || [];
      }
    } catch (err) {
      cachedVoices = [];
    }
    return cachedVoices;
  }

  function iastToReadableLatin(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/ā/g, 'aa')
      .replace(/ī/g, 'ee')
      .replace(/ū/g, 'oo')
      .replace(/[ṛṝ]/g, 'ri')
      .replace(/[ḷḹ]/g, 'li')
      .replace(/[śṣ]/g, 'sh')
      .replace(/\bc/g, 'ch')
      .replace(/chh/g, 'ch')
      .replace(/c/g, 'ch')
      .replace(/ṅ/g, 'ng')
      .replace(/ñ/g, 'ny')
      .replace(/[ṭ]/g, 't')
      .replace(/[ḍ]/g, 'd')
      .replace(/[ṇ]/g, 'n')
      .replace(/[ṃṁ]/g, 'm')
      .replace(/ḥ/g, 'h')
      .replace(/[|।॥]/g, ', ')
      .replace(/['’]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Safe Web Speech API helper (fallback layer)
  function pickFallbackVoice() {
    var voices = cachedVoices.length ? cachedVoices : refreshVoices();
    var sa = voices.find(function (v) { return /^sa(\b|[-_])/i.test(v.lang); });
    if (sa) return { voice: sa, indic: true };
    var hi = voices.find(function (v) { return /^hi(\b|[-_])/i.test(v.lang); });
    if (hi) return { voice: hi, indic: true };
    var enIn = voices.find(function (v) { return /^en[-_]IN/i.test(v.lang); });
    if (enIn) return { voice: enIn, indic: false };
    var en = voices.find(function (v) { return /^en(\b|[-_])/i.test(v.lang); });
    if (en) return { voice: en, indic: false };
    if (voices.length) return { voice: voices[0], indic: false };
    return null;
  }

  function clearPendingSpeech() {
    if (pendingSpeechTimer) {
      clearTimeout(pendingSpeechTimer);
      pendingSpeechTimer = null;
    }
  }

  function stopAudio(keepStatus) {
    playToken += 1;
    clearPendingSpeech();
    var ap = audioPlayerEl();
    if (ap) {
      ap.onloadedmetadata = null;
      ap.onplaying = null;
      ap.onended = null;
      ap.onerror = null;
      try {
        ap.pause();
        ap.currentTime = 0;
      } catch (err) {}
    }
    try {
      if ('speechSynthesis' in window && window.speechSynthesis.cancel) {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      }
    } catch (err) {}
    if (!keepStatus) {
      setAudioStatus('已停止播放。', '');
    }
  }

  function speakFallback(devText, iastText, label, token, reasonPrefix) {
    if (token !== playToken) return;
    try {
      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') {
        setAudioStatus((reasonPrefix ? reasonPrefix + '；' : '') + '当前浏览器不支持系统语音兜底。', 'warn');
        toast('音频加载失败且浏览器不支持语音兜底');
        return;
      }
      var picked = pickFallbackVoice();
      if (!picked) {
        setAudioStatus((reasonPrefix ? reasonPrefix + '；' : '') + '未检测到可用系统语音包，请检查网络或刷新重试。', 'warn');
        toast('暂无可用语音，请稍后重试');
        return;
      }
      var rate = state.prefs.speechRate || 0.85;
      var textToSpeak = picked.indic
        ? String(devText || '').replace(/[।॥]/g, '। ')
        : iastToReadableLatin(iastText || '');
      if (!textToSpeak) {
        setAudioStatus('缺少可读文本，已跳过朗读。', 'warn');
        return;
      }

      var fire = function () {
        if (token !== playToken) return;
        try {
          var u = new SpeechSynthesisUtterance(textToSpeak);
          u.voice = picked.voice;
          u.lang = picked.voice.lang || (picked.indic ? 'hi-IN' : 'en-US');
          u.rate = rate;
          u.onstart = function () {
            if (token !== playToken) return;
            var tag = picked.indic
              ? '系统语音兜底 · ' + picked.voice.name + ' · ' + rateLabel(rate)
              : '系统语音兜底（近似读音）· ' + picked.voice.name + ' · ' + rateLabel(rate);
            setAudioStatus(tag + (label ? ' · ' + label : ''), 'fallback');
          };
          u.onend = function () {
            if (token !== playToken) return;
            setAudioStatus('朗读完毕（系统语音兜底 · ' + rateLabel(rate) + '）。', 'fallback');
          };
          u.onerror = function () {
            if (token !== playToken) return;
            setAudioStatus('系统语音兜底也未能启动，请检查设备音量与网络。', 'warn');
          };
          window.speechSynthesis.speak(u);
          if (label) toast('兜底朗读：' + label);
        } catch (err) {
          setAudioStatus('系统语音启动失败，请重试。', 'warn');
        }
      };

      // Avoid Chromium same-tick cancel() -> speak() swallow bug.
      var needDelay = false;
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
          needDelay = true;
        }
      } catch (err) {}
      if (needDelay) {
        pendingSpeechTimer = setTimeout(fire, 60);
      } else {
        fire();
      }
    } catch (err) {
      setAudioStatus('朗读兜底暂不可用，不影响跟练。', 'warn');
    }
  }

  function playAudio(opts) {
    opts = opts || {};
    var src = opts.src || '';
    var devText = opts.devText || '';
    var iastText = opts.iastText || '';
    var label = opts.label || '';
    var rate = state.prefs.speechRate || 0.85;

    stopAudio(true);
    var token = playToken;
    var ap = audioPlayerEl();

    if (src && ap) {
      setAudioStatus('正在加载人声 MP3 · ' + rateLabel(rate) + (label ? ' · ' + label : '') + '…', '');
      var switched = false;
      var fallbackOnce = function (reason) {
        if (switched || token !== playToken) return;
        switched = true;
        speakFallback(devText, iastText, label, token, reason);
      };

      ap.onplaying = function () {
        if (token !== playToken) return;
        setAudioStatus('人声 MP3 · ' + rateLabel(ap.playbackRate || rate) + (label ? ' · 正在朗读 ' + label : ''), 'playing');
      };
      ap.onended = function () {
        if (token !== playToken) return;
        setAudioStatus('人声 MP3 · ' + rateLabel(ap.playbackRate || rate) + ' · 朗读完毕', '');
      };
      ap.onerror = function () {
        fallbackOnce('人声 MP3 加载失败');
      };

      try {
        ap.pause();
        ap.src = src;
        if ('preservesPitch' in ap) ap.preservesPitch = true;
        ap.defaultPlaybackRate = rate;
        ap.playbackRate = rate;
        ap.onloadedmetadata = function () {
          if (token !== playToken) return;
          ap.playbackRate = state.prefs.speechRate || rate;
        };
        ap.load();
        ap.playbackRate = rate;
        var playPromise = ap.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function (err) {
            if (token !== playToken) return;
            if (err && err.name === 'NotAllowedError') {
              setAudioStatus('浏览器拦截了自动播放，请再次点击朗读按钮。', 'warn');
              toast('请点击按钮以允许播放声音');
              return;
            }
            if (err && err.name === 'AbortError') return;
            fallbackOnce('MP3 播放受阻');
          });
        }
        return;
      } catch (err) {
        fallbackOnce('MP3 播放异常');
        return;
      }
    }

    speakFallback(devText, iastText, label, token, '');
  }

  function bindSpeedButtons(container) {
    if (!container) return;
    container.querySelectorAll('[data-rate]').forEach(function (btn) {
      btn.onclick = function () {
        var nextRate = Number(btn.dataset.rate);
        state.prefs.speechRate = nextRate;
        saveState();
        container.querySelectorAll('[data-rate]').forEach(function (b) {
          b.classList.toggle('on', Number(b.dataset.rate) === nextRate);
        });
        var ap = audioPlayerEl();
        if (ap && !ap.paused && ap.currentSrc) {
          ap.playbackRate = nextRate;
          setAudioStatus('人声 MP3 · ' + rateLabel(nextRate) + ' · 播放中', 'playing');
        } else {
          setAudioStatus('已切换倍速：' + rateLabel(nextRate) + '（内置人声 MP3 优先）。', '');
        }
      };
    });
  }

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
        stopAudio(true);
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
      speedButtonsHtml() +
      '<button type="button" class="btn sm' + (hideIast ? ' active' : '') + '" id="btnToggleIast">' + (hideIast ? '显示 IAST' : '隐藏 IAST（盲读）') + '</button>' +
      '</div>' +
      audioStatusHtml() +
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
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      speedButtonsHtml() +
      '<button type="button" class="btn sm" id="btnStopSpeech">停止</button>' +
      '<button type="button" class="btn sm' + (mask ? ' active' : '') + '" id="btnToggleMask">' + (mask ? '取消遮罩默写' : '遮罩默写') + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="words-grid">' + cards + '</div>' +
      audioStatusHtml()
    );
  }

  function alphabetItemsForDay(dayNum) {
    var ref = DATA.reference;
    var letterAudioMap = (DATA.audio && DATA.audio.letters) || {};
    var pack = function (x, tipText) {
      return { dev: x.dev, iast: x.iast, tip: tipText, audio: x.audio || letterAudioMap[x.iast] || '' };
    };
    if (dayNum === 1) return { title: '短/长元音 a–ū（点击听读与看附标）', items: ref.vowels.slice(0, 6).map(function (x) { return pack(x, x.kind + ' · 附标：' + x.matra + ' · ' + x.tip); }) };
    if (dayNum === 2) return { title: '卷舌元音与复合元音 ṛ–au', items: ref.vowels.slice(6, 13).map(function (x) { return pack(x, x.kind + ' · 附标：' + x.matra + ' · ' + x.tip); }) };
    if (dayNum === 3) return { title: '喉音五字母（软腭）', items: ref.stopGroups[0].items.map(function (x) { return pack(x, x.role + ' · ' + x.tip); }) };
    if (dayNum === 4) return { title: '腭音五字母与 jñ', items: ref.stopGroups[1].items.concat([ref.conjuncts.find(function (c) { return c.iast === 'jñ'; }) || { dev: 'ज्ञ', iast: 'jñ', parts: 'j + ñ', tip: '古读 jñ，今常读 gyã' }]).map(function (x) { return pack(x, (x.role || '连写') + ' · ' + x.tip); }) };
    if (dayNum === 5) return { title: '卷舌音 vs 齿音对比', items: ref.stopGroups[2].items.concat(ref.stopGroups[3].items).map(function (x) { return pack(x, x.role + ' · ' + x.tip); }) };
    if (dayNum === 6) return { title: '唇音五字母（ph 绝非 f）', items: ref.stopGroups[4].items.map(function (x) { return pack(x, x.role + ' · ' + x.tip); }) };
    if (dayNum === 7) return { title: '半元音 y r l v 与咝音 ś ṣ s h', items: ref.semivowels.concat(ref.sibilants).map(function (x) { return pack(x, x.role + ' · ' + x.tip); }) };
    if (dayNum === 8) return { title: '辅助符号 ṃ · ḥ · avagraha · daṇḍa', items: ref.marks.map(function (x) { return pack(x, x.role + ' · ' + x.tip); }) };
    if (dayNum === 9) return { title: '高频连写字拆解', items: ref.conjuncts.map(function (x) { return pack(x, x.parts + ' · ' + x.tip); }) };
    return { title: '全表高频元音与连写速览', items: ref.vowels.slice(0, 6).concat(ref.conjuncts.slice(0, 4)).map(function (x) { return pack(x, x.parts ? (x.parts + ' · ' + x.tip) : (x.kind + ' · 附标：' + x.matra)); }) };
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
          return '<button type="button" class="glyph-btn" data-gidx="' + i + '" data-gdev="' + esc(it.dev) + '" data-giast="' + esc(it.iast) + '" data-gaudio="' + esc(it.audio || '') + '" data-gtip="' + esc(it.iast + ' — ' + it.tip) + '"><span class="dev">' + esc(it.dev) + '</span><small>' + esc(it.iast) + '</small></button>';
        }).join('') +
        '</div>' +
        '<div class="glyph-detail" id="glyphDetail">点按任意字母听读音，并查看发音部位与中文直观提示。</div>' +
        audioStatusHtml() +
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
          if (v) {
            playAudio({
              src: v.audio,
              devText: v.devanagariLines.join(' '),
              iastText: v.lines.join(' '),
              label: 'Gītā ' + v.id
            });
          }
        };
      }
      var stopBtn = $('btnStopSpeech');
      if (stopBtn) stopBtn.onclick = function () { stopAudio(false); };
      bindSpeedButtons($('stepContent'));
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
      var stopWordBtn = $('btnStopSpeech');
      if (stopWordBtn) stopWordBtn.onclick = function () { stopAudio(false); };
      bindSpeedButtons($('stepContent'));
      $('stepContent').querySelectorAll('[data-speak-word]').forEach(function (btn) {
        btn.onclick = function (ev) {
          ev.stopPropagation();
          var w = d.words[Number(btn.dataset.speakWord)];
          if (w) {
            playAudio({
              src: w.audio,
              devText: w.devanagari,
              iastText: w.iast,
              label: w.iast
            });
          }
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
          playAudio({
            src: btn.dataset.gaudio,
            devText: btn.dataset.gdev,
            iastText: btn.dataset.giast,
            label: btn.dataset.giast
          });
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
    stopAudio(true);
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
          return '<div class="ref-card"><h3><span>Gītā ' + esc(v.id) + '</span><span style="display:flex;gap:8px;align-items:center"><span class="muted" style="font-size:11px">' + esc(v.meter) + '</span><button type="button" class="btn sm ghost" data-drawer-verse="' + esc(v.id) + '" title="朗读此偈">读</button></span></h3>' +
            '<div class="dev-sm" style="margin-bottom:6px">' + v.devanagariLines.map(esc).join('<br>') + '</div>' +
            '<div class="iast" style="font-size:12px;color:#433930;margin-bottom:6px">' + v.lines.map(esc).join('<br>') + '</div>' +
            '<div class="muted" style="font-size:12px">' + esc(v.summaryZh) + '</div></div>';
        }).join('');
      body.querySelectorAll('[data-drawer-verse]').forEach(function (btn) {
        btn.onclick = function () {
          var v = VERSE_MAP[btn.dataset.drawerVerse];
          if (v) {
            playAudio({
              src: v.audio,
              devText: v.devanagariLines.join(' '),
              iastText: v.lines.join(' '),
              label: 'Gītā ' + v.id
            });
          }
        };
      });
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
        stopAudio(true);
        curStep += 1;
        resetTimer();
        renderRail();
        renderStage();
      }
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      if (curStep > 0) {
        stopAudio(true);
        curStep -= 1;
        resetTimer();
        renderRail();
        renderStage();
      }
    }
  });

  // Warm up voices list on browsers that populate asynchronously.
  try {
    if ('speechSynthesis' in window) {
      refreshVoices();
      if (window.speechSynthesis.addEventListener) {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    }
  } catch (err) {}

  renderAll();
  if (IAST && typeof IAST.iastToDevanagari === 'function') {
    // Module confirmed loaded for browser runtime.
  }
})();
