import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';

const creature = 'https://github.com/heebaek200/shared-creature-game';
const study = 'https://github.com/heebaek200/study_room_reservation';
const boot = 'https://github.com/heebaek200/github-project-bootstrapper';
const bootImages = boot + '/blob/da748cf24a8363d89bd78d6cae20cbeb73e33cf3/docs/images/';

/** 처음에 꺼낸 두 번째 선택의 이유를 당시의 경험과 직접 만든 도구로 이어 준다. */
export const practiceHistory = [
  {
    label: '일본에서', path: '/experiences/metadata-core',
    heading: '화면 만드는 게 귀찮아서 화면을 하나 더 만들었습니다',
    detail: '입력 규칙 하나 바꾸려고 매번 SQL을 쓰다 보니 협력사에서도 직접 바꿀 수 있으면 좋겠더군요.',
  },
  {
    label: '영상을 편집할 때', path: '/experiences/production-discovery',
    heading: '‘ㅋㅋㅋ’를 찾으러 GitHub에 들어갔습니다',
    detail: '언제 웃었는지는 채팅에서 찾았습니다. 왜 웃었는지는 영상을 봐야 알겠더군요.',
  },
  {
    label: '팀을 꾸릴 때', path: '/projects/bootstrapper',
    heading: 'GitHub Project Bootstrapper',
    detail: '제가 쓴 매뉴얼 첫머리에 문서 네 개를 복사하라고 적혀 있더군요. 그래서 그냥 프로그램에 넣었습니다.',
  },
  {
    label: '설계와 AI 활용', path: '/productivity#design',
    heading: '팀에서 나가는 데 설계서가 몇 장이나 필요할까요?',
    detail: 'YMS에서 탈퇴 확인창을 띄워 놨는데 그사이 제게 일이 하나 생기면 어떡하죠?',
  },
];

/** 공개 목차에서는 절차를 처음 보는 사람도 목적을 바로 읽을 수 있도록 쓴다. */
export const protocols = [
  { id: 'workflow', title: '프로젝트 초기 설계 프로토콜', goal: '모두가 같은 화면을 보며 사용자가 할 일과 예외를 함께 정합니다.' },
  { id: 'execution-contract', title: '기반 고속 구현 프로토콜', goal: '팀원이 맡은 기능에 집중할 수 있게 공통 코드와 작동하는 예제를 먼저 준비합니다.' },
  { id: 'issue-development', title: '이슈 기반 구현 프로토콜', goal: '이슈마다 완료 조건을 정하고 AI가 작성한 코드와 실제 동작을 대조합니다.' },
];

/** 목차에는 각 주제의 시작점만 표시하고 관련 세부 주소는 본문에서 계속 지원한다. */
export const productivityTopics = [
  { id: 'evolution', title: '팀 설계와 API 명세', sections: ['design'] },
  { id: 'bootstrapper', title: '자동화와 코드 리뷰', sections: ['review-bottleneck', 'team-review'] },
  { id: 'protocols', title: 'Codex에 맡기는 일', sections: protocols.map(({ id }) => id) },
];

/** 현재 주소와 이전 경험·기술 사례 주소가 같은 본문으로 연결되는지 판별한다. */
export function isProductivityTopic(id?: string) {
  return id !== undefined && productivityTopics.some((topic) => topic.id === id || topic.sections.includes(id));
}

export const setupCaptures: Capture[] = [
  { key: 'bootstrapper-project', size: [1233, 1183], extension: 'png', label: '저장소 준비 화면', caption: '사전 점검과 저장소 초기 설정을 한 화면에서 수행', source: bootImages + 'Screenshot_1.png' },
  { key: 'bootstrapper-stack', size: [1240, 1185], extension: 'png', label: 'Wiki·Projects 구성 화면', caption: '작업 보드와 문서 공간을 팀의 공통 시작점으로 준비', source: bootImages + 'Screenshot_2.png' },
];

