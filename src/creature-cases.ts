import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';

export const creature = 'https://github.com/heebaek200/shared-creature-game';
export const creatureSource = creature + '/blob/871c5bea7ae36dac5b4626ec5247a7d0bb880b9a/';
export const creatureRef = creatureSource + 'docs/';
const qa = creatureRef + 'test-results/';
const tests = creatureSource + 'src/test/java/com/team/sharedcreature/';

/** 본문에서 짚은 리뷰와 QA 기록을 기술 사례에서도 같은 원문으로 연결한다. */
export const creatureChanges = {
  issue: creature + '/issues/33',
  layout: creature + '/pull/95',
  request: creature + '/pull/95#issuecomment-6848395011',
  approval: creature + '/pull/95#issuecomment-6905448441',
  quest: creature + '/issues/135',
  fix: creature + '/pull/137',
};

/** 모자 예시와 팀이 실제 테스트 PG에서 시연한 상품을 구분한다. */
export const shopDemos: Capture[] = [
  { key: 'creature-payment', label: '상점에서 결제하기', caption: '시연에서는 파란 티셔츠 세트를 골랐습니다. 2천 원입니다.',
    source: creatureSource + 'README.md#L317-L349' },
  { key: 'creature-delivery', label: '구매 내역과 환불 신청', caption: '구매한 상품을 확인하고 환불 신청을 철회하는 화면까지 열어 봤습니다.',
    source: creatureRef + 'images/demos/10-purchase-delivery.gif' },
  { key: 'creature-equip', label: '검정색 모자 첫 착용', caption: '이 모자를 쓰면 환불할 수 없다고 한 번 더 알려 줍니다.',
    source: creatureRef + 'images/demos/11-avatar-equip.gif' },
  { key: 'creature-refund', label: '미사용 상품 환불', caption: '아직 입지 않은 흰색 멜빵 세트에는 환불 요청 버튼이 있습니다.',
    source: creatureRef + 'images/demos/12-refund-flow.gif' },
].map((item) => ({ ...item, motion: true, size: [960, 750], context: '테스트 PG · 팀 시연' }));

export interface CreatureCase {
  project: 'creature';
  id: 'scheduler' | 'photo-retention' | 'websocket' | 'integrity' | 'payment' | 'contract' | 'season-header' | 'qa';
  title: string;
  outlineTitle: string;
  topic: string;
  diagram: Diagram;
  evidence: Evidence[];
}

