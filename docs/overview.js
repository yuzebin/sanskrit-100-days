(function () {
  'use strict';

  var STORAGE_KEY = 'sanskrit_100days_v1';
  var DATA = globalThis.SANSKRIT_DATA;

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
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { version: 1, days: {}, prefs: { hideIast: false, maskWords: false, speechRate: 0.85 } };
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { version: 1, days: {}, prefs: {} };
      if (!parsed.days || typeof parsed.days !== 'object') parsed.days = {};
      return parsed;
    } catch (err) {
      return { version: 1, days: {}, prefs: {} };
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      toast('写入浏览器存储失败');
    }
  }

  function stepsOf(dayNum) {
    var e = state.days[String(dayNum)];
    if (!e || !Array.isArray(e.steps) || e.steps.length !== 4) return [false, false, false, false];
    return e.steps.map(Boolean);
  }

  function anchorOf(dayNum) {
    var e = state.days[String(dayNum)];
    return e && e.anchor ? String(e.anchor).trim() : '';
  }

  function firstIncompleteDay() {
    for (var d = 1; d <= 100; d++) {
      if (stepsOf(d).filter(Boolean).length < 4) return d;
    }
    return 100;
  }

  function render() {
    var doneDays = 0;
    var doneSteps = 0;
    var nextDay = firstIncompleteDay();

    for (var d = 1; d <= 100; d++) {
      var c = stepsOf(d).filter(Boolean).length;
      doneSteps += c;
      if (c === 4) doneDays++;
    }

    var pct = Math.round((doneDays / 100) * 100);
    $('statDoneDays').textContent = doneDays + ' / 100';
    $('statPct').textContent = pct + '%';
    $('statSteps').textContent = doneSteps + ' / 400';
    $('statBar').style.width = pct + '%';
    $('continueBtn').href = 'index.html?day=' + nextDay;
    $('continueBtn').textContent = '继续 Day ' + pad3(nextDay);

    var html = DATA.blocks.map(function (b) {
      var blockDays = DATA.days.filter(function (item) { return item.block === b.id; });
      var blockDone = blockDays.filter(function (item) { return stepsOf(item.day).filter(Boolean).length === 4; }).length;
      var tiles = blockDays.map(function (item) {
        var st = stepsOf(item.day);
        var count = st.filter(Boolean).length;
        var snippet = anchorOf(item.day);
        var cls = 'day-tile' + (count === 4 ? ' done' : '') + (item.day === nextDay && count < 4 ? ' next' : '');
        return (
          '<a class="' + cls + '" href="index.html?day=' + item.day + '">' +
          '<div class="tile-top">' +
          '<span>DAY ' + pad3(item.day) + '</span>' +
          '<span>' + (item.isReview ? '⟲ ' : '') + (count === 4 ? '✓' : count + '/4') + '</span>' +
          '</div>' +
          '<div class="tile-title">' + esc(item.title) + '</div>' +
          (snippet ? '<div class="tile-snippet">' + esc(snippet) + '</div>' : '') +
          '<div class="tile-dots">' +
          st.map(function (on) { return '<span class="tile-dot' + (on ? ' on' : '') + '"></span>'; }).join('') +
          '</div>' +
          '</a>'
        );
      }).join('');

      return (
        '<section class="block-section">' +
        '<div class="block-head">' +
        '<h2>块 ' + b.id + ' · ' + esc(b.name) + '（' + esc(b.range) + '）</h2>' +
        '<span>' + (b.reciteHint ? '背 ' + esc(b.reciteHint) + ' · ' : '') + blockDone + ' / ' + blockDays.length + '</span>' +
        '</div>' +
        '<div class="day-grid">' + tiles + '</div>' +
        '</section>'
      );
    }).join('');

    $('blocksContainer').innerHTML = html;
  }

  $('exportJsonBtn').onclick = function () {
    var payload = JSON.stringify(state, null, 2);
    var blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'sanskrit-100days-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('已导出 JSON 备份');
  };

  $('importJsonBtn').onclick = function () {
    $('importFile').click();
  };

  $('importFile').onchange = function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || !parsed.days || typeof parsed.days !== 'object') {
          toast('无效备份：缺少 days 字段');
          return;
        }
        state = {
          version: 1,
          days: parsed.days,
          prefs: parsed.prefs && typeof parsed.prefs === 'object' ? parsed.prefs : (state.prefs || {})
        };
        saveState();
        render();
        toast('已导入并刷新进度');
      } catch (err) {
        toast('JSON 解析失败');
      } finally {
        ev.target.value = '';
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  render();
})();