export const reviewDiagram: Diagram = {
  title: '여러 기능의 리뷰가 한꺼번에 몰렸을 때',
  kind: 'comparison',
  columns: [
    { label: '공동 육성 팀에서 겪은 문제', steps: ['여러 기능의 구현과 팀원 PR이 동시에 도착', '다음 작업에 필요한 공통 변경이 리뷰를 기다림', '리뷰 후 내 작업의 진행 지점을 다시 찾아야 함'] },
    { label: '팀장으로 바꾼 작업 순서', steps: ['팀원의 다음 작업을 막는 PR부터 검토', 'API 변경을 관련 이슈에 연결하고 담당자에게 공유', '내 작업은 중단 지점과 다시 확인할 조건을 적고 재개'] },
  ],
};


export interface ProjectProcess {
  lead: string;
  steps: string[][];
  learning: string;
  evidence: Evidence[];
  implementation: Evidence[];
}

/** 공동 육성은 기술별 상세 주소를 유지하고 목차에서는 본문 이야기로 이동한다. */
export const creatureChapters = [
  { id: 'design', label: '다시 쓴 설계서' },
  { id: 'process', label: '네 사람의 일 나누기' },
  { id: 'review', label: '칸반의 33번 카드' },
  { id: 'screens', label: '부화 전의 퀘스트' },
  { id: 'rewards', label: '내일도 체크인을 할까?' },
  { id: 'closing', label: '“다음은 이거 하면 되죠?”' },
  { id: 'decisions', label: '기술 사례 8편' },
  { id: 'verification', label: '테스트 결과' },
  { id: 'team', label: '팀원별 담당 업무' },
];

/** 칸반의 원본과 협업 기록을 각 이야기가 나오는 위치에서 연결한다. */
export const creatureWork = {
  repo: creature,
  presentation: 'https://heebaek200.github.io/shared-creature-game/presentation.html',
  board: 'https://github.com/users/heebaek200/projects/12',
  reports: creature + '/discussions',
  redesign: creature + '/pull/46/files',
  socket: creature + '/issues/60#issuecomment-6646653248',
  workshop: creature + '/wiki/프로젝트-포트폴리오-워크숍-회의록',
  tests: creature + '/tree/main/docs/test-results',
  documents: [
    { label: '업무 규칙', url: creature + '/blob/main/docs/business-rules.md' },
    { label: 'DB 설계', url: creature + '/blob/main/docs/database-design.md' },
    { label: 'API 설계', url: creature + '/blob/main/docs/api-design.md' },
    { label: '화면 설계', url: creature + '/blob/main/docs/screen-design.md' },
  ],
  implementation: [
    { label: '백엔드 · 그룹 가입과 제한 PR #45', url: creature + '/pull/45' },
    { label: '백엔드 · 결제 검증과 Webhook PR #71', url: creature + '/pull/71' },
    { label: '백엔드 · WebSocket PR #90', url: creature + '/pull/90' },
    { label: '화면 · 퀘스트 PR #102', url: creature + '/pull/102' },
    { label: '화면 · 실시간 동기화 PR #104', url: creature + '/pull/104' },
    { label: '화면 · 상점 PR #110', url: creature + '/pull/110' },
  ],
};

/** 첫날 적어 둔 질문을 따라가고 마지막 리뷰에서 놓친 질문을 만난다. */
export const studyChapters = [
  { id: 'design', label: '첫날 쓴 설계서' },
  { id: 'process', label: '‘자동’을 맡은 세 사람' },
  { id: 'locking', label: '동시에 예약하면?' },
  { id: 'verification', label: '새해 사흘간의 예약' },
  { id: 'screens', label: '이번에는 한 명입니다' },
  { id: 'decisions', label: '기술 사례 3편' },
  { id: 'team', label: '팀원별 담당 업무' },
];

/** 예약을 생성하고 취소해 환불을 처리하는 각 담당자의 작업 기록이다. */
export const studyWork = {
  create: study + '/issues/8',
  list: study + '/issues/7',
  cancel: study + '/issues/9',
  refund: study + '/pull/40',
  form: study + '/pull/34',
  report: study + '/pull/53',
  workflow: study + '/wiki/작업-순서',
};