/** 사례 목록의 제목과 각 글의 실제 설계·코드·테스트 기록을 한 곳에서 관리한다. */
export const creatureCases: CreatureCase[] = [
  {
    project: 'creature', id: 'scheduler', title: '72시간이 지났는데 이 녀석을 부화시켜야 할까요?', outlineTitle: '알의 부화와 시즌 종료',
    topic: '서버 재시작 후 복구 · 부화 스케줄러',
    diagram: { kind: 'table', title: '서버를 다시 켰을 때', headings: ['그동안 지나간 시간', '처리 방법'], rows: [
      ['부화할 시간이 지났습니다. 시즌은 진행 중입니다.', '지금이라도 부화시킵니다.'],
      ['부화할 시간도 지나고 시즌도 끝났습니다.', '마지막으로 저장된 알의 모습을 남깁니다.'],
      ['몇 시즌이나 지났습니다.', '마지막 시즌을 마감하고 지금 참여할 시즌만 시작합니다.'],
    ] },
    evidence: [
      { label: '재시작 정책을 정한 이슈', url: creature + '/issues/24#issuecomment-6653782943' },
      { label: '시즌과 부화 시점', url: creatureRef + 'business-rules.md?plain=1#L469-L498' },
      { label: '스케줄러 QA 기록', url: qa + 'QA-02-rewards-scheduler.md' },
      { label: '기동·부분 실패 복구 테스트', url: creature + '/pull/86#issuecomment-6809447816' },
    ],
  },
  {
    project: 'creature', id: 'photo-retention', title: '사진 300장을 준비해서 앞의 100장은 못 지우게 해 놨습니다', outlineTitle: '사진 300장 정리하기',
    topic: '사진 삭제 재시도 · 트랜잭션 분리',
    diagram: { kind: 'table', title: 'MySQL 통합 테스트에서 확인한 결과', headings: ['시점', '지운 사진', '남은 사진'], rows: [
      ['정리 작업을 다섯 번 실행한 뒤', '200장', '100장'],
      ['저장소를 복구하고 한 번 더 실행한 뒤', '300장', '0장'],
    ] },
    evidence: [
      { label: '정리할 사진을 고르는 코드', url: creatureSource + 'src/main/java/com/team/sharedcreature/quest/application/PhotoSubmissionCleanupWork.java#L249-L265' },
      { label: '사진 300장 통합 테스트', url: tests + 'quest/integration/PhotoRetentionMySqlIntegrationTest.java#L701-L739' },
      { label: '연속 실패와 복구 검증', url: creature + '/pull/86#issuecomment-6810259979' },
      { label: '사진 정리와 회귀 테스트', url: creature + '/pull/86#issuecomment-6811204249' },
    ],
  },
  {
    project: 'creature', id: 'websocket', title: '새로고침했더니 채팅이 사라졌습니다. 정상입니다.', outlineTitle: '말풍선과 크리처의 현재 상태',
    topic: '실시간 상태 동기화 · WebSocket',
    diagram: { kind: 'table', title: '마지막으로 받은 이벤트가 11번이라면', headings: ['다음에 받은 이벤트', '제 화면에서는'], rows: [
      ['12번', '변경 내용을 반영합니다.'],
      ['이미 처리한 이벤트와 같은 ID', '무시합니다.'],
      ['13번', '12번을 놓쳤을 수 있으니 현재 상태를 다시 받아 옵니다.'],
      ['다른 스트림의 이벤트', '기존 순번은 쓸 수 없으니 현재 상태를 다시 받아 옵니다.'],
    ] },
    evidence: [
      { label: 'WebSocket 구현 PR #90', url: creature + '/pull/90' },
      { label: '이벤트 순번과 중복 검사', url: creatureSource + 'frontend/src/realtime/snapshot-sync.js#L135-L173' },
      { label: '탭과 연결 장애 테스트 QA-04', url: qa + 'QA-04-websocket.md?plain=1#L49-L99' },
    ],
  },
  {
    project: 'creature', id: 'integrity', title: '두 사람이 한 그룹에, 한 사람이 두 그룹에', outlineTitle: '그룹 가입 버튼을 동시에 누르면',
    topic: '그룹 가입 동시성 제어 · 조건부 갱신',
    diagram: { kind: 'table', title: '두 가지 가입 테스트', headings: ['조건', '첫 번째', '두 번째'], rows: [
      ['신청자', '두 명', '한 명'],
      ['가입할 그룹', '한 곳', '두 곳'],
      ['지킬 규칙', '한 그룹에 최대 20명', '한 사람에게 한 그룹'],
      ['가입 성공', '한 건', '한 건'],
    ] },
    evidence: [
      { label: '그룹 가입 PR #45', url: creature + '/pull/45' },
      { label: '가입 요청 처리 순서', url: creatureSource + 'src/main/java/com/team/sharedcreature/group/application/GroupMembershipService.java#L236-L266' },
      { label: '가입 제한 QA-01', url: qa + 'QA-01-auth-group.md?plain=1#L98-L105' },
    ],
  },
  {
    project: 'creature', id: 'payment', title: '천 원짜리 모자를 하나 사는 데 상당히 많은 일이 일어났습니다', outlineTitle: '천 원짜리 모자의 결제와 환불',
    topic: '결제와 환불 · 테스트 PG · Webhook',
    diagram: { kind: 'table', title: '환불을 신청한 제 모자는 어떻게 될까요?', headings: ['결제 대행사에서 확인한 결과', '제가 산 모자'], rows: [
      ['취소 완료', '모자를 회수합니다.'],
      ['취소 실패 확정', '모자는 그대로 가지고 있습니다.'],
      ['아직 알 수 없음', '회수를 보류하고 결제 상태를 다시 조회합니다.'],
    ] },
    evidence: [
      { label: '결제 검증·Webhook PR #71', url: creature + '/pull/71' },
      { label: '상점 연동 PR #110', url: creature + '/pull/110' },
      { label: '팀원 환불 서비스 PR #98', url: creature + '/pull/98' },
      { label: '테스트 PG QA-03', url: qa + 'QA-03-payment-refund.md' },
    ],
  },
  {
    project: 'creature', id: 'contract', title: '제가 같은 날 블로그에 올린 두 편의 글입니다', outlineTitle: '설계서와 이슈에 두 번 적은 API',
    topic: 'API 명세 중복 관리 · GitHub 이슈',
    diagram: { kind: 'table', title: '초대 링크를 받으면 제 자리가 하나 확보될까요?', headings: ['궁금한 내용', '찾아볼 문서'], rows: [
      ['초대 링크로 무엇을 할 수 있나요?', '요구사항 정의서'],
      ['제가 수락하기 전에 정원이 차 버리면요?', '업무 규칙'],
      ['수락할 때 뭘 보내고, 정원이 찼을 때 어떤 응답이 오나요?', 'REST API 설계서'],
    ] },
    evidence: [
      { label: '설계 문서 세 개를 고친 PR #46', url: creature + '/pull/46/files' },
      { label: '초대 링크 요구사항', url: creatureRef + 'requirements.md' },
      { label: '그룹 가입 규칙', url: creatureRef + 'business-rules.md?plain=1#L427-L437' },
      { label: 'API 설계서', url: creatureRef + 'api-design.md' },
    ],
  },
  {
    project: 'creature', id: 'season-header', title: '코드 리뷰를 하다가 이 한 줄에서 잠시 멈췄습니다', outlineTitle: '시즌 타이머 코드 리뷰',
    topic: '시즌 타이머 갱신 · JavaScript 코드 리뷰',
    diagram: { kind: 'table', title: '수정된 코드를 다시 읽으면서 확인한 것들', headings: ['제가 궁금했던 점', '팀원이 수정한 코드'], rows: [
      ['먼저 돌고 있던 타이머는요?', '새 타이머를 시작하기 전에 기존 타이머를 멈춥니다.'],
      ['페이지를 여러 번 이동하면요?', '진행 중인 요청은 함께 쓰고 1분 안에 다시 요청하지 않습니다.'],
      ['이전 요청의 응답이 늦게 오면요?', '이미 중단한 추적기에서 보낸 요청의 결과는 무시합니다.'],
    ] },
    evidence: [
      { label: '수정 전 코드', url: creature + '/blob/602eccaa4c4c842bc787e3631fa3c16c62d4b3b7/frontend/src/components/app-shell.js' },
      { label: '최초 리뷰 · 수정 요청', url: creatureChanges.request },
      { label: '팀원이 분리한 시즌 추적기', url: creatureSource + 'frontend/src/features/season/season-tracker.js' },
      { label: '수정 코드 재리뷰 · 승인', url: creatureChanges.approval },
    ],
  },
  {
    project: 'creature', id: 'qa', title: 'WebSocket을 테스트하려고 했는데 독서가 안 됐습니다', outlineTitle: '알과 10분 독서 퀘스트',
    topic: '퀘스트 보상 조건 · 상태별 테스트',
    diagram: { kind: 'table', title: '나머지 완료 조건을 모두 충족했다면', headings: ['공통 시즌', '그룹 상태', '퀘스트 기간', '보상'], rows: [
      ['진행 중', '부화 준비 중', '유효', '가능'],
      ['진행 중', '부화 완료', '유효', '가능'],
      ['진행 중', '그룹 시즌 종료', '유효', '불가'],
      ['진행 중', '부화 준비 중', '종료', '불가'],
      ['종료', '부화 완료', '유효', '불가'],
    ] },
    evidence: [
      { label: '10분 독서 최초 QA 기록', url: qa + 'QA-04-websocket.md?plain=1#L18-L46' },
      { label: 'QA 후속 이슈 #135', url: creatureChanges.quest },
      { label: '병합된 수정 PR #137', url: creatureChanges.fix },
      { label: '부화 전후 보상 테스트', url: tests + 'quest/api/QuestCompletionServiceTest.java#L218-L273' },
    ],
  },
];
