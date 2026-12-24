import type { Capture, Dossier, ProjectCase } from './casebook';
import type { SkillExample } from './content';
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
  strap: '점원 로그인이 성공했는데도 이슈를 열어 뒀습니다. 재고·발주 서비스를 만들면서 인증과 이용권을 두 사람이 나눠 개발하고, 만료된 이용권으로 점원을 등록할 수 없는지까지 함께 시험했습니다.',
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
      '인증과 이용권처럼 두 담당자가 구현한 기능을 언제 연결할 수 있는지 확인했습니다.', collaboration + 'project-roadmap.png'),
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
      '실제로 센 15개를 입력해 장부의 차이 1개를 조정했습니다.', scenarios + 'cookie-stocktake.png'),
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

export const stockflowSkills: SkillExample[] = [
  ['Spring Security · JWT · Redis', 'StockFlow의 공통 인증을 구현하고 서버 두 대에서 로그인 상태를 공유했습니다. 점주가 점원의 조회 권한을 회수하자 양쪽 서버가 다음 요청부터 접근을 차단했습니다.', [
    { label: '공통 인증과 세션 관리', url: repo + '/pull/20' },
    { label: '두 서버의 권한 회수 시험', url: repo + '/pull/168' },
  ]],
  ['React · JavaScript', 'StockFlow의 월별 발주 추세와 추천 이력을 구현했습니다. 품목을 삭제해도 유효한 발주가 남아 있으면 과거 발주량을 조회할 수 있게 했습니다.', [
    { label: '발주 화면과 조회 조건 수정', url: repo + '/pull/211#issuecomment-7827760165' },
    { label: '팀원의 재시험 결과', url: repo + '/pull/211#issuecomment-7827851787' },
  ]],
  ['Spring · HikariCP', 'StockFlow의 동시 조회 실패를 재현하고 동료가 권한 검사와 조회를 분리한 뒤 같은 조건에서 다시 시험했습니다.', [
    { label: '실패 재현과 원인', url: repo + '/pull/214#issuecomment-7828699968' },
    { label: '수정 전후 비교', url: repo + '/pull/214#pullrequestreview-6405321353' },
  ]],
  ['GitHub Actions · Docker · AWS', 'StockFlow 시연 서버 두 대를 순서대로 교체하고, 상태 검사에 실패하면 이전 이미지로 복구하도록 구성했습니다.', [
    { label: '서버 교체 코드', url: source + 'deploy/demo/rollout.py' },
    { label: '로그인 유지와 복구 시험', url: deployment },
  ]],
];

