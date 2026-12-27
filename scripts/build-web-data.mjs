import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { VERSES_RAW, WORD_GLOSSES, REFERENCE_RAW } from './corpus-data.mjs';

const require = createRequire(import.meta.url);
const { iastToDevanagari, hasResidualLatin } = require('../docs/iast.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function mustDevanagari(text, label) {
  const dev = iastToDevanagari(text);
  if (hasResidualLatin(dev)) {
    throw new Error(`Transliteration residual Latin in ${label}: "${text}" -> "${dev}"`);
  }
  return dev;
}

function parseCurriculum() {
  const md = fs.readFileSync(path.join(ROOT, '十分钟日课.md'), 'utf8');
  const lines = md.split(/\r?\n/);

  const blocks = [];
  const rawDays = new Map();
  let curBlock = null;
  let lastObject = '';

  for (const line of lines) {
    const bm = line.match(/^##\s+块\s*(\d+)\s*·\s*Day\s*(\d+)[–-](\d+)\s+(.+)$/);
    if (bm) {
      const id = Number(bm[1]);
      const start = Number(bm[2]);
      const end = Number(bm[3]);
      const rawTitle = bm[4].trim();
      const reciteMatch = rawTitle.match(/（背\s*([^）]+)）/);
      const reciteHint = reciteMatch ? reciteMatch[1].trim() : '';
      const name = rawTitle.replace(/（背\s*[^）]+）/, '').trim();
      curBlock = { id, start, end, range: `Day ${start}–${end}`, name, reciteHint };
      blocks.push(curBlock);
      continue;
    }

    if (!curBlock) continue;
    if (!line.startsWith('|')) continue;
    if (line.includes('---')) continue;

    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (!cells.length) continue;
    if (cells[0] === 'Day') continue;

    const dayCol = cells[0].replace(/⟲/g, '').trim();
    const rangeMatch = dayCol.match(/^(\d+)[–-](\d+)$/);
    const singleMatch = dayCol.match(/^(\d+)$/);
    if (!rangeMatch && !singleMatch) continue;

    const startDay = Number(rangeMatch ? rangeMatch[1] : singleMatch[1]);
    const endDay = Number(rangeMatch ? rangeMatch[2] : singleMatch[1]);

    for (let d = startDay; d <= endDay; d++) {
      let subject = '';
      let rawWords = '';
      let task = '';
      let anchor = '';

      if (curBlock.id <= 3) {
        rawWords = cells[1] || '';
        task = cells[2] || '';
        anchor = cells[3] || '';
      } else if (curBlock.id <= 7 || curBlock.id === 9) {
        subject = cells[1] || '';
        if (subject === '同上') {
          subject = lastObject;
        } else if (rangeMatch) {
          const offset = d - startDay;
          if (curBlock.id === 7 && startDay === 61) {
            subject = `2.${19 + offset} 整偈`;
          } else if (curBlock.id === 9 && startDay === 81) {
            subject = `GRETIL 随机半偈 #${offset + 1}`;
          }
        }
        if (subject) lastObject = subject;
        task = cells[2] || '';
        anchor = cells[3] || '';
      } else if (curBlock.id === 8) {
        subject = cells[2] || '';
        task = cells[1] || '';
        anchor = `在旧日课或 ${subject} 中找到 2 个实例，能讲清变化吗？`;
      } else if (curBlock.id === 10) {
        task = cells[1] || '';
        anchor = '';
      }

      rawDays.set(d, {
        day: d,
        block: curBlock.id,
        rawWords,
        subject: subject.replace(/\*\*/g, ''),
        task: task.replace(/\*\*/g, ''),
        rawTask: task,
        anchor: anchor === '—' ? '' : anchor
      });
    }
  }

  if (blocks.length !== 10) {
    throw new Error(`Expected 10 blocks, got ${blocks.length}`);
  }
  if (rawDays.size !== 100) {
    throw new Error(`Expected 100 days, got ${rawDays.size}`);
  }
  return { blocks, rawDays };
}

function reciteForDay(d) {
  if (d <= 15) return { verseId: '1.1', label: 'Gītā 1.1', extraVerseIds: [] };
  if (d <= 25) {
    return {
      verseId: '1.2',
      label: d === 18 ? 'Gītā 1.2 · 对照 2.47' : 'Gītā 1.2',
      extraVerseIds: d === 18 ? ['2.47'] : ['1.1']
    };
  }
  if (d <= 30) {
    return { verseId: '1.3', label: 'Gītā 1.3 · 兼熟 1.1', extraVerseIds: ['1.1'] };
  }
  if (d <= 40) return { verseId: '2.47', label: 'Gītā 2.47', extraVerseIds: [] };
  if (d <= 49) {
    const idx = Math.floor((d - 41) / 2);
    const id = `2.${1 + idx}`;
    return { verseId: id, label: `Gītā ${id}`, extraVerseIds: [] };
  }
  if (d === 50) {
    return { verseId: '2.1', label: 'Gītā 2.1–2.5', extraVerseIds: ['2.2', '2.3', '2.4', '2.5'] };
  }
  if (d <= 59) {
    const vid = d <= 52 ? '2.11' : `2.${12 + (d - 53)}`;
    return { verseId: vid, label: `Gītā ${vid}`, extraVerseIds: [] };
  }
  if (d === 60) {
    return {
      verseId: '2.11',
      label: 'Gītā 2.11–2.18',
      extraVerseIds: ['2.12', '2.13', '2.14', '2.15', '2.16', '2.17', '2.18']
    };
  }
  if (d <= 64) {
    const vid = `2.${19 + (d - 61)}`;
    return { verseId: vid, label: `Gītā ${vid}`, extraVerseIds: [] };
  }
  if (d === 65) return { verseId: '2.22', label: 'Gītā 2.22', extraVerseIds: [] };
  if (d === 66) return { verseId: '2.20', label: 'Gītā 2.20', extraVerseIds: [] };
  if (d === 67) return { verseId: '2.47', label: 'Gītā 2.47', extraVerseIds: [] };
  if (d === 68) return { verseId: '2.20', label: 'Gītā 2.20', extraVerseIds: [] };
  if (d === 69) return { verseId: '2.21', label: 'Gītā 2.21（随机抽偈）', extraVerseIds: ['2.22'] };
  if (d === 70) return { verseId: '2.22', label: 'Gītā 2.22 · 阶段验收', extraVerseIds: ['2.20', '2.47'] };
  if (d <= 79) {
    const vid = `2.${23 + Math.floor((d - 71) / 2)}`;
    return {
      verseId: vid,
      label: `Gītā ${vid} · 对照 1.1 / 2.47`,
      extraVerseIds: ['1.1', '2.47']
    };
  }
  if (d === 80) return { verseId: '1.1', label: 'Gītā 1.1 + 2.47 验收', extraVerseIds: ['2.47'] };
  if (d <= 90) {
    const rot = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.11', '2.20', '2.22', '2.47', '2.48'];
    const vid = rot[(d - 81) % rot.length];
    return { verseId: vid, label: `复熟 Gītā ${vid}`, extraVerseIds: d === 90 ? ['2.47'] : [] };
  }
  return { verseId: '2.47', label: 'Gītā 2.47 复熟 · 结业 2.48', extraVerseIds: ['2.48'] };
}

const SUGGESTED_WORDS = {
  10: ['dharma', 'kṣetra', 'arjuna', 'kṛṣṇa', 'jñāna', 'devaḥ'],
  16: ['devaḥ', 'devam', 'devena', 'devasya', 'deve'],
  20: ['dharmakṣetre', 'kurukṣetre', 'samavetāḥ', 'yuyutsavaḥ', 'pāṇḍavāḥ'],
  28: ['kurukṣetre', 'kuru', 'kṣetra'],
  29: ['pāṇḍavāḥ', 'māmakāḥ', 'sañjaya'],
  30: ['dharmakṣetre', 'kurukṣetre', 'pāṇḍavāś'],
  31: ['karmaṇi', 'adhikāraḥ', 'te'],
  32: ['karmaṇi', 'eva', 'adhikāraḥ'],
  33: ['karmaṇi', 'adhikāraḥ', 'phaleṣu'],
  34: ['mā', 'phaleṣu', 'kadācana'],
  35: ['karma', 'phala', 'karmaphalahetuḥ'],
  36: ['saṅgaḥ', 'astu', 'akarmaṇi'],
  37: ['adhikāraḥ', 'karmaṇi', 'phaleṣu'],
  38: ['karmaphalahetuḥ', 'bhūḥ', 'mā'],
  39: ['karmaṇi', 'adhikāraḥ', 'saṅgaḥ'],
  40: ['karmaṇi', 'karmaphalahetuḥ', 'akarmaṇi'],
  41: ['kṛpayā', 'āviṣṭam', 'dṛṣṭvā'],
  42: ['viṣīdantam', 'uvāca', 'madhusūdanaḥ'],
  43: ['kutaḥ', 'kaśmalam', 'viṣame'],
  44: ['kaśmalam', 'āviṣṭam', 'viṣīdantam'],
  45: ['klaibyam', 'tyaktvā', 'uttiṣṭha'],
  46: ['tyaktvā', 'uttiṣṭha', 'kuru'],
  47: ['bhīṣmam', 'saṅkhye', 'pūjārhau'],
  48: ['madhusūdanaḥ', 'pūjārhau', 'saṅkhye'],
  49: ['gurūn', 'bhaikṣyam', 'bhogān'],
  50: ['uvāca', 'kaśmalam', 'uttiṣṭha'],
  51: ['aśocyān', 'paṇḍitāḥ', 'gatāsūn'],
  52: ['viṣīdantam', 'aśocyān', 'paṇḍitāḥ'],
  53: ['janādhipāḥ', 'bhaviṣyāmaḥ', 'āsam'],
  54: ['dehinaḥ', 'dehāntaraprāptiḥ', 'dhīraḥ'],
  55: ['mātrāsparśāḥ', 'anityāḥ', 'titikṣasva'],
  56: ['puruṣarṣabha', 'samaduḥkhasukham', 'amṛtatvāya'],
  57: ['asataḥ', 'sataḥ', 'tattvadarśibhiḥ'],
  58: ['avināśi', 'tatam', 'kartum'],
  59: ['antavantaḥ', 'śarīriṇaḥ', 'yudhyasva'],
  60: ['janādhipāḥ', 'samaduḥkhasukham', 'mātrāsparśāḥ'],
  61: ['hantāram', 'hanyate', 'vijānītaḥ'],
  62: ['jāyate', 'śāśvataḥ', 'purāṇaḥ'],
  63: ['avyayam', 'ghātayati', 'nitya'.replace('nitya', 'jāyate')],
  64: ['vāsāṃsi', 'jīrṇāni', 'navāni'],
  65: ['vāsāṃsi', 'jīrṇāni', 'navāni'],
  66: ['śāśvataḥ', 'purāṇaḥ', 'hanyate'],
  67: ['adhikāraḥ', 'phaleṣu', 'akarmaṇi'],
  68: ['jāyate', 'śāśvataḥ', 'purāṇaḥ'],
  69: ['avyayam', 'ghātayati', 'saṅgaḥ'],
  70: ['vāsāṃsi', 'jīrṇāni', 'samatvam'],
  71: ['saṅgaḥ', 'astu', 'evādhikāraḥ'],
  72: ['pāṇḍavāś', 'caiva', 'pāṇḍavāḥ'],
  73: ['caiva', 'ca', 'eva'],
  74: ['evādhikāraḥ', 'adhikāraḥ', 'eva'],
  75: ['karmaṇi', 'astu', 'akarmaṇi'],
  76: ['saṅgaḥ', 'astu', 'bhūḥ'],
  77: ['devaḥ', 'devam', 'devena'],
  78: ['phalam', 'kṣetram'.replace('kṣetram', 'kṣetra'), 'jñānam'],
  79: ['samavetāḥ', 'viṣīdantam', 'āviṣṭam'],
  80: ['pāṇḍavāś', 'caiva', 'evādhikāraḥ'],
  81: ['dharmakṣetre', 'kurukṣetre', 'samavetāḥ'],
  82: ['dṛṣṭvā', 'dharma', 'karoti'],
  83: ['tyaktvā', 'uttiṣṭha', 'adhikāraḥ'],
  84: ['aśocyān', 'paṇḍitāḥ', 'dhīraḥ'],
  85: ['jāyate', 'śāśvataḥ', 'purāṇaḥ'],
  86: ['vāsāṃsi', 'jīrṇāni', 'navāni'],
  87: ['chindanti', 'pāvakaḥ', 'mārutaḥ'],
  88: ['acchedyaḥ', 'sthāṇuḥ', 'sanātanaḥ'],
  89: ['jātasya', 'dhruvaḥ', 'aparihārye'],
  90: ['yogasthaḥ', 'samatvam', 'karmāṇi'],
  91: ['yogasthaḥ', 'kuru', 'dhanañjaya'],
  92: ['yogasthaḥ', 'karmāṇi', 'siddhyasiddhyoḥ'],
  93: ['siddhyasiddhyoḥ', 'samatvam', 'ucyate'],
  94: ['yogasthaḥ', 'siddhyasiddhyoḥ', 'karmaphalahetuḥ'],
  95: ['yogasthaḥ', 'karmāṇi', 'samatvam'],
  96: ['samatvam', 'tyaktvā', 'bhūtvā'],
  97: ['yogasthaḥ', 'samatvam', 'ucyate'],
  98: ['adhikāraḥ', 'samatvam', 'bhūtvā'],
  99: ['dharma', 'karmaṇi', 'samatvam'],
  100: ['yogasthaḥ', 'samatvam', 'kuru']
};

function makeWordList(d, rawWords, block) {
  let keys = [];
  let source = 'assigned';
  if (SUGGESTED_WORDS[d]) {
    keys = SUGGESTED_WORDS[d];
    source = block >= 4 ? 'pick' : 'review';
  } else if (rawWords && rawWords !== '—') {
    keys = rawWords.split(/[,，]/).map((w) => w.trim()).filter(Boolean);
  }
  return {
    source,
    words: keys.map((w) => ({
      iast: w,
      devanagari: mustDevanagari(w, `Day ${d} word`),
      gloss: WORD_GLOSSES[w] || '当日核心词形，配合词尾与语境认读'
    }))
  };
}

function defaultTitle(d, raw) {
  if (raw.block === 8) {
    return raw.task.length > 18 ? raw.task.slice(0, 18) : raw.task;
  }
  if (raw.block === 10) {
    if (d === 100) return '结业 commit';
    return raw.task.replace(/（.*?）/g, '').slice(0, 16);
  }
  if (raw.task.includes('验收')) {
    return `${raw.subject ? raw.subject + ' · ' : ''}阶段验收`;
  }
  if (d >= 61 && d <= 64) return `${raw.subject}四步`;
  if (d >= 81 && d <= 88) return `陌生半偈 #${d - 80}`;
  if (raw.block === 1) {
    const map = {
      1: '认元音 a–ū',
      2: '认 ṛ ṝ e–au',
      3: '喉音五字母',
      4: '腭音与 jñ',
      5: '卷舌 vs 齿音',
      6: '唇音（ph≠f）',
      7: '半元音与咝音',
      8: 'ḥ 与 ṃ 辨识',
      9: '高频连写字',
      10: '认字验收'
    };
    return map[d];
  }
  if (raw.block === 2) {
    const map = {
      11: '主格 -aḥ',
      12: '宾格 -am',
      13: '具格 -ena',
      14: '属格 -asya',
      15: '处格 -e',
      16: 'deva 五格卡',
      17: '动词 √as · 点标点',
      18: '动词 √bhū',
      19: '不变词 caiva',
      20: '五格验收'
    };
    return map[d];
  }
  if (raw.block === 3) {
    const map = {
      21: '阴性 -ā / -ī',
      22: '-i / -u 结尾',
      23: '中性主宾同形',
      24: '复合词切断点',
      25: '二元复合词',
      26: '分词形状初认',
      27: '呼格 sañjaya',
      28: '六栏表：kurukṣetre',
      29: '六栏表：pāṇḍavāḥ',
      30: '复合词验收'
    };
    return map[d];
  }
  const cleanTask = raw.task.replace(/[①②③④]/g, '').replace(/[:：].*$/, '').trim();
  if (raw.subject && cleanTask) {
    const t = `${raw.subject} · ${cleanTask}`;
    return t.length <= 22 ? t : cleanTask.slice(0, 18);
  }
  return (cleanTask || raw.subject || `Day ${String(d).padStart(3, '0')}`).slice(0, 20);
}

function defaultAnchor(d, raw) {
  if (raw.anchor) return raw.anchor;
  const fallbackMap = {
    43: '这半偈里哪些词靠连声粘在了一起？',
    45: 'tyaktvottiṣṭha 处两个词的元音怎么合并的？',
    47: '找出 iṣubhiḥ 或 pūjārhau 的词尾特征，卡在哪一词？',
    48: '这半偈里有几个 -aḥ 或呼格词？',
    57: '四步里哪一步耗时最长？',
    58: '复合词或否定词有没有误切？',
    59: '所挑单词的六栏表里，哪一栏最需要查证？',
    91: '为什么选这首作为结业偈？',
    92: '你把 daṇḍa 插在哪里？有无第二种断法？',
    93: '这首偈里共有几处复合词？最难切的是哪个？',
    94: '哪些词尾能不查字典直接报出格位或人称？',
    95: '三词六栏表里，哪一栏的判断最值得反复推敲？',
    96: '白话译是否保留了原偈的语序和张力？',
    97: '骈译为了对仗补了什么字，又舍掉了什么？',
    98: '与 Day 39 的 2.47 白话译相比，你的判断变在哪里？',
    99: '统计：共背几偈、写了几个六栏词条、判断被推翻几次？',
    100: '一句话写下你的结业判断：每个译法背后都有依据吗？'
  };
  return fallbackMap[d] || '今天这一步里，最确定与最不确定的一处各是什么？';
}

function loadAudioManifest() {
  const manifestPath = path.join(ROOT, 'docs', 'audio', 'manifest.json');
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    throw new Error(`Failed to parse ${manifestPath}: ${err.message}`);
  }
}

