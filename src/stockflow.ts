import type { Capture, Dossier } from './casebook';
import type { Evidence } from './content';
import type { DesignEvidence } from './design-evidence';
import type { ProjectProcess } from './practice';

const repo = 'https://github.com/heebaek200/stockflow';
const source = repo + '/blob/7942e66b1def4b7395fa15058bacceac40ad4081/';
const docs = source + 'docs/';
const collaboration = docs + 'assets/collaboration/';
const scenarios = docs + 'assets/scenarios/';
const board = 'https://github.com/users/heebaek200/projects/13/views/';
const deployment = docs + 'deployment/issue-86-alb-rolling-deployment.md?plain=1#L684-L732';
const inventory = docs + 'qa/inventory.md?plain=1#L43-L44';

/** 화면에 표시하는 사본과 설계·시연 원본을 같은 이름으로 연결한다. */
function capture(name: string, size: [number, number], label: string, caption: string, url: string): Capture {
  return { key: 'stockflow/' + name, extension: 'png', size, label, caption, source: url };
}

export const stockflowDesign: DesignEvidence = {
  intro: '점주가 재고를 세는 사이 점원이 물건을 팔면 어느 수량을 저장해야 할까요? 첫 사흘 동안 다섯 명이 한 화면을 보며 매장의 하루를 따라갔습니다. 초기 설계에 테이블 27개, 와이어프레임 21개, API 83개를 정리했습니다. 같은 업무 번호로 데이터베이스, 화면, API에서 지켜야 할 조건을 찾을 수 있게 했습니다.',
  index: capture('design-index', [980, 568], 'StockFlow 설계 문서 목록',
    '업무 규칙에서 출발해 테이블과 제약, 화면 상태, 요청과 오류 응답까지 연결했습니다.', docs + 'index.md'),
  documents: [
    capture('sdd-masked', [1545, 5900], '초기 설계에서 재고 실사를 다룬 세 곳',
      '설계 PR #18을 바탕으로 재구성한 자료입니다. 확대하면 실사 테이블(29행), 화면(55행), 저장 API(94행)가 초록색으로 표시됩니다.', collaboration + 'sdd-masked.png'),
    capture('wireframe', [1210, 714], '실사 도중 우유 한 팩이 팔린 상황',
      '실사 화면 설계안입니다. 처음 본 8팩과 달라진 재고 7팩, 그 사이의 판매 내역을 보여 주고 점주가 입력한 수량은 유지합니다.', docs + 'design/wireframes/stocktakes.html'),
  ],
  trace: {
    title: '재고 실사 INV-004 한 건을 두 사람이 나눠 구현한 기준', kind: 'lanes',
    columns: [
      { label: '점주의 행동', steps: ['실측 수량 입력', '다른 직원이 판매한 뒤 저장', '변동 내역을 보고 재확인'] },
      { label: '화면 담당', steps: ['처음 읽은 재고 버전 보관', '입력값 유지, 최신 재고와 변동 표시', '새 버전과 실측 수량 전송'] },
      { label: '서버 담당', steps: ['현재고와 버전 제공', '버전이 다르면 409 응답, 조정 보류', '최신 장부와의 차이만 기록'] },
    ],
  },
  links: [
    { label: '공동 설계 PR #18', url: repo + '/pull/18' },
    { label: '설계 우선순위와 분담', url: repo + '/pull/18#issuecomment-7360759355' },
    { label: '설계 결정 기록', url: docs + 'decision-log.md' },
    { label: '데이터베이스 설계와 ERD', url: docs + 'database-design.md' },
    { label: '실사 화면 설계안', url: 'https://heebaek200.github.io/stockflow/design/wireframes/stocktakes.html' },
    { label: 'REST API 계약서', url: docs + 'api-design.md' },
    { label: '서버 작업 #46', url: repo + '/issues/46' },
    { label: '화면 작업 #47', url: repo + '/issues/47' },
  ],
};