export const stockflowCases: ProjectCase[] = [
  {
    id: 'stocktake', title: '장부는 100g, 실측은 97g인데 왜 1g만 조정했을까?', outlineTitle: '실사 도중의 출고',
    summary: '실사 도중 점원이 2g을 출고했습니다. 점주가 변동을 확인한 뒤 최신 장부 98g에서 1g만 조정했습니다.',
    role: '저는 서버와 화면의 완료 조건을 나누고 두 동료가 구현한 기능을 점주·점원 계정으로 교차 시험했습니다.',
    diagram: {
      title: '두 계정에서 원두 실사와 소비 출고를 겹쳐 실행한 순서', kind: 'lanes',
      columns: [
        { label: '점주', steps: ['장부 100g 확인, 실측 97g 입력', '실사 화면 유지', '처음 읽은 버전으로 저장', '출고 내역을 보고 97g 재확인'] },
        { label: '점원', steps: ['원두 사용', '소비 출고 2g 등록', '—', '—'] },
        { label: '재고 원장', steps: ['현재고 100g', '출고 반영 후 98g', '409 응답, 98g 유지', '실사 조정 −1g 한 건, 최종 97g'] },
      ],
    },
    problem: '점주가 센 97g에는 점원이 쓴 원두가 이미 반영돼 있었습니다. 처음 본 장부와의 차이 3g을 출고 후 재고 98g에서 또 빼면 장부에는 95g만 남습니다.',
    decision: '서버는 현재고를 잠근 뒤 실사를 시작할 때 읽은 버전과 비교합니다. 버전이 바뀌면 기록을 추가하기 전에 STOCKTAKE_STALE로 저장을 멈춥니다. 화면은 실측값을 보존하고 그 사이의 출고 내역을 보여 줍니다.',
    verification: '첫 저장 직후 브라우저와 MySQL에서 98g이 유지되고 실사 변동이 없는 것을 확인했습니다. 다시 저장한 뒤에는 98g에서 97g으로 바뀐 기록이 한 건만 남았습니다.',
    details: [{ heading: '명세에서 시험까지 같은 번호로 연결했습니다',
      paragraphs: ['INV-004에 서버가 거절할 조건과 화면이 보존할 입력값을 각각 적었습니다. 두 작업을 연결할 때는 응답 코드와 함께 거절 전후의 재고 이력을 대조했습니다.'],
      link: { label: '실사 테이블과 화면, API를 연결한 설계', path: '/projects/stockflow#design' } }],
    evidence: [
      { label: '실사 서버 PR #142', url: repo + '/pull/142' },
      { label: '실사 화면 PR #185', url: repo + '/pull/185' },
      { label: '잠금과 버전 검사', url: source + 'src/main/java/com/stockflow/stockflow/inventory/service/StockChangeService.java#L97-L110' },
      { label: '화면과 DB 대조 결과', url: inventory },
    ],
  },
  {
    id: 'entitlement', title: '점원이 로그인했는데 왜 이슈를 열어 뒀을까?', outlineTitle: '인증 병합과 이용권 연동',
    summary: '인증과 이용권 담당자가 각자 개발을 진행하고, 실제 이용권으로 점원 등록을 시험한 뒤 이슈를 닫았습니다.',
    role: '인증 담당자가 테스트 대역을 제안했습니다. 저는 병합 순서와 이슈를 닫을 조건을 정하고 연동 결과를 확인했습니다.',
    diagram: {
      title: '점원 계정 이슈 #27을 닫기까지', kind: 'states', columns: [],
      transitions: [
        { from: '이용권 개발 중', trigger: '12월 7일 · 인증 테스트에서 이용권 판정을 대체', to: '점원 생성·로그인 코드 병합' },
        { from: '연동 대기', trigger: '12월 8일 · 이용권 병합 후 테스트 대역 제거', to: '실제 이용권으로 등록 시험' },
        { from: '등록 시험', trigger: '유효한 이용권으로 등록 성공, 거절 시 새 기록 없음', to: '이슈 종료' },
      ],
    },
    problem: '점원 생성에는 점주의 이용권이 필요합니다. 이용권 구현을 기다리면 점원 로그인과 매장 배정도 늦어지고, 항상 허용하는 테스트만 통과하면 만료된 이용권을 놓칠 수 있었습니다.',
    decision: '테스트에서만 이용권 판정을 대신해 점원 로그인 경로를 먼저 합쳤습니다. 실제 이용권 코드와 연결해 확인할 조건은 이슈에 남기고 두 담당자가 일일 리포트에서 연동 시점을 공유했습니다.',
    verification: '실제 이용권 판정을 연결한 뒤 유효한 경우에만 점원이 생성됐습니다. 미구매·만료·환불은 모두 403이었고 새 계정과 매장 배정 기록이 생기지 않았습니다.',
    evidence: [
      { label: '점원 계정 이슈 #27', url: repo + '/issues/27' },
      { label: '인증 병합 PR #110', url: repo + '/pull/110' },
      { label: '이용권 PR #116', url: repo + '/pull/116' },
      { label: '테스트 대역 제거 PR #122', url: repo + '/pull/122' },
      { label: '실제 이용권 통합 테스트', url: source + 'src/test/java/com/stockflow/stockflow/account/StaffAccountIntegrationTest.java#L57-L100' },
    ],
  },
  {
    id: 'pagination', title: '점포 목록을 고쳤는데 왜 점원 명세가 바뀌었을까?', outlineTitle: '목록 API의 공통 규칙',
    summary: '페이지 번호 제한이 다른 문서에 들어간 실수를 계기로 팀원과 목록 API 15개의 입력 검증과 화면 이동 방식을 통일했습니다.',
    role: '저는 리뷰에서 문서 오류를 발견해 공통 명세와 화면을 정리했습니다. 동료가 서버의 공통 검증을 구현했습니다.',
    diagram: {
      title: '진행 중인 목록 개발과 공통 규칙 이관 순서', kind: 'timeline',
      columns: [
        { label: '명세 정리', steps: ['목록 11개의 중복 조건 확인', '페이지 크기와 번호 상한을 한 곳에 정의'] },
        { label: '작업 분배', steps: ['새 목록은 즉시 적용', '개발 중인 목록은 병합 후 이관하도록 이슈에 연결'] },
        { label: '통합', steps: ['서버 목록 API 15개에 공통 검증 적용', '화면 검색과 페이지 이동 통일'] },
      ],
    },
    problem: '점포 목록의 페이지 번호 상한을 다시 리뷰하다가 변경 내용이 점원 목록 문서에 들어간 것을 발견했습니다. 같은 제한 조건을 목록마다 복사해 두면 어느 한 곳만 바뀌어도 동작이 달라집니다.',
    decision: '한 페이지에 최대 100건을 요청해도 조회 시작 위치가 정수 범위를 넘지 않도록 상한을 정의했습니다. 이미 작업 중인 브랜치는 담당자가 병합한 뒤 공통 규칙으로 옮길 수 있게 이슈에서 추적했습니다.',
    verification: '처음 명세를 정리할 때 목록은 11개였습니다. 이관 시점에 추가된 목록까지 15개가 서버 검증을 공유하게 됐고, 저는 React에서 검색 조건과 페이지 이동을 함께 처리하도록 통합했습니다.',
    evidence: [
      { label: '오류를 발견한 재리뷰', url: repo + '/pull/102#issuecomment-7473567563' },
      { label: '공통 명세 PR #108', url: repo + '/pull/108' },
      { label: '목록별 이관 이슈 #107', url: repo + '/issues/107' },
      { label: '서버 검증 PR #206', url: repo + '/pull/206' },
      { label: '화면 공통화 PR #221', url: repo + '/pull/221' },
    ],
  },
  {
    id: 'order-history', title: '예전에 주문한 원두가 검색에서 사라졌습니다', outlineTitle: '삭제한 품목의 발주 추세',
    summary: '제가 인계받은 화면에 동료가 남긴 질문을 따라가며 신규 추천, 과거 추천, 발주 추세의 검색 대상을 나눴습니다.',
    role: '제가 월별 발주 추세와 추천 이력 화면을 구현하고 API 계약을 수정했습니다. 동료가 삭제한 품목으로 재시험했습니다.',
    diagram: {
      title: '같은 원두를 찾더라도 조회 목적에 따라 달라지는 목록', kind: 'comparison',
      columns: [
        { label: '신규 추천', steps: ['현재 활성 상태인 품목', '삭제한 원두는 제외'] },
        { label: '추천 이력', steps: ['추천을 받은 적이 있는 품목', '삭제 후에도 추천 근거 확인'] },
        { label: '발주 추세', steps: ['유효한 발주가 남은 품목', '추천 없이 직접 주문한 원두도 포함'] },
      ],
    },
    problem: '제가 신규 추천용 품목 목록을 과거 이력 검색에도 사용했습니다. 동료가 삭제된 품목의 발주량을 어디서 볼 수 있느냐고 물었습니다. 서버에 이력은 남아 있었지만 화면에서 선택할 방법이 없었습니다.',
    decision: '신규 추천에는 활성 품목만, 과거 추천에는 추천 기록이 있는 품목을 표시했습니다. 발주 추세는 추천을 거치지 않고 직접 주문한 경우도 있으므로 유효한 발주가 남아 있는지를 기준으로 정했습니다.',
    verification: '동료가 품목 삭제 후 과거 발주량을 다시 조회했습니다. 마지막 유효 발주까지 삭제하자 그 품목이 발주 추세의 검색 대상에서 빠지는 것도 확인했습니다.',
    evidence: [
      { label: '화면 인계와 선행 작업', url: repo + '/issues/57#issuecomment-7826236129' },
      { label: '동료의 질문', url: repo + '/pull/211#issuecomment-7827367702' },
      { label: '계약과 화면 수정', url: repo + '/pull/211#issuecomment-7827760165' },
      { label: '수정 후 재리뷰', url: repo + '/pull/211#issuecomment-7827851787' },
    ],
  },
  {
    id: 'receipt-retry', title: '같은 수량의 입고 두 건과 재시도를 어떻게 구분할까?', outlineTitle: '실입고 응답 유실',
    summary: '입고 저장 직후 응답만 끊어도 같은 요청 번호로 결과를 다시 확인할 수 있게 했습니다.',
    role: '제가 리뷰에서 중복 입고 조건을 제시하고 후속 시험을 설계했습니다. 동료들이 요청 번호를 구현하고 브라우저와 프록시로 재현했습니다.',
    diagram: {
      title: '원두 2g을 연달아 입력한 두 상황', kind: 'comparison',
      columns: [
        { label: '새 배송', steps: ['첫 2g 입고 완료', '새 요청 번호로 2g 추가', '입고 두 건, 총 4g 증가'] },
        { label: '같은 배송의 응답 유실', steps: ['첫 2g 저장 직후 응답 중단', '같은 번호로 결과 재확인', '입고 한 건, 총 2g 증가'] },
      ],
    },
    problem: '저장에 성공한 직후 응답만 사라지면 점원은 같은 입고를 다시 등록할 수 있습니다. 반대로 품목과 시각, 수량이 같다는 이유로 두 번째 입고를 막으면 실제로 두 번 배송된 물량이 누락됩니다.',
    decision: '새 배송에는 새 요청 번호를 주고, 응답을 못 받은 경우에는 입력값과 번호를 유지해 기존 결과를 조회하도록 했습니다. 저는 입력값 보존을 확인한 뒤 저장 직후 응답만 차단하는 시험을 별도 이슈로 나눴습니다.',
    verification: '팀원이 실제 브라우저에서 3개를 입고하고 프록시로 응답을 차단했습니다. 같은 번호로 결과를 다시 확인해도 입고 기록과 재고 변동은 각각 한 건이었습니다.',
    evidence: [
      { label: '실입고 저장 리뷰', url: repo + '/pull/161#issuecomment-7615329735' },
      { label: '입력값 보존 재리뷰', url: repo + '/pull/161#pullrequestreview-6324573466' },
      { label: '응답 유실 시험 #242', url: repo + '/issues/242' },
      { label: '프록시 재현 결과', url: docs + 'qa/stockflow-242-qa.md' },
    ],
  },
  {
    id: 'connection-pool', title: '재고를 동시에 조회할 때만 DB 연결이 부족했던 이유', outlineTitle: '동시 조회와 DB 연결',
    summary: 'DB 연결 5개로 재고 20건을 동시에 조회하자 18건이 실패했습니다. 권한 검사를 먼저 끝내자 같은 조건에서 20건이 모두 성공했습니다.',
    role: '저는 PR 리뷰 중 오류를 재현하고 수정 전후를 비교했습니다. 동료가 권한 검사와 조회 서비스를 분리했습니다.',
    diagram: {
      title: 'DB 연결 5개를 사용하는 두 가지 순서', kind: 'comparison',
      columns: [
        { label: '변경 전 · 한 요청이 두 연결을 요구', steps: ['현재고 조회가 연결 선점', '권한 검사가 별도 연결을 기다림', '20건 중 18건이 HTTP 500'] },
        { label: '변경 후 · 한 단계씩 사용', steps: ['매장 권한 검사 후 연결 반환', '업무 조회 트랜잭션 시작', '같은 20건 모두 성공'] },
      ],
    },
    problem: '공통 권한 검사 코드를 리뷰하면서 서로 다른 품목 20개의 현재고를 조회했습니다. 순차 조회는 모두 성공했지만 동시에 요청하자 업무 조회가 DB 연결을 쥔 채 권한 검사용 연결을 하나 더 기다렸습니다.',
    decision: '연결 5개를 모두 업무 조회가 점유하면 각 요청은 권한 검사에 필요한 다음 연결을 얻지 못합니다. 재현 조건과 원인을 전달했고, 동료가 권한 검사를 마친 뒤 조회 트랜잭션에 진입하도록 호출 순서를 바꿨습니다.',
    verification: '격리된 테스트 환경에서 HikariCP의 연결 한도를 5개로 고정하고 수정 전후 버전을 MockMvc 20스레드로 비교했습니다. 동료가 두 서비스를 분리한 뒤 HTTP 500 응답이 18건에서 0건으로 줄었습니다.',
    evidence: [
      { label: '최초 재현과 호출 순서 분석', url: repo + '/pull/214#issuecomment-7828699968' },
      { label: '동일 조건의 두 버전 재시험', url: repo + '/pull/214#pullrequestreview-6405321353' },
    ],
  },
  {
    id: 'rollout', title: '배포는 실패했지만 대시보드는 계속 열렸습니다', outlineTitle: '서버 순차 교체와 실패 복구',
    summary: 'AWS 시연 서버 두 대 중 첫 번째 교체가 실패하자 해당 서버만 복구했습니다. 로그인한 점주는 재인증 없이 대시보드를 계속 조회했습니다.',
    role: '제가 AWS 시연 환경을 구성하고 서버 교체, 상태 검사, 이전 이미지 복구와 HTTPS 연속 측정을 자동화했습니다.',
    diagram: {
      title: '먼저 교체한 서버 B의 상태에 따라 달라지는 다음 작업', kind: 'states', columns: [],
      transitions: [
        { from: 'A와 B가 요청 처리', trigger: 'ALB에서 B를 제외하고 새 버전으로 기동', to: 'A가 요청 처리' },
        { from: 'B 상태 검사', trigger: 'B가 정상으로 복귀', to: '같은 절차로 A 교체' },
        { from: 'B 상태 검사', trigger: '240초 경과 후에도 비정상', to: 'A 정상 확인 후 B의 이전 이미지 복원' },
        { from: 'B 복구 완료', trigger: '이전 버전의 B가 다시 요청을 처리', to: 'A 교체 중단, 배포 실패 기록' },
      ],
    },
    problem: '팀원들이 함께 쓰는 시연 서버에서 백엔드를 교체하는 동안에도 로그인 상태가 유지돼야 했습니다. 새 버전이 기동하지 못했을 때 나머지 서버까지 교체하면 요청을 받을 곳이 사라집니다.',
    decision: '기존 HTTPS 주소를 유지하고 A의 Nginx에서 내부 ALB를 거쳐 두 백엔드로 요청을 보냈습니다. A와 B는 Redis 세션과 RDS 데이터를 공유합니다. B가 정상으로 돌아온 뒤에만 A를 교체하도록 배포 순서를 정했습니다.',
    verification: '12월 15일 AWS 시연 환경에서 정상 교체 시험은 HTTPS 683건 중 683건, B의 상태 검사 실패를 유도한 복구 시험은 844건 중 844건이 성공했습니다. 두 시험 모두 재로그인 없이 대시보드 조회를 이어 갔습니다.',
    details: [
      { heading: '무엇을 셌을까?', paragraphs: ['각 시험에서 한 번 로그인한 뒤 배포 전·중·후에 화면과 인증이 필요한 대시보드를 반복 조회했습니다. 요청 합계에는 최초 로그인, 계정 조회와 세션 갱신도 포함됩니다. 실패한 요청은 재시도하지 않도록 측정했습니다.'] },
      { heading: '복구한 뒤에도 배포 결과는 실패로 남겼습니다', paragraphs: ['사용자에게는 대시보드가 계속 보였지만 서버에는 이전 버전이 남았습니다. 다음 배포 담당자가 현재 실행 중인 버전을 정확히 알 수 있도록 복구 성공과 새 버전 적용 결과를 구분했습니다.'],
        link: { label: '로그인 상태를 공유하는 Redis가 멈춘 경우', path: '/projects/stockflow/cases/redis-timeout' } },
    ],
    evidence: [
      { label: '두 서버의 세션과 권한 확인', url: repo + '/pull/168' },
      { label: '배포 제어 코드', url: source + 'deploy/demo/rollout.py' },
      { label: 'HTTPS 측정 코드', url: source + 'deploy/demo/monitor_rollout.py' },
      { label: '구간별 요청 수와 복구 시각', url: deployment },
    ],
  },
  {
    id: 'redis-timeout', title: 'Redis가 멈추자 계정 조회는 왜 45초 뒤 끊겼을까?', outlineTitle: 'Redis 장애와 인증 대기 시간',
    summary: '측정 시간을 늘려 서버의 실제 오류를 찾았습니다. Redis 중단 중 계정 요청이 실패를 반환하기까지 걸린 시간을 약 60초에서 약 5초로 줄였습니다.',
    role: '제가 로컬에서 Redis 7.4를 격리해 중단하고, 연결과 명령 제한 시간을 조정한 뒤 같은 토큰으로 다시 시험했습니다.',
    diagram: {
      title: '같은 점주 계정으로 확인한 세 가지 시간', kind: 'timeline',
      columns: [
        { label: '처음 측정', steps: ['45초에 클라이언트가 중단', '서버 응답을 받기 전에 종료'] },
        { label: '관찰 시간을 90초로 연장', steps: ['약 60초 뒤 HTTP 500', '서버에서 QueryTimeoutException 확인'] },
        { label: '시간 제한 조정 후', steps: ['5,031ms 뒤 HTTP 500', '계정 데이터 없이 응답'] },
      ],
    },
    problem: 'Redis를 정지한 상태에서 점주 계정 정보를 조회하자 45초 뒤 연결이 끊겼습니다. 이 시간은 클라이언트가 기다리기를 멈춘 시각이어서 서버가 언제 어떤 오류를 냈는지 알 수 없었습니다.',
    decision: '측정 제한을 90초까지 늘려 서버의 명령 대기 시간을 확인했습니다. Redis 연결 시도는 3초, 명령 실행은 5초로 제한하고 세션을 확인할 수 없을 때는 보호된 데이터를 반환하지 않도록 했습니다.',
    verification: '같은 토큰으로 정지 전에는 118ms에 200, 정지 중에는 5,031ms에 500과 data=null, 재시작 후에는 3,257ms에 200을 확인했습니다.',
    evidence: [
      { label: '최초 장애 시험 PR #241', url: repo + '/pull/241' },
      { label: 'Redis 시간 제한 설정', url: source + 'src/main/resources/application.yaml#L15-L16' },
      { label: '중단 전후 측정 기록', url: docs + 'qa/infrastructure.md?plain=1#L38-L65' },
      { label: '수정 PR #250', url: repo + '/pull/250' },
    ],
  },
  {
    id: 'ai-timeout', title: 'AI 설명이 늦어져도 발주량은 그대로일까?', outlineTitle: 'AI 지연과 추천량 보존',
    summary: '추천 수량과 설명을 분리하고, Gemini 응답이 지연돼도 서버가 계산한 원두 18,300g과 근거가 유지되는지 시험했습니다.',
    role: '동료가 추천량 계산과 AI 설명을 구현했습니다. 저는 응답 형식을 리뷰하고 AWS 시연 환경에서 시간 초과를 재현했습니다.',
    diagram: {
      title: '한 매장의 같은 입력으로 비교한 추천 결과', kind: 'comparison',
      columns: [
        { label: 'Gemini 정상 응답', steps: ['서버가 매장 이력으로 18,300g 산출', '계산 근거와 기본 설명 제공', 'AI 설명 추가'] },
        { label: 'Gemini 시간 초과', steps: ['같은 이력으로 18,300g 산출', '계산 근거와 기본 설명 유지', 'AI 설명을 비우고 201 응답'] },
      ],
    },
    problem: '점주가 주문에 필요한 수량과 이유를 확인하는 도중 외부 설명 서비스가 늦어질 수 있습니다. 이미 계산을 마친 발주량까지 사라지면 점주는 주문 근거를 볼 수 없습니다.',
    decision: '서버가 수치와 출처를 확정하고 Gemini가 부가 설명을 작성하도록 역할을 나눴습니다. 저는 정상 응답을 기준으로 같은 입력에서 AI 호출이 시간 초과된 경우의 응답 필드를 대조했습니다.',
    verification: 'AWS 시연 서버 B의 임시 컨테이너에서 시간 초과를 유도했습니다. 추천 API는 201을 반환했고 AI 설명만 비었습니다. 18,300g, 단위, 매장 이력 출처, 경고, 기본 설명과 계산 근거가 모두 같았습니다.',
    evidence: [
      { label: 'AI 응답 형식 리뷰', url: repo + '/pull/194#issuecomment-7759383685' },
      { label: 'AWS 시연 시험 PR #204', url: repo + '/pull/204' },
      { label: '정상 응답과 시간 초과 결과', url: docs + 'deployment/issue-115-demo-ai-explanation.md?plain=1#L264' },
    ],
  },
];
