import assert from 'node:assert/strict';
import { test } from 'node:test';
import { projects } from '../src/content.ts';
import { studyCases } from '../src/study-cases.ts';
import { creatureCases, shopDemos } from '../src/creature-cases.ts';
import { experiences } from '../src/experiences.ts';
import { yms, ymsCaptures, ymsCases, ymsDesignTrail, ymsProcess, ymsCollaborationEvidence, ymsTeamEvidence, ymsContractEvidence, ymsResults, ymsOperations, ymsWireframes, ymsWireframeIndex } from '../src/yms.ts';
import { stockflowCases, stockflowDesign, stockflowDossier, stockflowPresentation, stockflowProcess } from '../src/stockflow.ts';
import { existsSync, readFileSync } from 'node:fs';

test('프로젝트·사례 ID는 고유하고 상세 경로에 사용할 수 있다', () => {
  for (const entries of [[...projects, yms], [...studyCases, ...creatureCases, ...stockflowCases, ...ymsCases, ...experiences.flatMap(({ items }) => items)]]) {
    const ids = entries.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});

test('공개 근거는 HTTPS와 설명을 사용한다', () => {
  for (const entry of [...projects, yms, ...studyCases, ...creatureCases, ...stockflowCases, ...ymsCases]) {
    for (const item of entry.evidence) {
      assert.equal(new URL(item.url).protocol, 'https:');
      assert.ok(item.label.trim());
    }
  }
});

test('공동 육성의 상점 시연 네 편에 재생 파일과 정지 화면, 원본이 있다', () => {
  assert.deepEqual(shopDemos.map(({ key }) => key), ['creature-payment', 'creature-delivery', 'creature-equip', 'creature-refund']);
  for (const item of shopDemos) {
    assert.ok(item.motion && item.caption && item.context.includes('테스트 PG'));
    assert.ok(item.source.startsWith('https://github.com/heebaek200/shared-creature-game/blob/'));
    for (const extension of ['.webp', '.mp4']) {
      assert.ok(existsSync(new URL('../public/evidence/' + item.key + extension, import.meta.url)));
    }
  }
});

test('발표에서 가져온 일정표와 설계 결정, 쿠키 기록, 두 리뷰, 배포 기록과 메일은 실제 원본에 연결된다', () => {
  const { plan, choices, order, shift, receiptReview, orderReview, rollout, mail } = stockflowPresentation;
  assert.equal(choices.length, 3);
  assert.deepEqual(shift.map(({ key }) => key), ['stockflow/cookie-receipt', 'stockflow/cookie-sale', 'stockflow/cookie-stocktake']);
  for (const item of [plan, ...choices, order, ...shift, receiptReview, orderReview, rollout, mail]) {
    const file = readFileSync(new URL('../public/evidence/' + item.key + '.png', import.meta.url));
    assert.deepEqual(item.size, [file.readUInt32BE(16), file.readUInt32BE(20)]);
    assert.ok(item.source.startsWith(stockflowPresentation.deck) || item.source.startsWith(stockflowPresentation.repo + '/blob/'));
  }
});

test('StockFlow 기술 사례는 기존 주소를 유지하고 실입고 리뷰에서 발주 추세 리뷰로 이어진다', () => {
  assert.deepEqual(stockflowCases.map(({ id }) => id), [
    'stocktake', 'entitlement', 'pagination', 'receipt-retry', 'order-history',
    'connection-pool', 'rollout', 'redis-timeout', 'ai-timeout',
  ]);
  for (const item of stockflowCases) {
    assert.equal(item.project, 'stockflow');
    assert.ok(item.title.trim() && item.outlineTitle.trim() && item.evidence.length);
  }
});

test('StockFlow 설계·협업·기능 화면은 공개 원본과 같은 비율로 표시한다', () => {
  const { index, documents } = stockflowDesign;
  const { captures, records, featuredCase } = stockflowDossier;
  const images = [index, ...documents, ...records, ...captures];
  assert.equal(new Set(images.map(({ key }) => key)).size, 12);
  for (const item of images) {
    const data = readFileSync(new URL('../public/evidence/' + item.key + '.png', import.meta.url));
    assert.deepEqual(item.size, [data.readUInt32BE(16), data.readUInt32BE(20)]);
    assert.match(item.source, /^https:\/\/github\.com\/heebaek200\/stockflow\/blob\/[a-f0-9]{40}\/docs\//);
    assert.ok(item.label && item.caption);
  }
  assert.ok(stockflowCases.some(({ id }) => id === featuredCase));
  const links = [...stockflowDesign.links, ...stockflowProcess.evidence, ...stockflowProcess.implementation, ...stockflowDossier.qaLinks];
  for (const { url } of links) assert.match(url, /^https:\/\/(github\.com\/(users\/)?heebaek200\/|heebaek200\.github\.io\/stockflow\/)/);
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
  const links = [...yms.evidence, ...ymsCollaborationEvidence, ...ymsTeamEvidence, ...ymsContractEvidence, ...ymsDesignTrail, ...ymsProcess, ...ymsOperations, ...ymsResults.map(({ evidence }) => evidence),
    ...ymsResults.flatMap(({ release }) => release ? [release] : []), ...ymsCases.flatMap(({ evidence }) => evidence)];
  for (const { label, url } of links) {
    assert.ok(label.trim());
    assert.match(url, /^https:\/\/github\.com\/heebaek200\/(yms-project|shared-creature-game|study_room_reservation)(?:\/|$)/);
  }
});