export const stockflowProcess: ProjectProcess = {
  lead: '점원 로그인이 동작한 날에도 저는 점원 계정 이슈를 열어 뒀습니다. 이용권이 만료된 점주가 계정을 만들 수 있는지는 다른 팀원의 구현을 연결해야 알 수 있었습니다.',
  steps: [
    ['작업 순서와 실행 방법을 함께 맞췄습니다', '첫날 이슈 확인부터 PR 병합까지 예시를 보며 어디에 명세를 쓰고 어떤 테스트 결과를 남길지 정했습니다. 공통 기반을 만든 뒤에는 위키의 H2 예시를 Docker로 MySQL·Redis·Mailpit을 실행하는 절차로 바꿨습니다.'],
    ['각자 개발을 시작할 수 있는 환경부터 갖췄습니다', '네 명이 인증·결제·추천·3D 화면을 시험하는 동안 저는 공통 인증, JPA 데이터 접근 계층과 React 입력 폼을 구현했습니다. 이메일 수신부터 가입과 로그인, 로그아웃까지 실행한 결과를 공유했습니다.'],
    ['한 업무에 필요한 작업을 같은 열에 모았습니다', '초기 계획에서 8개 영역의 개발 작업 43건과 수동 테스트 9건을 연결했습니다. 보드에서는 서버와 화면이 모두 준비된 업무를 찾고, 일정표에서는 선행 작업이 늦어질 때 누가 기다리는지 확인했습니다.'],
    ['12월 7일, 인증 코드를 먼저 합쳤습니다', '인증 담당자가 테스트에서 이용권 판정을 대신할 코드를 제안했습니다. 점원 생성과 배정 매장 로그인을 먼저 확인하고 실제 이용권으로 시험할 조건을 이슈와 일일 리포트에 남겼습니다.'],
    ['12월 8일, 실제 이용권으로 거절 조건까지 확인했습니다', '이용권 코드가 합쳐지자 인증 담당자가 테스트 대역을 제거했습니다. 유효한 이용권만 점원을 등록할 수 있고 등록이 거절되면 계정과 매장 배정 이력이 남지 않는 것까지 확인해 작업을 마쳤습니다.'],
    ['공통 작업에 필요한 발주 화면을 인계받았습니다', '접근 제어와 목록 조회를 포함한 공통 작업 네 건이 발주 화면을 기다리고 있었습니다. 제가 월별 추세와 추천 이력을 구현했고, 동료의 리뷰를 받아 삭제된 품목도 과거 발주에서 찾을 수 있게 고쳤습니다.'],
    ['담당자가 바뀌어도 같은 조건으로 시험했습니다', '영역별로 선행 작업과 기대 결과를 적고 팀원마다 신규 매장과 60일치 이력이 있는 본점을 한 쌍씩 준비했습니다. 제가 맡은 품목·재고 영역에서는 수동 테스트 19건과 화면 자동 테스트 17건이 통과했습니다.'],
  ],
  learning: '그날 합친 코드와 아직 연결할 기능을 구분해 일지에 남겼습니다. 팀원이 다음 날 바로 이어서 쓸 수 있게 평일마다 GitHub Discussions에 일지를 열고, 예약 실행이 늦어지면 중복 게시 여부를 확인한 뒤 다시 실행하도록 자동화했습니다.',
  evidence: [
    { label: '협업 위키의 작업 순서', url: repo + '/wiki/작업-순서' },
    { label: '업무 분담 #72', url: repo + '/issues/72' },
    { label: '도메인별 보드', url: board + '5' },
    { label: '일정표', url: board + '4' },
    { label: '12월 7일 리포트', url: repo + '/discussions/112#discussioncomment-20199559' },
    { label: '12월 8일 리포트', url: repo + '/discussions/126#discussioncomment-20227529' },
    { label: '일지 자동 게시', url: repo + '/pull/5' },
    { label: '지연과 중복 처리', url: repo + '/pull/94' },
    { label: '영역별 테스트 기준', url: repo + '/pull/73' },
    { label: '테스트용 매장 구성', url: repo + '/pull/192' },
    { label: '품목·재고 테스트 결과', url: repo + '/pull/237' },
  ],
  implementation: [
    { label: '공통 기반 PR #20', url: repo + '/pull/20' },
    { label: '가입부터 로그아웃까지 실행 기록', url: repo + '/issues/19#issuecomment-7361681675' },
    { label: '발주 추세와 추천 이력 PR #211', url: repo + '/pull/211' },
    { label: '공통 검색과 페이지 이동 PR #221', url: repo + '/pull/221' },
    { label: 'AWS 배포와 복구 코드', url: source + 'deploy/demo/rollout.py' },
  ],
};

