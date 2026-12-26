import assert from 'node:assert/strict';
import { test } from 'node:test';
import { XMLValidator } from 'fast-xml-parser';
import { assertSnapshot, fromRoot, loadConfig, loadSnapshot } from '../scripts/lib/config.ts';
import { parse, plainText } from '../scripts/lib/markdown.ts';
import { esc } from '../scripts/lib/svg.ts';
import { level, toWeeks, weekday } from '../scripts/lib/stats.ts';
import { WINDOW_RAMP } from '../scripts/lib/palette.ts';
import { readIntro, renderAll, syncReadmeAlt } from '../scripts/generate.ts';
import type { Snapshot } from '../scripts/lib/types.ts';

const sample = loadSnapshot(fromRoot('data/sample-data.json'));
const config = loadConfig();
const intro = readIntro();
const render = (snap: Snapshot = sample, text = intro) => renderAll(snap, config, text);

test('rendering is deterministic', () => {
  assert.deepEqual(render(), render(structuredClone(sample)));
});

test('every output is well-formed, self-contained SVG', () => {
  for (const [name, svg] of Object.entries(render())) {
    assert.equal(XMLValidator.validate(svg), true, name);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), `${name} has a bad number`);
    assert.ok(!/(?:href|src)="(?!#)/.test(svg), `${name} references something external`);
    assert.ok(svg.length < 120 * 1024, `${name} is too large`);
  }
});

test('sample data is labelled as such in the main image', () => {
  assert.match(render()['city.svg'], /SAMPLE DATA/);
});

test('each day becomes one window whose colour matches its level', () => {
  const svg = render()['city.svg'];
  const city = svg.slice(svg.indexOf('<g id="city">'), svg.indexOf('</g>', svg.indexOf('<g id="city">')));
  const windows = [...city.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="7" height="5" fill="(#[0-9a-f]{6})"/g)];
  assert.equal(windows.length, sample.calendar.days.length);
  const expected = toWeeks(sample.calendar.days).flatMap((w) => w.map((d) => WINDOW_RAMP[level(d.count)]));
  assert.deepEqual(windows.map((m) => m[2]), expected);
  const first = sample.calendar.days[0]!;
  const sunday = windows.find((_, i) => weekday(sample.calendar.days[i]!.date) === 0)!;
  assert.equal(Number(windows[0]![1]) - Number(sunday[1]), weekday(first.date) * 8);
});

test('both intro windows preserve the Markdown in order, including language icons', () => {
  const expected = parse(intro).map((line) => line.map((s) => s.text).join('')).join(' ');
  const normalize = (text: string) => text.trim().replace(/\s+/g, ' ');
  const files = render();
  for (const name of ['intro.svg', 'intro-mobile.svg'] as const) {
    // Buffer text uses tspans. Individual icon titles take the place of language names.
    const buffer = files[name].split('</defs>')[1]!;
    const parts = [...buffer.matchAll(/<text\b[^>]*>(<tspan\b.*?)<\/text>|<title>([^<]+)<\/title>/gs)];
    const shown = parts.map((part, i) => part[1]
      ? part[1].replace(/<\/?tspan\b[^>]*>/g, '')
      : (parts[i - 1]?.[2] ? '· ' : '') + part[2]).join(' ');
    assert.equal(normalize(shown), normalize(esc(expected)), name);
    assert.equal(files[name].match(/<desc\b[^>]*>([^<]*)<\/desc>/)?.[1], esc(plainText(parse(intro))), name);
  }
});

test('the six language sprites fit one row on both layouts and follow the source order', () => {
  const names = ['Python', 'C', 'Go', 'C++', 'Java', 'SQL'];
  for (const order of [names, names.toReversed()]) {
    const md = '- 🧰 **Languages:** ' + order.join(' · ');
    const files = render(sample, md);
    for (const name of ['intro.svg', 'intro-mobile.svg'] as const) {
      const buffer = files[name].split('</defs>')[1]!;
      assert.deepEqual([...buffer.matchAll(/<title>([^<]+)<\/title>/g)].map(m => m[1]), order);
      assert.equal(buffer.match(/<text\b[^>]*><tspan/g)?.length, 1);
      assert.doesNotMatch(buffer, /<tspan[^>]*>[^<]*(?:Python|SQL|C\+\+)/);
      assert.match(buffer, /<path /);
    }
  }
});

test('unsupported or oversized language lists keep all their text', () => {
  for (const list of ['C · Rust · SQL', Array(10).fill('Go').join(' · ')]) {
    const md = '- 🧰 **Languages:** ' + list;
    const mobile = render(sample, md)['intro-mobile.svg'].split('</defs>')[1]!;
    assert.doesNotMatch(mobile, /<title>/);
    const text = [...mobile.matchAll(/<tspan[^>]*>([^<]+)<\/tspan>/g)].map(m => m[1]).join('');
    assert.equal(text.replace(/\s+/g, ' '), plainText(parse(md)));
  }
});

test('dynamic text is escaped', () => {
  assert.equal(esc(`<a href="x">&'`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  const evil: Snapshot = { ...structuredClone(sample), login: 'x<y>&"z' };
  for (const svg of Object.values(render(evil, '### <b>&"\n\n- **a<b** [x&y](https://e.x)'))) assert.equal(XMLValidator.validate(svg), true);
});

test('README alt text is synced from the intro', () => {
  const readme = '<img src="assets/generated/intro.svg" width="100%" alt="old">';
  assert.equal(syncReadmeAlt(readme, '### Hi\n\nI build **things** & "tools"'), '<img src="assets/generated/intro.svg" width="100%" alt="About me: Hi I build things &amp; &quot;tools&quot;">');
});

test('snapshot validation rejects inconsistent data', () => {
  const broken = structuredClone(sample);
  broken.calendar.totalContributions += 1;
  assert.throws(() => assertSnapshot(broken), /totalContributions/);
  const gap = structuredClone(sample);
  gap.calendar.days.splice(10, 1);
  assert.throws(() => assertSnapshot(gap), /consecutive|totalContributions/);
});