function buildData() {
  const audioManifest = loadAudioManifest();
  const verseAudio = audioManifest?.verses || {};
  const wordAudio = audioManifest?.words || {};
  const letterAudio = audioManifest?.letters || {};

  const verses = VERSES_RAW.map((v) => {
    const devanagariLines = v.lines.map((ln) => mustDevanagari(ln, `verse ${v.id}`));
    const padaccheda = v.padaccheda.map((p) => ({
      iast: p.iast,
      devanagari: mustDevanagari(p.iast, `padaccheda ${v.id} ${p.iast}`),
      gloss: p.gloss
    }));
    return {
      id: v.id,
      speaker: v.speaker,
      speakerDevanagari: v.speaker ? mustDevanagari(v.speaker, `speaker ${v.id}`) : '',
      speakerZh: v.speakerZh,
      meter: v.meter,
      lines: v.lines,
      devanagariLines,
      padaccheda,
      rhythm: v.rhythm,
      summaryZh: v.summaryZh,
      audio: verseAudio[v.id] || ''
    };
  });

  const { blocks, rawDays } = parseCurriculum();
  const days = [];

  for (let d = 1; d <= 100; d++) {
    const raw = rawDays.get(d);
    const recite = reciteForDay(d);
    const { source, words } = makeWordList(d, raw.rawWords, raw.block);
    const wordsWithAudio = words.map((w) => ({
      ...w,
      audio: wordAudio[w.iast] || ''
    }));
    const task = raw.task;
    const isCheckpoint = raw.rawTask.includes('验收') || d === 100;

    days.push({
      day: d,
      block: raw.block,
      title: defaultTitle(d, raw),
      isReview: d % 7 === 0,
      isCheckpoint,
      recite,
      words: wordsWithAudio,
      wordsSource: source,
      step: {
        subject: raw.subject || recite.label,
        task
      },
      anchor: defaultAnchor(d, raw),
      timerSecs: [120, 180, 240, 60]
    });
  }

  const withLetterAudio = (arr) => arr.map((item) => ({
    ...item,
    audio: letterAudio[item.iast] || ''
  }));

  const reference = {
    ...REFERENCE_RAW,
    vowels: withLetterAudio(REFERENCE_RAW.vowels),
    stopGroups: REFERENCE_RAW.stopGroups.map((g) => ({
      ...g,
      items: withLetterAudio(g.items)
    })),
    semivowels: withLetterAudio(REFERENCE_RAW.semivowels),
    sibilants: withLetterAudio(REFERENCE_RAW.sibilants),
    marks: withLetterAudio(REFERENCE_RAW.marks),
    conjuncts: withLetterAudio(REFERENCE_RAW.conjuncts),
    declensions: REFERENCE_RAW.declensions.map((row) => ({
      ...row,
      nomDev: mustDevanagari(row.nom, `decl ${row.stem} nom`),
      accDev: mustDevanagari(row.acc, `decl ${row.stem} acc`),
      insDev: mustDevanagari(row.ins.replace('*', ''), `decl ${row.stem} ins`),
      genDev: mustDevanagari(row.gen, `decl ${row.stem} gen`),
      locDev: mustDevanagari(row.loc, `decl ${row.stem} loc`)
    }))
  };

  const audio = audioManifest
    ? {
        voice: audioManifest.voice,
        fallbackVoice: audioManifest.fallbackVoice || '',
        format: audioManifest.format || '',
        counts: audioManifest.counts || {},
        verses: verseAudio,
        words: wordAudio,
        letters: letterAudio
      }
    : null;

  return { blocks, verses, days, reference, audio };
}