const storeOrder = capture('recommendation-store', [888, 596], '본점 · 28일간 관측한 매장 기록',
  '실입고 기록이 18건 쌓인 매장입니다. 소비량과 안전재고에서 입고일 가용재고를 뺀 7,300.4829g을 100g 단위로 올려 7,400g을 권했습니다.', scenarios + 'recommendation-store.png');

export const stockflowDossier: Dossier = {
  strap: '매장별 재고와 소비량을 바탕으로 발주량을 추천하는 서비스입니다. 저는 팀장으로서 공동 설계와 업무 분담을 이끌었습니다. 공통 인증 기능을 구현하고 품목별 발주 추세와 추천 이력 화면을 만들었습니다.',
  cover: storeOrder,
  background: [
    '신규점과 본점이 같은 원두를 일주일 치 주문해도 참고할 기록은 다릅니다. 팀은 신규점에 상권 참고량을, 기록이 쌓인 본점에는 실제 소비량을 바탕으로 권장량을 제시하고 그 근거를 함께 보여 줬습니다.',
    '발주한 수량과 실제로 받은 수량도 다를 수 있습니다. 쿠키 24개 중 12개만 도착했다면, 먼저 도착한 12개만 재고에 더하고 나머지는 미입고로 남깁니다.',
  ],
  flow: ['매장별 발주량 결정', '도착한 수량만 입고', '판매와 폐기 기록', '마감 실사와 차이 조정'],
  features: [
    ['발주 추천', '매장 기록과 상권 자료 중 어떤 근거로 발주량을 계산했는지 점주가 확인합니다.'],
    ['재고 원장', '점원은 실제 입고와 판매, 폐기를 기록하고 마감 때 장부와 실측 수량을 맞춥니다.'],
    ['발주 추세와 추천 이력', '품목을 삭제한 뒤에도 월별 발주량과 과거 추천 근거를 다시 찾을 수 있습니다.'],
  ],
  architecture: {
    title: 'AWS 시연 환경에서 점주의 재고 요청이 처리되는 경로', kind: 'timeline',
    columns: [
      { label: 'React · Nginx', steps: ['EC2 A에서 화면 제공', 'API 요청은 내부 ALB로 전달'] },
      { label: 'Spring Boot', steps: ['ALB가 정상인 서버 A 또는 B로 전달', '사용자와 매장 권한 확인'] },
      { label: '공유 데이터', steps: ['Redis에서 로그인 상태 공유', 'RDS MySQL에 재고 변동 기록'] },
    ],
  },
  roles: [
    ['팀장', '공동 설계를 진행하고 서버·화면별 완료 조건을 정했습니다. 선행 작업이 늦어질 때 업무를 조정하고, 동료의 코드에서 발견한 오류를 재현해 수정 후 같은 조건으로 다시 시험했습니다.'],
    ['직접 개발', 'Spring Security 인증과 JPA 공통 기반, React 입력 폼·목록 조회·발주 추세 화면을 만들고, AWS에서 서버 교체와 복구를 자동화했습니다.'],
    ['팀 협업', '팀원들이 점원 인증, 이용권, 재고 실사와 실입고, 추천량 계산과 AI 설명을 구현했습니다. 저는 화면과 DB를 대조하고, 응답 유실과 지연처럼 정상 동작만으로 찾기 힘든 상황을 나눠 시험했습니다.'],
  ],
  records: [
    capture('project-domains', [1919, 893], '업무별로 나눈 GitHub Projects 보드',
      '재고 열에 서버·화면·수동 테스트를 모아 담당자가 달라도 한 업무의 진행 상황을 함께 볼 수 있습니다.', collaboration + 'project-domains.png'),
    capture('project-roadmap', [1149, 887], '선행 작업과 담당자를 확인한 일정표',
      '발주 추세와 추천 이력 화면을 맡은 #57과 공통 UI 작업 #140이 나란히 있습니다.', collaboration + 'project-roadmap.png'),
    capture('daily-reports', [1266, 941], 'GitHub Discussions의 일일 리포트',
      '12월 7일과 8일 기록을 따라가면 인증 코드를 합친 뒤 실제 이용권으로 시험한 결과까지 이어집니다.', collaboration + 'daily-reports.png'),
  ],
  captures: [
    capture('recommendation-area', [888, 689], '신규점 · 관측 기록이 없는 매장',
      '가상 상권 자료로 계산한 원두 41,603.4g을 주문 단위에 맞춰 41,700g으로 올렸습니다.', scenarios + 'recommendation-area.png'),
    storeOrder,
    capture('cookie-receipt', [828, 1284], '실입고 · 8개에서 20개로',
      '쿠키 24개 중 도착한 12개를 더했습니다. 나머지 12개는 미입고입니다.', scenarios + 'cookie-receipt.png'),
    capture('cookie-sale', [828, 1284], '판매 · 20개에서 17개로',
      '쿠키 3개를 판매하고 장부에서 차감했습니다.', scenarios + 'cookie-sale.png'),
    capture('cookie-loss', [828, 1284], '폐기 · 17개에서 16개로',
      '버린 1개는 판매와 구분해 폐기로 출고했습니다.', scenarios + 'cookie-loss.png'),
    capture('cookie-stocktake', [828, 1284], '마감 실사 · 16개에서 15개로',
      '깨진 1개를 버리고 세어 보니 1개가 더 모자랍니다.', scenarios + 'cookie-stocktake.png'),
  ],
  qa: [
    ['실사 충돌', '출고 직후 첫 저장은 409로 중단하고 재확인 후 1g만 조정했습니다.', '브라우저 · MySQL'],
    ['입고 재시도', '3개 입고 후 응답을 끊고 다시 확인해도 입고와 재고 변동은 각각 한 건이었습니다.', '브라우저 · 프록시'],
    ['동시 조회', 'DB 연결 5개로 서로 다른 품목 20개를 동시에 조회했을 때 실패가 18건에서 0건으로 줄었습니다.', '격리 환경 · MockMvc'],
    ['서버 교체', '정상 교체 시험 683건, 실패 복구 시험 844건의 HTTPS 요청이 모두 성공했습니다.', 'AWS 시연 환경'],
  ],
  qaLinks: [
    { label: '팀 전체 트러블슈팅', url: docs + 'troubleshooting/README.md' },
    { label: '실사 중 출고 기록', url: inventory },
    { label: '입고 응답 유실 시험', url: docs + 'qa/stockflow-242-qa.md' },
    { label: '동시 조회 전후 비교', url: repo + '/pull/214#pullrequestreview-6405321353' },
    { label: '서버 교체 구간별 측정', url: deployment },
  ],
  reflection: '점원 등록이 거절된 뒤 계정이 남아 있거나 첫 실사 저장 때 재고가 바뀌면 오류 메시지가 정확해도 업무가 틀어집니다. 그래서 이슈에 기대하는 응답과 함께 실패한 뒤에도 그대로여야 할 데이터를 적었습니다.',
  featuredCase: 'connection-pool',
};

