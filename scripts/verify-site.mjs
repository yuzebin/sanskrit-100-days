import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const iastMod = require('../docs/iast.js');
const data = require('../docs/data.js');

const { iastToDevanagari, hasResidualLatin } = iastMod;

function testIast() {
  const g1 = iastToDevanagari('dharmakṣetre kurukṣetre samavetā yuyutsavaḥ | māmakāḥ pāṇḍavāś caiva kim akurvata sañjaya ||');
  assert.equal(hasResidualLatin(g1), false, `Gita 1.1 residual Latin: ${g1}`);
  for (const tok of ['धर्मक्षेत्रे', 'कुरुक्षेत्रे', 'पाण्डवाश्', 'सञ्जय', '।', '॥']) {
    assert.ok(g1.includes(tok), `Gita 1.1 missing ${tok} in ${g1}`);
  }

  const g247 = iastToDevanagari("karmaṇy evādhikāras te mā phaleṣu kadācana | mā karmaphalahetur bhūr mā te saṅgo 'stv akarmaṇi ||");
  assert.equal(hasResidualLatin(g247), false, `Gita 2.47 residual Latin: ${g247}`);
  for (const tok of ['कर्मण्य्', 'एवाधिकारस्', 'फलेषु', 'सङ्गोऽस्त्व्', 'अकर्मणि', '।', '॥']) {
    assert.ok(g247.includes(tok), `Gita 2.47 missing ${tok} in ${g247}`);
  }

  // Test combining diacritics normalization and anusvara variant
  assert.equal(iastToDevanagari('ṛ\u0304'), 'ॠ');
  assert.equal(iastToDevanagari('ṁ'), 'ं');

  // Test all 48+ letters, marks, conjuncts, and core words
  const tokens = [
    'a', 'ā', 'i', 'ī', 'u', 'ū', 'ṛ', 'ṝ', 'ḷ', 'ḹ', 'e', 'ai', 'o', 'au',
    'ka', 'kha', 'ga', 'gha', 'ṅa',
    'ca', 'cha', 'ja', 'jha', 'ña',
    'ṭa', 'ṭha', 'ḍa', 'ḍha', 'ṇa',
    'ta', 'tha', 'da', 'dha', 'na',
    'pa', 'pha', 'ba', 'bha', 'ma',
    'ya', 'ra', 'la', 'va', 'śa', 'ṣa', 'sa', 'ha',
    'aṃ', 'aḥ', 'kṣa', 'jña', 'śra', 'tra', 'pra', 'dra',
    'dharma', 'kṣetra', 'arjuna', 'kṛṣṇa', 'karma', 'guru', 'jñāna',
    'devaḥ', 'kurukṣetre', 'pāṇḍavāś', 'caiva', 'yuyutsavaḥ', 'bhūr', "saṅgo 'stv"
  ];
  for (const t of tokens) {
    const dev = iastToDevanagari(t);
    assert.ok(dev.length > 0, `Empty output for ${t}`);
    assert.equal(hasResidualLatin(dev), false, `Residual Latin for ${t} -> ${dev}`);
  }
  assert.equal(iastToDevanagari('kṣa'), 'क्ष');
  assert.equal(iastToDevanagari('jña'), 'ज्ञ');
  assert.equal(iastToDevanagari('śrī'), 'श्री');
  assert.equal(iastToDevanagari('tra'), 'त्र');
  assert.equal(iastToDevanagari('pra'), 'प्र');
  assert.equal(iastToDevanagari('dra'), 'द्र');
  console.log(`[PASS] docs/iast.js (${tokens.length} tokens + Gita 1.1 & 2.47)`);
}

const REQUIRED_VERSES = [
  '1.1', '1.2', '1.3', '1.4', '1.5',
  '2.1', '2.2', '2.3', '2.4', '2.5',
  '2.11', '2.12', '2.13', '2.14', '2.15', '2.16', '2.17', '2.18', '2.19', '2.20', '2.21', '2.22', '2.23', '2.24', '2.25', '2.26', '2.27',
  '2.47', '2.48'
];

