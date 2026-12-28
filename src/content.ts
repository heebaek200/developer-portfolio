export interface Evidence {
  label: string;
  url: string;
}

/** 기술명과 적용 범위에 실제 구현과 검증 자료를 연결한다. */
export type SkillExample = [name: string, usage: string, evidence: Evidence[]];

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
  headline: [
    '개발자 개인의 구현 능력에 머무르지 않고,',
    '함께 일하는 개발자들의 생산성과',
    '소프트웨어를 사용하는 사람들의 업무 방식까지',
    '개선해 온 풀스택 개발자.',
  ],
  career: '일본 업무 시스템 개발 6년 6개월',
  design: '팀원 모두가 같은 시스템을 떠올릴 수 있도록 함께 설계합니다.',
  github: 'https://github.com/heebaek200',
  blog: 'https://heebaek.tistory.com/',
  portfolio: 'https://heebaek200.github.io/developer-portfolio/',
};

const stockflow = 'https://github.com/heebaek200/stockflow';
const stockflowDocs = stockflow + '/blob/7942e66b1def4b7395fa15058bacceac40ad4081/docs/';

export const projects: Project[] = [
  {
    id: 'stockflow', title: 'StockFlow', period: '2026.11–12',
    team: '팀 프로젝트(5인) · 팀장 겸 개발자', stack: 'Java 21 · Spring Boot · MySQL · Redis · React · AWS',
    summary: '소상공인이 매장 재고를 기록하고 다음 발주량을 정하는 서비스입니다. 팀장으로서 다섯 명이 합의한 규칙을 서버와 화면 작업으로 나누고, 두 담당자가 함께 시험할 조건을 정했습니다.',
    contribution: '재고·발주 서비스를 공동 설계하고 공통 인증과 발주 이력 화면을 개발했습니다. AWS 시연 환경의 정상 배포 시험에서 683건, 실패 복구 시험에서 844건의 HTTPS 요청이 모두 재로그인 없이 성공했습니다.',
    evidence: [
      { label: 'StockFlow 저장소', url: stockflow },
      { label: '제가 맡은 작업과 리뷰', url: stockflowDocs + 'contributions/heebaek200.md' },
      { label: '팀 시연 영상과 장면별 설명', url: stockflow + '/blob/b311db6ab24a80ed1e897dbca449e1756977ec08/README.md#walkthroughs' },
    ],
  },
  {
    id: 'creature', title: '다 같이 키우는 생명체', period: '2026.10.30–11.23 · 약 3.5주',
    team: '팀 프로젝트(4인) · 팀장 겸 개발자', stack: 'Spring Boot · MySQL · Vite · WebSocket',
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
    id: 'study-room', title: '스터디룸 예약 관리 시스템', period: '2026.09.11–09.16',
    team: '팀 프로젝트(3인) · 팀장 겸 개발자', stack: 'Java 21 · JDK HttpServer · JDBC · MySQL',
    summary: '스터디룸 예약과 취소, 관리자 환불 처리를 세 사람이 나눠 맡았습니다. YMS에서 혼자 쓰던 작업 절차를 팀에 도입하고, 각자 맡은 기능을 서로 교차 테스트했습니다.',
    contribution: '방 단위 잠금과 예약 시간 재검사를 구현했습니다. 같은 방과 시간에 몰린 동시 요청 8건 중 1건이 성공했습니다.',
    evidence: [
      { label: '실행 화면 및 소스', url: study },
      { label: '예약 동시성 통합 테스트 3건', url: 'https://heebaek200.github.io/study_room_reservation/' },
      { label: '예약 동시성 PR #33', url: study + '/pull/33' },
    ],
  },
];