/** 발표 당시의 공개 자료와 각 장면을 직접 연결한다. */
const deck = 'https://heebaek200.github.io/stockflow/presentation/heebaek200/';
const presentationDocs = repo + '/blob/7d511fe6499a0d0129be63aca659639e3f088777/docs/';

export const stockflowChapters = [
  { id: 'design', label: '첫 사흘의 설계' },
  { id: 'process', label: '업무 분담과 코드 리뷰' },
  { id: 'decisions', label: '서버 두 대의 교대 근무' },
  { id: 'verification', label: '마지막 일주일' },
  { id: 'cases', label: '기술 사례 9편' },
  { id: 'screens', label: '발표 자료와 시연 영상' },
];

export const stockflowPresentation = {
  deck, repo, docs: presentationDocs,
  receiptReview: capture('doc-review-a', [1348, 649], '실입고 PR #161 · 제가 남긴 리뷰', '발표 19쪽에서 요청 번호를 도입한 과정을 정리했습니다.', deck + '#review'),
  orderReview: capture('doc-review-b', [1406, 401], '발주 추세 PR #211 · 제가 받은 리뷰', '발표 20쪽입니다. 작성자와 리뷰어가 바뀌었습니다.', deck + '#order-review'),
  plan: capture('plan', [2099, 1046], 'StockFlow 4주 일정표', '마지막 한 주는 다섯 명이 함께 테스트하고 수정하는 시간입니다.', deck + '#goal'),
  choices: [
    capture('three-1', [1248, 84], '첫날', '“사용해 보자.”', deck + '#three-1'),
    capture('three-2', [1248, 121], '이튿날', '“안 하는 게 좋겠어.”', deck + '#three-2'),
    capture('three-3', [1248, 121], '사흘째', '“역시 넣는 게 좋을 것 같아.”', deck + '#three-3'),
  ],
  order: capture('cookie-order', [768, 447], '발주 · 재고 8개', '점주가 주문한 버터 쿠키 24개', deck + '#receipt'),
  shift: stockflowDossier.captures.filter(({ key }) => ['stockflow/cookie-receipt', 'stockflow/cookie-sale', 'stockflow/cookie-stocktake'].includes(key)),
  recommendations: stockflowDossier.captures.filter(({ key }) => key.startsWith('stockflow/recommendation-')),
  rollout: capture('roll', [1522, 371], 'AWS 시연 환경의 배포 기록', 'B가 복귀하고 4초 뒤에 A의 등록 해제를 요청했습니다.',
    presentationDocs + 'deployment/issue-86-alb-rolling-deployment.md#alb-rollout-test'),
  mail: capture('mail', [702, 614], '발표용 개선 메일 시안', '종이컵 2개가 남았고 부족 기준은 3개입니다.', deck + '#qa'),
};