function testData() {
  assert.equal(data.blocks.length, 10, `Expected 10 blocks, got ${data.blocks.length}`);
  assert.equal(data.days.length, 100, `Expected 100 days, got ${data.days.length}`);

  const serialized = JSON.stringify(data);
  assert.equal(/\bundefined\b/.test(serialized), false, 'Found literal "undefined" in data.js');

  const verseIds = new Set(data.verses.map((v) => v.id));
  for (const id of REQUIRED_VERSES) {
    assert.ok(verseIds.has(id), `Missing required verse ${id}`);
  }
  for (const v of data.verses) {
    assert.ok(v.lines.length === 2, `Verse ${v.id} must have 2 lines`);
    assert.ok(v.devanagariLines.length === 2, `Verse ${v.id} must have 2 Devanagari lines`);
    assert.ok(v.padaccheda.length >= 4, `Verse ${v.id} padaccheda too short`);
    assert.ok(v.rhythm && v.summaryZh, `Verse ${v.id} missing rhythm/summaryZh`);
    v.lines.forEach((ln, idx) => {
      const recomputed = iastToDevanagari(ln);
      assert.equal(v.devanagariLines[idx], recomputed, `Mismatch Devanagari for ${v.id} line ${idx + 1}`);
      assert.equal(hasResidualLatin(recomputed), false, `Residual Latin in ${v.id} line ${idx + 1}: ${recomputed}`);
    });
  }

  for (let i = 0; i < 100; i++) {
    const d = data.days[i];
    const expectedDay = i + 1;
    assert.equal(d.day, expectedDay, `Day sequence broken at index ${i}`);
    assert.ok(d.block >= 1 && d.block <= 10, `Invalid block for day ${expectedDay}`);
    assert.ok(d.title && d.title.trim().length > 0, `Empty title for day ${expectedDay}`);
    assert.equal(d.isReview, expectedDay % 7 === 0, `Wrong isReview flag on day ${expectedDay}`);
    assert.ok(verseIds.has(d.recite.verseId), `Missing recite verse ${d.recite.verseId} on day ${expectedDay}`);
    assert.ok(Array.isArray(d.words) && d.words.length > 0, `Empty words on day ${expectedDay}`);
    for (const w of d.words) {
      assert.ok(w.iast && w.devanagari && w.gloss, `Incomplete word card on day ${expectedDay}`);
      assert.equal(hasResidualLatin(w.devanagari), false, `Residual Latin in word ${w.iast} on day ${expectedDay}: ${w.devanagari}`);
    }
    assert.ok(d.step && d.step.task && d.step.task.trim().length > 0, `Empty step.task on day ${expectedDay}`);
    assert.ok(d.anchor && d.anchor.trim().length > 0, `Empty anchor on day ${expectedDay}`);
  }
  console.log(`[PASS] docs/data.js (10 blocks, 100 days, ${data.verses.length} verses)`);
}

function testMaterials() {
  const files = ['核心偈颂库.md', '字母与发音速查.md', '五格与连声速查.md'];
  for (const name of files) {
    const full = path.join(ROOT, '材料', name);
    assert.ok(fs.existsSync(full), `Missing 材料/${name}`);
    const content = fs.readFileSync(full, 'utf8');
    assert.ok(content.length > 500, `材料/${name} looks unexpectedly short`);
  }
  const lib = fs.readFileSync(path.join(ROOT, '材料', '核心偈颂库.md'), 'utf8');
  for (const v of data.verses) {
    assert.ok(lib.includes(`## ${v.id}`), `核心偈颂库.md missing heading for ${v.id}`);
    for (const ln of v.lines) {
      assert.ok(lib.includes(ln), `核心偈颂库.md missing IAST line for ${v.id}: ${ln}`);
    }
  }
  console.log('[PASS] 材料/ markdown files & 29-verse sync');
}

// 打卡表的行日期是打卡脚本的派生数据：已勾的 Day 行日期必须等于 day-NNN.md 表头日期。
// 每晚 21:00 的督促靠行日期判断「今天是否已打卡」，这里错了它就会读错。
function isIsoDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}

function testCheckinTable() {
  const table = fs.readFileSync(path.join(ROOT, '打卡表.md'), 'utf8');
  const rows = [...table.matchAll(/^- \[([ x])\] \*\*Day (\d{3})\*\*(.*)$/gm)];
  assert.equal(rows.length, 100, `Expected 100 Day rows in 打卡表.md, got ${rows.length}`);

  let checked = 0;
  for (const [, mark, num, rest] of rows) {
    if (mark !== 'x') continue;
    checked++;
    const dayFile = `day-${num}.md`;
    const dayPath = path.join(ROOT, dayFile);
    assert.ok(fs.existsSync(dayPath), `Day ${num} 已打卡，但 ${dayFile} 不存在`);

    const head = fs.readFileSync(dayPath, 'utf8').split('\n')[0].trim();
    const header = /^Day (\d{3})｜(\d{4}-\d{2}-\d{2})$/.exec(head);
    assert.ok(
      header && header[1] === num && isIsoDate(header[2]),
      `Day ${num} 已打卡，但 ${dayFile} 表头不是「Day ${num}｜YYYY-MM-DD」：${head}`
    );

    const rowDate = rest.split(' · ').map((f) => f.trim()).find(Boolean) || '';
    assert.equal(rowDate, header[2], `Day ${num} 打卡日期不符：打卡表「${rowDate}」≠ ${dayFile} 表头「${header[2]}」`);
  }
  console.log(`[PASS] 打卡表.md (${checked} 天已打卡，行日期 = day-NNN.md 表头日期)`);
}

