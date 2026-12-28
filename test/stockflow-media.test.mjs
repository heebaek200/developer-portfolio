import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { clips, gifStories, highlights, scenarioSource } from '../src/stockflow-media.ts';

test('StockFlow의 영상 14편과 GIF 15편이 README 원본 및 로컬 재생 자료와 대응한다', () => {
  const files = [...highlights, ...clips];
  const gifs = [...files.filter(({ hasGif }) => hasGif), ...gifStories];
  assert.equal(files.length, 14);
  assert.equal(gifs.length, 15);
  assert.equal(new Set([...files, ...gifStories].map(({ id }) => id)).size, 16);
  assert.match(scenarioSource, /^https:\/\/github\.com\/heebaek200\/stockflow\/blob\/[a-f0-9]{40}\/docs\/assets\/scenarios\/$/);
  for (const item of [...files, ...gifStories]) {
    const base = '../public/evidence/stockflow/demos/' + item.id;
    for (const extension of ['.webp', 'hasGif' in item ? '.mp4' : '.gif']) {
      assert.ok(existsSync(new URL(base + extension, import.meta.url)), base + extension);
    }
    assert.ok(item.title && item.description && item.seconds > 0);
  }
});

test('시연 목차는 각 영상의 범위 안에서 순서대로 이동한다', () => {
  assert.deepEqual(highlights.map(({ chapters }) => chapters.length), [5, 12, 8]);
  for (const { seconds, chapters } of highlights) {
    assert.equal(chapters[0][0], 0);
    for (const [index, [time, label]] of chapters.entries()) {
      assert.ok(label && time < seconds && (!index || time > chapters[index - 1][0]));
    }
  }
});
