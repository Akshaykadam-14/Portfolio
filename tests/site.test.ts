// Run with `npm test`. Checks the built site for broken links and files, and the data for typos.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { routes } from '../src/scripts/network.ts';
import { makeRope, tick } from '../src/scripts/rope.ts';

const dist = join(import.meta.dirname, '../dist');
const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const html = (f: string) => readFileSync(join(dist, f), 'utf8');

test('every internal link, image and file exists', () => {
  assert.equal(pages.length, 10);
  for (const page of pages) {
    for (const [, url] of html(page).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const file = join(dist, decodeURI(url), url.endsWith('/') ? 'index.html' : '');
      assert.ok(existsSync(file), `${page} points to missing ${url}`);
    }
  }
});

test('every technology on a project is a listed skill', () => {
  const home = html('index.html');
  const skills = new Set([...home.matchAll(/data-skill="([^"]+)"/g)].map((m) => m[1]));
  for (const [, tech] of home.matchAll(/data-tech="([^"]+)"/g)) {
    for (const t of tech.split('|')) assert.ok(skills.has(t), `${t} is not in skills`);
  }
});

test('Linux, Git and JWT are on every project', () => {
  const lists = [...html('index.html').matchAll(/data-tech="([^"]+)"/g)].map((m) => m[1].split('|'));
  assert.equal(lists.length, 7);
  for (const list of lists) for (const t of ['Linux', 'Git', 'JWT']) assert.ok(list.includes(t));
});

test('a cable keeps its length and comes to rest', () => {
  const dots = makeRope(0, 0, 100, 0, 10);
  let moved = 1;
  for (let i = 0; i < 4000; i++) moved = tick(dots, 14);
  assert.ok(moved < 0.05);
  for (let i = 1; i < dots.length; i++) {
    const length = Math.hypot(dots[i].x - dots[i - 1].x, dots[i].y - dots[i - 1].y);
    assert.ok(Math.abs(length - 14) < 0.7, `link ${i} is ${length}`);
  }
});

test('the sample network reroutes until nothing is left', () => {
  assert.equal(routes(new Set()).size, 9);
  assert.equal(routes(new Set([0])).size, 9, 'one firewall link down: everything still reachable');
  assert.ok(!routes(new Set([11])).has('vm'), 'the VM host has a single link');
  assert.deepEqual([...routes(new Set([0, 1])).keys()], ['net']);
});