/** 기술별 경험에서 코드와 검증 기록을 함께 보여 준다. */
export const stockflowSkillEvidence = {
  auth: [
    { label: '공통 인증과 세션 관리', url: repo + '/pull/20' },
    { label: '두 서버의 권한 회수 시험', url: repo + '/pull/168' },
  ],
  orders: [
    { label: '발주 화면과 조회 조건 수정', url: repo + '/pull/211#issuecomment-7827760165' },
    { label: '팀원의 재시험 결과', url: repo + '/pull/211#issuecomment-7827851787' },
  ],
  deploy: [
    { label: '서버 교체 코드', url: source + 'deploy/demo/rollout.py' },
    { label: '로그인 유지와 복구 시험', url: deployment },
  ],
} satisfies Record<string, Evidence[]>;

export interface StockFlowCase {
  project: 'stockflow';
  id: 'stocktake' | 'entitlement' | 'pagination' | 'order-history' | 'receipt-retry' | 'connection-pool' | 'rollout' | 'redis-timeout' | 'ai-timeout';
  title: string;
  outlineTitle: string;
  topic: string;
  evidence: Evidence[];
}

/** 본편과 기술 사례에서 같은 주소로 연결하고, 맞리뷰 두 편은 발표 순서로 나열한다. */
export const stockflowCases: StockFlowCase[] = [
  {
    project: 'stockflow', id: 'stocktake', title: '제가 점주도 하고 점원도 해 봤습니다', outlineTitle: '실사 도중의 출고',
    topic: '재고 실사 충돌 · 잠금과 버전 검사',
    evidence: [
      { label: '실사 서버 PR #142', url: repo + '/pull/142' },
      { label: '실사 화면 PR #185', url: repo + '/pull/185' },
      { label: '잠금과 버전 검사', url: source + 'src/main/java/com/stockflow/stockflow/inventory/service/StockChangeService.java#L97-L110' },
      { label: '화면과 DB 대조 결과', url: inventory },
    ],
  },
  {
    project: 'stockflow', id: 'entitlement', title: '점원이 로그인했습니다. 이슈는 닫지 않았습니다', outlineTitle: '인증 병합과 이용권 연동',
    topic: '이용권 연동 · 테스트 대역',
    evidence: [
      { label: '점원 계정 이슈 #27', url: repo + '/issues/27' },
      { label: '인증 병합 PR #110', url: repo + '/pull/110' },
      { label: '이용권 PR #116', url: repo + '/pull/116' },
      { label: '테스트 대역 제거 PR #122', url: repo + '/pull/122' },
      { label: '실제 이용권 통합 테스트', url: source + 'src/test/java/com/stockflow/stockflow/account/StaffAccountIntegrationTest.java#L57-L100' },
    ],
  },
  {
    project: 'stockflow', id: 'pagination', title: '이번에는 한 문서 안에 같은 내용을 열한 번 써 놨습니다', outlineTitle: '목록 API의 공통 규칙',
    topic: '목록 페이지 처리 · JPA · React',
    evidence: [
      { label: '오류를 발견한 재리뷰', url: repo + '/pull/102#issuecomment-7473567563' },
      { label: '공통 명세 PR #108', url: repo + '/pull/108' },
      { label: '목록별 이관 이슈 #107', url: repo + '/issues/107' },
      { label: '서버 검증 PR #206', url: repo + '/pull/206' },
      { label: '화면 공통화 PR #221', url: repo + '/pull/221' },
    ],
  },
  {
    project: 'stockflow', id: 'receipt-retry', title: '원두 2g을 두 번 받았습니다', outlineTitle: '실입고 응답 유실',
    topic: '중복 입고 방지 · 요청 번호',
    evidence: [
      { label: '실입고 저장 리뷰', url: repo + '/pull/161#issuecomment-7615329735' },
      { label: '입력값 보존 재리뷰', url: repo + '/pull/161#pullrequestreview-6324573466' },
      { label: '응답 유실 시험 #242', url: repo + '/issues/242' },
      { label: '프록시 재현 결과', url: docs + 'qa/stockflow-242-qa.md' },
    ],
  },
  {
    project: 'stockflow', id: 'order-history', title: '이번에는 그 팀원이 제 버그를 찾아냈습니다', outlineTitle: '삭제한 품목의 발주 추세',
    topic: '삭제 품목 조회 · 검색 API',
    evidence: [
      { label: '화면 인계와 선행 작업', url: repo + '/issues/57#issuecomment-7826236129' },
      { label: '동료의 질문', url: repo + '/pull/211#issuecomment-7827367702' },
      { label: '계약과 화면 수정', url: repo + '/pull/211#issuecomment-7827760165' },
      { label: '수정 후 재리뷰', url: repo + '/pull/211#issuecomment-7827851787' },
    ],
  },
  {
    project: 'stockflow', id: 'connection-pool', title: '하나씩 조회하면 스무 개, 한꺼번에 조회하면 두 개', outlineTitle: '동시 조회와 DB 연결',
    topic: 'DB 커넥션 풀 고갈 · HikariCP',
    evidence: [
      { label: '최초 재현과 호출 순서 분석', url: repo + '/pull/214#issuecomment-7828699968' },
      { label: '동일 조건의 두 버전 재시험', url: repo + '/pull/214#pullrequestreview-6405321353' },
    ],
  },
  {
    project: 'stockflow', id: 'rollout', title: '배포에 실패했습니다. 대시보드는 잘 열립니다', outlineTitle: '서버 순차 교체와 실패 복구',
    topic: '순차 배포와 복구 · AWS · Docker',
    evidence: [
      { label: '두 서버의 세션과 권한 확인', url: repo + '/pull/168' },
      { label: '배포 제어 코드', url: source + 'deploy/demo/rollout.py' },
      { label: 'HTTPS 측정 코드', url: source + 'deploy/demo/monitor_rollout.py' },
      { label: '구간별 요청 수와 복구 시각', url: deployment },
    ],
  },
  {
    project: 'stockflow', id: 'redis-timeout', title: '응답이 너무 늦어서 기다리는 시간을 두 배로 늘렸습니다', outlineTitle: 'Redis 장애와 인증 대기 시간',
    topic: '세션 조회 지연 · Redis 타임아웃',
    evidence: [
      { label: '최초 장애 시험 PR #241', url: repo + '/pull/241' },
      { label: 'Redis 시간 제한 설정', url: source + 'src/main/resources/application.yaml#L15-L16' },
      { label: '중단 전후 측정 기록', url: docs + 'qa/infrastructure.md?plain=1#L38-L65' },
      { label: '수정 PR #250', url: repo + '/pull/250' },
    ],
  },
  {
    project: 'stockflow', id: 'ai-timeout', title: 'AI가 대답을 안 하면 원두는 몇 g 주문해야 할까요?', outlineTitle: 'AI 지연과 추천량 보존',
    topic: '발주량 추천 · AI 응답 지연 처리',
    evidence: [
      { label: 'AI 응답 형식 리뷰', url: repo + '/pull/194#issuecomment-7759383685' },
      { label: 'AWS 시연 시험 PR #204', url: repo + '/pull/204' },
      { label: '정상 응답과 시간 초과 결과', url: docs + 'deployment/issue-115-demo-ai-explanation.md?plain=1#L264' },
    ],
  },
];
