import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cases, projects } from '../src/content.ts';
import { yms, ymsCaptures, ymsCases, ymsDesignTrail, ymsProcess, ymsTeamEvidence, ymsResults, ymsOperations, ymsWireframes, ymsWireframeIndex } from '../src/yms.ts';
import { existsSync } from 'node:fs';

test('프로젝트·사례 ID는 고유하고 상세 경로에 사용할 수 있다', () => {
  for (const entries of [[...projects, yms], [...cases, ...ymsCases]]) {
    const ids = entries.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});

test('공개 근거는 HTTPS와 설명을 사용한다', () => {
  for (const entry of [...projects, yms, ...cases, ...ymsCases]) {
    for (const item of entry.evidence) {
      assert.equal(new URL(item.url).protocol, 'https:');
      assert.ok(item.label.trim());
    }
  }
});

test('YMS 시연 화면은 공개 원본과 로컬 사본을 함께 제공한다', () => {
  const captures = Object.values(ymsCaptures).flat();
  assert.equal(captures.length, 8);
  assert.equal(new Set(captures.map(({ key }) => key)).size, 8);
  for (const capture of captures) {
    assert.match(capture.source, /^https:\/\/github\.com\/heebaek200\/yms-project\/blob\/[a-f0-9]{40}\/docs\/images\/scenarios\//);
    assert.ok(existsSync(new URL('../public/evidence/' + capture.key + '.' + capture.extension, import.meta.url)));
    assert.ok(capture.label && capture.caption);
  }
});

test('YMS 와이어프레임 12장의 캡처와 공개 설계 원본이 대응한다', () => {
  assert.equal(ymsWireframes.length, 12);
  assert.equal(new Set(ymsWireframes.map(({ key }) => key)).size, 12);
  for (const { key, source, label, caption } of ymsWireframes) {
    assert.ok(existsSync(new URL('../public/evidence/' + key + '.png', import.meta.url)));
    assert.equal(source, new URL(key.split('/').pop() + '.html', ymsWireframeIndex).href);
    assert.ok(label && caption);
  }
});

test('YMS 설계·과정·사례·검증은 공개 프로젝트 원본으로 연결된다', () => {
  const links = [...yms.evidence, ...ymsTeamEvidence, ...ymsDesignTrail, ...ymsProcess, ...ymsOperations, ...ymsResults.map(({ evidence }) => evidence),
    ...ymsResults.flatMap(({ release }) => release ? [release] : []), ...ymsCases.flatMap(({ evidence }) => evidence)];
  for (const { label, url } of links) {
    assert.ok(label.trim());
    assert.match(url, /^https:\/\/github\.com\/heebaek200\/(yms-project|shared-creature-game|study_room_reservation)(?:\/|$)/);
  }
});