export const cases: Case[] = [
  {
    id: 'contract', title: '같은 규칙이 여러 설계 문서에 있다면 어디를 고칠까?', summary: '기능 규칙과 계약을 담당 문서에서 확인할 수 있도록 정리했습니다.',
    outlineTitle: '문서가 둘, 정답도 둘?',
    problem: '첫날 네 명이 Codex와 함께 설계 초안을 만들었습니다. 다음 날 구현을 준비하면서 결정 과정과 최종 명세가 섞여 있고, 같은 규칙이 여러 문서에 흩어져 있다는 걸 발견했습니다.',
    decision: '초안을 만들 때 문서마다 어떤 내용을 남길지 제가 충분히 정하지 않았습니다. 요구사항에는 기능을, 업무 규칙에는 제약과 예외를, API 문서에는 요청과 응답을 모으고 기능 번호는 유지했습니다.',
    verification: 'PR #46에서 세 문서의 중복을 정리했습니다. 이후 설계 절차에도 문서별 필수 항목을 정하고, 초안을 검토할 때 중복된 규칙과 빠진 계약을 함께 점검하도록 했습니다.',
    evidence: [{ label: '설계 문서 정리 PR #46', url: creature + '/pull/46/files' }],
  },
  {
    id: 'legacy', title: '레거시 CSV 처리 프로그램 재설계', summary: 'CSV를 처리할 때 거듭하던 형 변환과 복사를 줄이고, 기존 Excel 출력 형식을 유지했습니다.',
    outlineTitle: '팀이 유지할 수 있는 CSV 처리',
    problem: '기존 프로그램은 담당자 퇴사 후 유지보수가 어려웠고, 데이터에 따라 출력 품질 문제가 발생했습니다.',
    decision: '기존 출력 요구를 확인하고 팀에서 유지보수할 수 있는 PHP로 재구현했습니다. 중복 처리와 불필요한 데이터 변환을 줄였습니다.',
    verification: 'Excel 체크리스트로 기존 동작을 수동 검증했습니다. 시간은 CSV 처리 프로그램 기준입니다.', evidence: [],
  },
  {
    id: 'scheduler', title: '서버가 꺼진 동안 시즌이 끝났다면?', summary: '프로세스가 중단돼도 처리 대상을 다시 확인할 수 있도록 설계했습니다.',
    outlineTitle: '서버가 꺼지면 작업은?',
    problem: '실행 시점을 메모리에만 의존하면 중단 중 만료된 작업을 놓칠 수 있었습니다.',
    decision: '저장된 상태를 기준으로 복구 대상을 확인하고 예약 작업과 정리 작업의 영향을 분리해 검토했습니다.',
    verification: 'QA-02에서는 동시 중복 요청에도 실제 작업이 한 번만 실행됐습니다. PR #86에는 local·dev 환경의 기동 복구와 부분 실패 복구 검증을 별도로 기록했습니다.',
    evidence: [
      { label: '재시작 정책 결정', url: creature + '/issues/24#issuecomment-6653782943' },
      { label: '스케줄러 QA 기록', url: creature + '/blob/main/docs/test-results/QA-02-rewards-scheduler.md' },
      { label: 'PR #86 기동·복구 검증', url: creature + '/pull/86#issuecomment-6809447816' },
    ],
  },
  {
    id: 'websocket', title: '연결이 끊긴 동안 놓친 변화는 어떻게 복구할까?', summary: '재접속 시 서버의 현재 상태를 다시 확인하는 흐름을 구성했습니다.',
    outlineTitle: '소켓이 끊겼다. 그다음은?',
    problem: '연결이 끊긴 동안 발생한 이벤트를 클라이언트가 놓칠 수 있었습니다.',
    decision: 'REST 스냅샷으로 현재 상태를 확인하고 WebSocket 이벤트로 이후 변경을 받는 방식을 사용했습니다.',
    verification: '팀 QA에서 WebSocket 연결 장애를 재현했습니다. 화면에 ‘30초 동기화 중’이 표시됐고, 약 30초 간격으로 보낸 REST 요청에 서버가 HTTP 200으로 응답했습니다.',
    evidence: [{ label: 'WebSocket PR #90', url: creature + '/pull/90' }, { label: '연결 장애 QA-04', url: creature + '/blob/871c5bea7ae36dac5b4626ec5247a7d0bb880b9a/docs/test-results/QA-04-websocket.md?plain=1#L93-L99' }],
  },
  {
    id: 'integrity', title: '마지막 한 자리에 두 사람이 동시에 가입하면?', summary: '정원과 사용자당 활성 그룹 한 개라는 서로 다른 규칙을 DB 변경과 함께 지켰습니다.',
    outlineTitle: '정원이 한 자리 남았을 때',
    problem: '남은 자리를 여러 사람이 동시에 요청하거나, 같은 사용자가 서로 다른 그룹에 동시에 가입할 수 있었습니다.',
    decision: '그룹의 정원 변경과 멤버십 생성을 한 트랜잭션으로 처리하고, 활성 소속의 유일성을 DB 제약으로 보호했습니다.',
    verification: 'MySQL 통합 검증에서 남은 한 자리에 동시 요청한 경우 한 명만 가입했고, 같은 사용자의 두 그룹 동시 요청에서도 활성 소속이 하나 남았습니다.',
    evidence: [
      { label: '그룹 가입 PR #45', url: creature + '/pull/45' },
      { label: '가입 제한 QA-01', url: creature + '/blob/main/docs/test-results/QA-01-auth-group.md' },
    ],
  },
  {
    id: 'reservation', title: '같은 스터디룸의 동시 예약 제어', summary: '동일 공간의 잠금과 시간 겹침 재검사를 한 트랜잭션으로 묶었습니다.',
    outlineTitle: '동시 예약 8건, 성공 1건',
    problem: '같은 공간에서 겹치는 시간으로 동시에 요청하면 두 요청이 모두 예약 가능하다고 판단할 수 있었습니다.',
    decision: '공간 행을 잠그고 같은 트랜잭션 내에서 시간 겹침을 재확인했습니다.',
    verification: '예약 생성 통합 테스트에서 같은 공간·시간대 동시 요청 8건 중 1건이 성공했습니다.',
    evidence: [{ label: '예약 동시성 통합 테스트 3건', url: 'https://heebaek200.github.io/study_room_reservation/' }, { label: 'PR #33', url: study + '/pull/33' }],
  },
];