function testHtmlAndSyntax() {
  const htmlFiles = ['index.html', 'overview.html'];
  for (const hf of htmlFiles) {
    const full = path.join(ROOT, 'docs', hf);
    const html = fs.readFileSync(full, 'utf8');
    const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((m) => m[1]);
    for (const r of refs) {
      if (r.startsWith('#') || r.startsWith('mailto:')) continue;
      assert.equal(/^https?:\/\//i.test(r), false, `External CDN reference found in ${hf}: ${r}`);
      const target = r.split('?')[0];
      assert.ok(fs.existsSync(path.join(ROOT, 'docs', target)), `Missing asset ${target} referenced by ${hf}`);
    }
  }

  const appJs = fs.readFileSync(path.join(ROOT, 'docs', 'app.js'), 'utf8');
  const overviewJs = fs.readFileSync(path.join(ROOT, 'docs', 'overview.js'), 'utf8');
  assert.ok(appJs.includes("'sanskrit_100days_v1'"), 'app.js missing storage key sanskrit_100days_v1');
  assert.ok(overviewJs.includes("'sanskrit_100days_v1'"), 'overview.js missing storage key sanskrit_100days_v1');

  const jsFiles = [
    'docs/iast.js',
    'docs/data.js',
    'docs/app.js',
    'docs/overview.js',
    'scripts/corpus-data.mjs',
    'scripts/build-web-data.mjs',
    'scripts/verify-site.mjs'
  ];
  for (const jf of jsFiles) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, jf)], { stdio: 'inherit' });
  }
  console.log(`[PASS] HTML local assets & node --check (${jsFiles.length} JS files)`);
}

function isValidMp3Header(buf) {
  if (buf.length < 500) return false;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return true; // ID3
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0; // MPEG frame sync
}

function probeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' }
  ).trim();
  const dur = Number(out);
  assert.ok(Number.isFinite(dur) && dur > 0.05, `Invalid duration (${out}) for ${filePath}`);
  return dur;
}

function testAudioAssets() {
  const manifestPath = path.join(ROOT, 'docs', 'audio', 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'Missing docs/audio/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.ok(data.audio, 'docs/data.js missing top-level audio mapping');

  const refs = new Set();

  for (const v of data.verses) {
    assert.ok(v.audio, `Verse ${v.id} missing audio path`);
    assert.equal(v.audio, manifest.verses[v.id], `Verse ${v.id} audio mismatch with manifest`);
    assert.equal(v.audio, data.audio.verses[v.id], `Verse ${v.id} audio mismatch with data.audio`);
    refs.add(v.audio);
  }

  for (const day of data.days) {
    for (const w of day.words) {
      assert.ok(w.audio, `Word ${w.iast} on day ${day.day} missing audio path`);
      assert.equal(w.audio, manifest.words[w.iast], `Word ${w.iast} audio mismatch with manifest`);
      refs.add(w.audio);
    }
  }

  const ref = data.reference;
  const letterItems = [
    ...ref.vowels,
    ...ref.stopGroups.flatMap((g) => g.items),
    ...ref.semivowels,
    ...ref.sibilants,
    ...ref.marks,
    ...ref.conjuncts
  ];
  for (const it of letterItems) {
    assert.ok(it.audio, `Letter ${it.iast} missing audio path`);
    assert.equal(it.audio, manifest.letters[it.iast], `Letter ${it.iast} audio mismatch with manifest`);
    refs.add(it.audio);
  }

  let totalBytes = 0;
  let minDur = Infinity;
  let maxDur = 0;
  for (const rel of refs) {
    const full = path.join(ROOT, 'docs', rel);
    assert.ok(fs.existsSync(full), `Missing audio file: docs/${rel}`);
    const buf = fs.readFileSync(full);
    assert.ok(isValidMp3Header(buf), `Invalid MP3 header or size (<500B): docs/${rel} (${buf.length}B)`);
    totalBytes += buf.length;
    const dur = probeDuration(full);
    if (dur < minDur) minDur = dur;
    if (dur > maxDur) maxDur = dur;
  }

  const maxBudgetBytes = 10 * 1024 * 1024;
  assert.ok(totalBytes <= maxBudgetBytes, `docs/audio exceeds 10 MB budget: ${totalBytes} bytes`);
  console.log(
    `[PASS] docs/audio (${refs.size} MP3 files, ${(totalBytes / (1024 * 1024)).toFixed(2)} MB, dur ${minDur.toFixed(2)}s–${maxDur.toFixed(2)}s)`
  );
}

testIast();
testData();
testAudioAssets();
testMaterials();
testCheckinTable();
testHtmlAndSyntax();
console.log('ALL CHECKS PASSED.');
