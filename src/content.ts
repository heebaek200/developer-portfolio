export interface Evidence {
  label: string;
  url: string;
}

export interface Case {
  id: string;
  title: string;
  outlineTitle: string;
  summary: string;
  problem: string;
  decision: string;
  verification: string;
  evidence: Evidence[];
  details?: { heading: string; paragraphs: string[]; link?: { label: string; path: string } }[];
}

export interface Project {
  id: string;
  title: string;
  period: string;
  team: string;
  stack: string;
  summary: string;
  contribution: string;
  evidence: Evidence[];
}

const creature = 'https://github.com/heebaek200/shared-creature-game';
const study = 'https://github.com/heebaek200/study_room_reservation';

export const profile = {
  name: '이희백',
  role: '풀스택 웹 개발자',
  headline: ['저는 개발자를', '2번', '선택했습니다.'],
  career: '일본 업무 시스템 개발 6년 6개월',
  github: 'https://github.com/heebaek200',
  blog: 'https://heebaek.tistory.com/',
  portfolio: 'https://heebaek200.github.io/developer-portfolio/',
};

const stockflow = 'https://github.com/heebaek200/stockflow';
const stockflowDocs = stockflow + '/blob/7942e66b1def4b7395fa15058bacceac40ad4081/docs/';

/** 홈에서는 팀에서 겪은 일을 짧게 소개하고, 해당 프로젝트의 본문으로 바로 연결한다. */
interface TeamProject extends Project {
  category: string;
  members: number;
  home: { opening: string; followUp: string; chapter: string; link: string };
}

export const projects: TeamProject[] = [
  {
    id: 'stockflow', title: 'StockFlow', category: '팀 프로젝트･ERP(재고 관리)', period: '2026.11–12',
    home: {
      opening: '4주짜리 프로젝트에서 마지막 일주일을 떼어 놨습니다. 서로 만든 기능을 점주와 점원 입장에서 써 보려고요.',
      followUp: '재고가 부족하다는 메일은 잘 왔습니다. 그런데 뭐가 얼마나 부족한지는 안 적혀 있더군요.',
      chapter: 'verification', link: '마지막 일주일에 고친 것들',
    },
    members: 5, stack: 'Java 21 · Spring Boot · MySQL · Redis · React · AWS',
    summary: '소상공인이 매장 재고를 기록하고 다음 발주량을 정하는 서비스입니다. 팀장으로서 다섯 명이 합의한 규칙을 서버와 화면 작업으로 나누고, 두 담당자가 함께 시험할 조건을 정했습니다.',
    contribution: '다섯 명이 사흘간 함께 설계한 뒤 공통 인증과 발주 추세·추천 이력 화면을 구현했습니다. AWS에서 서버 두 대를 교대로 배포하며 로그인 상태가 유지되는지 확인했습니다.',
    evidence: [
      { label: 'StockFlow 저장소', url: stockflow },
      { label: '제가 맡은 작업과 리뷰', url: stockflowDocs + 'contributions/heebaek200.md' },
      { label: '팀 시연 영상과 장면별 설명', url: stockflow + '/blob/b311db6ab24a80ed1e897dbca449e1756977ec08/README.md#walkthroughs' },
    ],
  },
  {
    id: 'creature', title: '다 같이 키우는 생명체', category: '팀 프로젝트･소셜 게이미피케이션', period: '2026.10.30–11.23 · 약 3.5주',
    home: {
      opening: '팀원들은 칸반 보드에서 다음에 할 일을 찾고 있었는데, 정작 저는 포스트잇에서 아까 하던 일을 찾고 있었습니다.',
      followUp: '제 코드를 고치다 말고 팀원들 코드를 먼저 읽으러 다녔거든요.',
      chapter: 'review', link: '33번 카드에 남긴 코드 리뷰',
    },
    members: 4, stack: 'Spring Boot · MySQL · Vite · WebSocket',
    summary: '네 명이 공동 육성 게임을 설계한 첫날, 같은 규칙이 여러 문서에 흩어졌습니다. 팀장인 제가 문서별 역할을 다시 정했습니다. 개발 중에는 팀원의 다음 작업을 막는 변경부터 리뷰했습니다.',
    contribution: '공동 육성 게임의 설계와 팀 리뷰를 이끌고, 서버 재시작 후 누락된 예약 작업을 복구하는 흐름을 설계했습니다.',
    evidence: [
      { label: '프로젝트 소스', url: creature },
      { label: '칸반 캡처', url: creature + '/blob/main/docs/images/github-projects-kanban.png' },
      { label: '일일 리포트 캡처', url: creature + '/blob/main/docs/images/github-discussions-reports.png' },
      { label: 'QA 기록', url: creature + '/tree/main/docs/test-results' },
    ],
  },
  {
    id: 'study-room', title: '스터디룸 예약 관리 시스템', category: '미니 팀 프로젝트･공간 예약', period: '2026.09.11–09.16',
    home: {
      opening: '같은 방, 같은 시간으로 예약을 여덟 건 신청했습니다. 한꺼번에요.',
      followUp: '다행히 일곱 건이 실패했습니다.',
      chapter: 'locking', link: '예약이 한 건도 없는데 뭘 잠그죠?',
    },
    members: 3, stack: 'Java 21 · JDK HttpServer · JDBC · MySQL',
    summary: '스터디룸 예약과 취소, 관리자 환불 처리를 세 사람이 나눠 맡았습니다. YMS에서 혼자 쓰던 작업 절차를 팀에 도입하고, 각자 맡은 기능을 서로 교차 테스트했습니다.',
    contribution: '방 단위 잠금과 예약 시간 재검사를 구현했습니다. 같은 방과 시간에 몰린 동시 요청 8건 중 1건이 성공했습니다.',
    evidence: [
      { label: '실행 화면 및 소스', url: study },
      { label: '예약 동시성 통합 테스트 3건', url: 'https://heebaek200.github.io/study_room_reservation/' },
      { label: '예약 동시성 PR #33', url: study + '/pull/33' },
    ],
  },
].map((project) => ({ ...project, team: `팀 프로젝트(${project.members}인) · 팀장 겸 개발자` }));

export const trainingPeriod = '2026.07–2027.01';

export const career = [
  ['2014.07–2020.12', '일본 · 시스템 엔지니어', '제조업 사내 시스템과 운송·창고 SaaS 개발 및 유지보수'],
  ['2021.01–2026.06', '프리랜서 영상 편집자 · 유튜브 채널 운영', '영상 기획과 편집, 시청자 반응 분석, 제작 일정 관리'],
  [trainingPeriod, '코리아AI아카데미 · 풀스택 개발자 과정', 'Java·Spring Boot·React로 개인 프로젝트 YMS 개발, 팀 프로젝트 3건에서 팀장'],
];

export const credentials = ['정보처리기사 · 2014년 최종 합격', 'JLPT N1 · 2022년 취득', 'PCCP Java Lv.3 · 2026년'];