export const career = [
  ['2014.07–2020.12', '일본 · 시스템 엔지니어', '운송·창고 SaaS의 화면 구성과 입력 검증 공통화, Laravel 기반 재설계'],
  ['약 6년', '영상 편집·채널 운영', '콘텐츠 기획·제작, 사용자 반응 분석, 데이터 기반 작업 효율화'],
  ['2026.07–2027.01', '풀스택 개발자 교육', 'Java·Spring Boot 웹 개발, 팀 프로젝트 3건에서 설계와 개발 주도'],
];

export const credentials = ['정보처리기사 · 2014년 최종 합격', 'JLPT N1 · 2022년 취득', 'PCCP Java Lv.3 · 2026년'];
/** 웹과 인쇄본에서 기술을 실제 맡은 업무와 함께 소개한다. */
export const skills = [
  ['공통 기반 설계와 자동화', '검증 규칙과 협력사 설정 도구, GitHub 환경 자동화 · PHP, PowerShell'],
  ['업무 시스템 개발', '일본 운송·창고 SaaS의 입력 검증과 조회 처리 · PHP, FuelPHP, Laravel, jQuery, PostgreSQL'],
  ['백엔드 구현', '스터디룸 동시 예약 제어 직접 구현 · Java, JDBC, MySQL'],
  ['서버 설계와 검토', 'YMS 정산과 공동 육성의 가입 규칙 설계 및 구현 검토 · Spring Boot, Spring Data JPA, SQL'],
  ['화면 개발', 'YMS와 공동 육성의 화면 연동 · React, TypeScript, JavaScript, HTML/CSS, Vite, WebSocket'],
  ['배포와 복원', 'YMS DB 복원, StockFlow 서버 순차 교체·복구 · GitHub Actions, Docker, AWS EC2'],
  ['팀 개발 운영', '작업 배정, API 변경 공유와 코드 리뷰 · Git, GitHub Issues·Projects·PR'],
  ['언어와 제작 도구', '일본어 업무 커뮤니케이션, Premiere Pro, After Effects, Excel·Sheets'],
];