function buildVerseLibraryMarkdown(verses, days) {
  const dayRefs = new Map();
  for (const v of verses) dayRefs.set(v.id, []);
  for (const d of days) {
    const ids = new Set([d.recite.verseId, ...d.recite.extraVerseIds]);
    for (const id of ids) {
      if (dayRefs.has(id)) dayRefs.get(id).push(d.day);
    }
  }

  const out = [];
  out.push('# 核心偈颂库 · 《薄伽梵歌》百日日课收录');
  out.push('');
  out.push('> 完整收录 `十分钟日课.md` 百日主线涉及的全部 29 首《薄伽梵歌》核心偈颂（1.1–1.5、2.1–2.5、2.11–2.27、2.47–2.48）。');
  out.push('> 统一采用严格 IAST 转写（`ṃ` 作随韵 anusvāra、`ḥ` 作止声 visarga、`\'` 作省音符 avagraha、`। / ॥` 作 daṇḍa），天城体由 `docs/iast.js` 从同源 IAST 生成。');
  out.push('');
  out.push('## 目录');
  out.push('');
  out.push('| 偈号 | 格律 | 引述 / 提示 | 对应日课 |');
  out.push('|---|---|---|---|');
  for (const v of verses) {
    const refDays = dayRefs.get(v.id);
    const refText = refDays.length ? refDays.slice(0, 6).map((n) => `D${String(n).padStart(3, '0')}`).join(', ') + (refDays.length > 6 ? ` 等 ${refDays.length} 天` : '') : '—';
    out.push(`| [${v.id}](#gita-${v.id.replace('.', '-')}) | ${v.meter} | ${v.speakerZh || '续偈'} | ${refText} |`);
  }
  out.push('');

  for (const v of verses) {
    const anchor = `gita-${v.id.replace('.', '-')}`;
    const refDays = dayRefs.get(v.id);
    out.push(`---`);
    out.push('');
    out.push(`<a id="${anchor}"></a>`);
    out.push(`## ${v.id}${v.speakerZh ? ` · ${v.speakerZh}` : ''}`);
    out.push('');
    out.push(`- **格律**：${v.meter}${refDays.length ? ` ｜ **日课**：${refDays.map((n) => `Day ${String(n).padStart(3, '0')}`).join('、')}` : ''}`);
    if (v.speaker) {
      out.push(`- **引语**：${v.speakerDevanagari} / *${v.speaker}*`);
    }
    out.push('');
    out.push('**天城体（Devanāgarī）**');
    out.push('');
    out.push('```text');
    for (const dl of v.devanagariLines) out.push(dl);
    out.push('```');
    out.push('');
    out.push('**IAST 转写**');
    out.push('');
    out.push('```text');
    for (const il of v.lines) out.push(il);
    out.push('```');
    out.push('');
    out.push('**逐词切分（padaccheda）与关键词义**');
    out.push('');
    out.push('| 天城体 | IAST | 词义与形态提示 |');
    out.push('|---|---|---|');
    for (const p of v.padaccheda) {
      out.push(`| ${p.devanagari} | \`${p.iast}\` | ${p.gloss} |`);
    }
    out.push('');
    out.push(`- **大意**：${v.summaryZh}`);
    out.push(`- **诵读节奏**：${v.rhythm}`);
    out.push('');
  }

  return out.join('\n');
}

const data = buildData();

const dataJsContent = `// 由 scripts/build-web-data.mjs 自动生成，请勿手改。\n` +
  `(function (root, factory) {\n` +
  `  if (typeof module === 'object' && module.exports) {\n` +
  `    module.exports = factory();\n` +
  `  } else {\n` +
  `    root.SANSKRIT_DATA = factory();\n` +
  `  }\n` +
  `})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n` +
  `  return ${JSON.stringify(data, null, 2)};\n` +
  `});\n`;

fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.mkdirSync(path.join(ROOT, '材料'), { recursive: true });

fs.writeFileSync(path.join(ROOT, 'docs', 'data.js'), dataJsContent, 'utf8');
fs.writeFileSync(
  path.join(ROOT, '材料', '核心偈颂库.md'),
  buildVerseLibraryMarkdown(data.verses, data.days),
  'utf8'
);

console.log(`Generated docs/data.js and 材料/核心偈颂库.md: ${data.blocks.length} blocks, ${data.days.length} days, ${data.verses.length} verses.`);
