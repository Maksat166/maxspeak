import fs from 'fs';
import path from 'path';
const dir = process.argv[2] || path.resolve(import.meta.dirname, '../content/lessons');
const only = process.argv.slice(3);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && (!only.length || only.includes(f.replace('.json', ''))));
let bad = 0;
const cyr = /[Ѐ-ӿ]/;
for (const f of files) {
  const errs = [];
  const e = (m) => errs.push(m);
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (x) { console.log(`✗ ${f}: invalid JSON ${x.message}`); bad++; continue; }
  const id = f.replace('.json', '');
  if (d.id !== id) e(`id mismatch ${d.id}`);
  for (const k of ['title', 'kk', 'intro']) if (!d[k] || typeof d[k] !== 'string') e(`missing ${k}`);
  if (!cyr.test(d.kk || '')) e('kk must be Kazakh');
  if (!cyr.test(d.intro || '')) e('intro must be Kazakh');
  if (!Array.isArray(d.skills) || d.skills.length < 2 || d.skills.some((s) => !['reading', 'listening', 'speaking', 'writing'].includes(s))) e('skills');
  const th = d.theory || [];
  if (th.length < 5) e('theory <5 blocks');
  for (const b of th) {
    if (!['p', 'rule', 'tip', 'table', 'cmp', 'dialog'].includes(b.type)) e(`theory type ${b.type}`);
    if (b.type === 'table' && !(Array.isArray(b.head) && Array.isArray(b.rows) && b.rows.every((r) => r.length === b.head.length))) e('table shape');
    if (b.type === 'cmp' && !(b.wrong && b.right && b.why)) e('cmp fields');
    if (b.type === 'dialog' && !(Array.isArray(b.lines) && b.lines.length >= 4 && b.lines.every((l) => l.who && l.en && l.kk))) e('dialog lines (>=4 with who,en,kk)');
    if ((b.type === 'p' || b.type === 'tip' || b.type === 'rule') && !(b.text || '').trim()) e('empty text');
  }
  if (!th.some((b) => b.type === 'cmp')) e('no cmp');
  if (!th.some((b) => b.type === 'dialog')) e('no dialog');
  if (!th.some((b) => b.type === 'rule' || b.type === 'table')) e('no rule/table');
  const v = d.vocab || [];
  if (v.length < 12 || v.length > 16) e(`vocab count ${v.length}`);
  if (new Set(v.map((x) => x[0].toLowerCase())).size !== v.length) e('vocab dup');
  if (v.some((x) => !Array.isArray(x) || x.length < 3 || !x[0] || !x[1] || !cyr.test(x[1]))) e('vocab shape/kk');
  const ex = d.examples || [];
  if (ex.length < 5 || ex.length > 6 || ex.some((x) => x.length !== 2 || !x[0] || !x[1])) e(`examples ${ex.length}`);
  const xs = d.exercises || [];
  const n = (t) => xs.filter((x) => x.type === t).length;
  const ws = id.includes('-ws-');
  if (xs.length < 10 || xs.length > (ws ? 14 : 12)) e(`exercises ${xs.length}`);
  if (n('choice') < 4 || n('fill') < 2 || n('order') < 1 || n('listen') < 2 || n('speak') < 2 || n('write') < 1) e(`mix c${n('choice')} f${n('fill')} o${n('order')} l${n('listen')} s${n('speak')} w${n('write')}`);
  if (!xs.some((x) => x.type === 'choice' && x.passage)) e('no reading passage choice');
  xs.forEach((x, i) => {
    const p = `ex${i + 1}(${x.type})`;
    if (!['choice', 'fill', 'order', 'listen', 'speak', 'write'].includes(x.type)) return e(`${p} bad type`);
    if (!x.skill || !x.topic) e(`${p} skill/topic`);
    if (x.type === 'choice' || x.type === 'listen') {
      if (!Array.isArray(x.options) || x.options.length !== 4 || new Set(x.options.map((o) => String(o).toLowerCase())).size !== 4) e(`${p} options`);
      if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer > 3) e(`${p} answer`);
      if (x.type === 'choice' && !x.q) e(`${p} q`);
      if (x.type === 'listen' && x.options && x.options[x.answer] !== x.text) e(`${p} text != correct option`);
      if (!x.why) e(`${p} why`);
    }
    if (x.type === 'fill' && !(x.before !== undefined && x.after !== undefined && Array.isArray(x.accepted) && x.accepted.length && x.accepted.every((a) => a === a.toLowerCase()) && x.why)) e(`${p} fill fields`);
    if (x.type === 'order') {
      const w = (x.sentence || '').split(' ');
      if (w.length < 3 || w.length > 9 || /[.!?]$/.test(x.sentence) || /\s{2}/.test(x.sentence)) e(`${p} sentence`);
    }
    if (x.type === 'speak' && !(x.text && x.tr)) e(`${p} speak`);
    if (x.type === 'write' && !(x.prompt && Array.isArray(x.any) && x.any.length && x.any.every((a) => a === a.toLowerCase()) && x.model && x.why)) e(`${p} write fields`);
  });
  if (ws) {
    const sk = id.replace('a1-ws-', '');
    if (xs.filter((x) => x.skill === sk).length < 8) e(`workshop needs >=8 ${sk} exercises`);
  }
  if (errs.length) { bad++; console.log(`✗ ${f}: ${errs.join('; ')}`); } else console.log(`✓ ${f}`);
}
console.log(bad ? `${bad} file(s) with errors` : 'ALL OK');
process.exit(bad ? 1 : 0);
