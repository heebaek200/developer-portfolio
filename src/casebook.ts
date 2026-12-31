import type { Evidence } from './content';
import { bookingReport, study, studyCases, studySource, type StudyCase } from './study-cases';
import { stockflowCases, stockflowDossier, type StockFlowCase } from './stockflow';
import { yms, ymsCases, type YmsCase } from './yms';
import { creature, creatureSource, creatureRef, creatureCases, type CreatureCase } from './creature-cases';

export interface Capture {
  key: string;
  extension?: 'png';
  /** 원본 비율로 표시할 때 로딩 전에도 확보할 너비와 높이. */
  size?: [number, number];
  label: string;
  caption: string;
  context?: string;
  source?: string;
  motion?: boolean;
}

export type Diagram = {
  kind: 'table';
  title: string;
  headings: string[];
  rows: string[][];
} | {
  title: string;
  kind: 'lanes' | 'timeline' | 'comparison' | 'states';
  columns: { label: string; steps: string[] }[];
  transitions?: { from: string; trigger: string; to: string }[];
};

export interface Dossier {
  strap: string;
  cover: Capture;
  background: string[];
  flow: string[];
  architecture: Diagram;
  features: string[][];
  roles: string[][];
  captures: Capture[];
  records: Capture[];
  qa: string[][];
  qaLinks: Evidence[];
  reflection: string;
  featuredCase: string;
}

const studyRef = studySource + 'docs/images/';
const report = bookingReport + 'index.html';

/** 기술별 경험에서 코드와 검증 기록을 함께 보여 준다. */
export const teamSkillEvidence = {
  reservation: [
    { label: '방 잠금과 예약 저장', url: studySource + 'src/main/java/com/studyroom/reservation/service/ReservationCreateService.java#L48-L92' },
    { label: '동시 예약 테스트 결과', url: report },
  ],
  photos: [
    { label: '정리 대상 병합', url: creatureSource + 'src/main/java/com/team/sharedcreature/quest/application/PhotoSubmissionCleanupWork.java#L252-L265' },
    { label: '반복 실패 100건과 후속 200건 테스트', url: creatureSource + 'src/test/java/com/team/sharedcreature/quest/application/PhotoSubmissionCleanupWorkTest.java#L409-L451' },
    { label: '연속 실패 후 새 작업 처리 결과', url: creature + '/pull/86#issuecomment-6810259979' },
  ],
} satisfies Record<string, Evidence[]>;

const creatureHome: Capture = { key: 'creature-growth', size: [960, 960], label: '공동 크리처 성장', caption: '퀘스트를 마치면 이 녀석이 자랍니다.', source: creatureRef + 'images/demos/07-creature-growth.gif', motion: true };

const studyRooms: Capture = { key: 'study-rooms', size: [960, 893], label: '스터디룸 목록', caption: '수용 인원과 시간당 이용료 비교', source: studyRef + encodeURIComponent('2스터디룸 목록 화면.png') };

/** 실제 실행 기록에서 화면과 연결되는 설명 및 원본을 정의한다. */
export const dossiers: Record<string, Dossier> = {
  stockflow: stockflowDossier,
  creature: {
    strap: '사진을 올리거나 기상 체크인을 하면 그룹의 생명체가 자라는 게임입니다. 저는 팀의 설계와 코드 리뷰를 맡고, 서버가 꺼진 사이 부화 시간이 지난 알을 어떻게 처리할지 정했습니다.',
    cover: creatureHome,
    background: [
      '꾸준히 실천하기 어려운 일상 과제에 공동 목표를 더했습니다. 실명을 드러내지 않아도 일일·주간 퀘스트의 기여가 하나의 크리처 성장으로 쌓입니다.',
      '그룹은 한 시즌 동안 함께 키운 결과로, 개인은 자신의 활동으로 순위를 확인합니다. 공동 성장과 순위 경쟁은 무료로 참여할 수 있습니다.',
    ],
    flow: ['공개 그룹 가입 또는 생성', '일일·주간 퀘스트 참여', '기여도와 크리처 경험치 반영', '성장과 개인·그룹 순위 확인'],
    architecture: { title: '브라우저가 상태를 받는 경로와 서버가 상태를 바꾸는 경로', kind: 'comparison', columns: [
      { label: '현재 상태와 명령', steps: ['브라우저 → REST → Spring Boot', 'MySQL에서 상태 조회 및 트랜잭션 처리'] },
      { label: '실시간 변경', steps: ['저장 이후 WebSocket으로 변경 전달', '필요할 때 REST 스냅샷으로 정합성 복구'] },
      { label: '시간에 따른 변경', steps: ['서버 Scheduler가 작업 시점 및 상태 검사', '처리 결과를 MySQL에 반영'] },
    ] },
    features: [
      ['그룹', '최대 20명, 활성 소속은 사용자당 1개. 탈퇴·강퇴 후 24시간 동안 재가입이 제한됩니다.'],
      ['퀘스트와 성장', '체크인과 사진 인증 결과를 보상 및 성장 상태에 반영합니다.'],
      ['상점', '개인 아바타 꾸미기 구매·환불 흐름을 테스트 PG에서 구현했습니다.'],
      ['권한', '주 관리자는 부 관리자를 지정하거나 대표 권한을 넘깁니다. 부 관리자는 소속 그룹의 운영을 돕고, 서비스 관리자는 전체 회원을 관리합니다.'],
    ],
    roles: [
      ['제가 맡은 팀 운영', '공동 설계, 설계 문서 보완, 이슈 분담, PR 리뷰와 일일 리포트 운영'],
      ['제가 맡은 개발', '백엔드 기반, 스케줄러와 WebSocket, 그룹·관리자 업무, 퀘스트·상점 화면 연동'],
      ['AI 활용과 제 검토 범위', 'Webhook과 스케줄러 구현의 상당 부분을 Codex에 맡겼습니다. 저는 중복 지급 방지와 서버 재시작 후 누락 작업 복구를 기준으로 코드와 테스트 결과를 검토했습니다.'],
      ['팀 · 구현 성과', '그룹·퀘스트·성장, 사진 인증, 아바타, 테스트 결제·환불과 QA'],
      ['팀원 · 구현', '아바타 렌더링 방식 선택, 공통 헤더 시즌 타이머 갱신, 환불 서비스'],
      ['제가 맡은 코드 리뷰와 QA 후속', '시즌 타이머 수정 요청·재리뷰(PR #95), 부화 전 퀘스트 오류 이슈 등록·담당 및 수정 PR 제출(#135·#137)'],
    ],
    captures: [
      { key: 'creature-join', size: [960, 860], label: '공개 그룹 가입', caption: '같이 키울 사람들을 찾습니다.', source: creatureRef + 'images/demos/02-group-join.gif', motion: true },
      { key: 'creature-checkin', size: [960, 960], label: '퀘스트 체크인', caption: '아침에 일어나서 체크인합니다.', source: creatureRef + 'images/demos/05-quest-checkin.gif', motion: true },
      creatureHome,
      { key: 'creature-ranks', size: [960, 854], label: '개인·그룹 랭킹', caption: '저와 저희 그룹의 순위를 볼 수 있습니다.', source: creatureRef + 'images/demos/08-rankings.gif', motion: true },
    ],
    records: [
      { key: 'github-projects-kanban', size: [1448, 881], label: '작업 칸반', caption: '설계 보완, 기능 구현, QA의 진행 상태를 공유', source: creatureRef + 'images/github-projects-kanban.png' },
      { key: 'github-discussions-reports', size: [887, 896], label: '일일 리포트', caption: 'GitHub Discussions에 작업 흐름을 날짜별로 기록', source: creatureRef + 'images/github-discussions-reports.png' },
    ],
    qa: [
      ['그룹 경쟁', '동시 가입에서 정원과 단일 활성 소속 검사', 'MySQL 통합 테스트 기록'],
      ['보상과 스케줄러', '기본 보상 4건 통과, 중복 실행에서 실제 작업 1회', 'QA-02'],
      ['결제·환불', '테스트 PG 기본 5건 통과', 'QA-03'],
      ['실시간 동기화', '연결 장애 안내 표시, 약 30초 간격의 REST 요청과 HTTP 200 응답 확인', 'QA-04'],
    ],
    qaLinks: [
      { label: '가입 QA-01', url: creatureRef + 'test-results/QA-01-auth-group.md' },
      { label: 'Scheduler QA-02', url: creatureRef + 'test-results/QA-02-rewards-scheduler.md' },
      { label: '테스트 PG QA-03', url: creatureRef + 'test-results/QA-03-payment-refund.md' },
      { label: 'WebSocket QA-04', url: creatureRef + 'test-results/QA-04-websocket.md' },
    ],
    reflection: '팀 QA에서 부화 전 그룹의 퀘스트가 차단되는 문제가 드러났습니다. 저는 이슈 #135를 등록하고 그룹 상태와 기간 조건을 따로 검사하는 수정 PR #137을 제출했습니다.',
    featuredCase: 'scheduler',
  },
  'study-room': {
    strap: '회원은 시간대별로 방을 예약하고 관리자는 취소에 따른 환불을 처리합니다. 제가 맡은 예약 기능에서는 같은 방에 신청이 몰려도 중복 예약이 생기지 않게 JDBC로 트랜잭션을 처리했습니다.',
    cover: studyRooms,
    background: [
      '사용자가 원하는 공간과 시간을 찾아 예약하고, 관리자는 공간·예약·환불 요청을 한곳에서 관리할 수 있도록 만들었습니다.',
      '라우팅, 세션, 역할 확인, JDBC와 트랜잭션을 직접 연결하면서 웹 프레임워크 아래에서 요청이 처리되는 구조를 학습하는 것이 기술 목표였습니다.',
    ],
    flow: ['세션과 회원 권한 확인', '스터디룸·시간 선택', '중복 검사 후 예약 확정', '취소 및 관리자 환불 처리'],
    architecture: { title: '프레임워크 없이 처리한 예약 요청 경로', kind: 'timeline', columns: [
      { label: 'HTTP 요청', steps: ['JDK HttpServer가 요청 수신 및 URL 라우팅'] },
      { label: 'Handler / Service', steps: ['세션 및 역할 확인', '예약 업무 규칙과 트랜잭션 적용'] },
      { label: 'DAO / MySQL', steps: ['JDBC로 방 잠금·중복 확인·저장', '처리 결과를 HTTP 응답으로 반환'] },
    ] },
    features: [
      ['사용자', '로그인, 공간 조회, 예약 신청, 예약 취소 및 환불 요청'],
      ['관리자', '공간·회원·예약 조회와 내부 환불 요청 승인 또는 거절'],
      ['요청 처리', 'JDK HttpServer로 요청을 받고 Handler·Service·DAO를 통해 MySQL에 접근했습니다.'],
    ],
    roles: [
      ['제가 맡은 설계와 협업', '공동 설계, Issue·PR·Wiki 도입, 업무 분담과 통합 리뷰'],
      ['제가 맡은 개발과 검증', '회원 인증, 예약 동시성 제어, 회원 본인의 환불 내역 조회, 관리자 환불 승인·거절을 담당하고 통합 테스트 결과를 게시했습니다.'],
      ['팀원 · 구현', '예약 취소와 환불 요청 생성, 취소 화면 연동'],
      ['팀 · 구현 성과', '회원과 관리자 업무를 연결하고, 같은 공간에 겹치는 예약 요청을 제어했습니다. 환불 관리는 서비스 내부 처리입니다.'],
    ],
    captures: [
      { key: 'study-login', size: [958, 488], label: '회원 로그인', caption: '테스트 계정 입력과 회원가입 이동', source: studyRef + encodeURIComponent('1로그인 화면.png') },
      studyRooms,
      { key: 'study-reservation', size: [960, 894], label: '예약 신청', caption: '공간을 확인하고 시작·종료 시간을 입력', source: studyRef + encodeURIComponent('3스터디룸 예약 신청 화면.png') },
      { key: 'study-admin', size: [958, 894], label: '관리자 홈', caption: '공간·회원·예약·환불 관리 진입점', source: studyRef + encodeURIComponent('4관리자 화면.png') },
    ],
    records: [
      { key: 'study-roadmap', size: [2526, 1269], extension: 'png', label: '스터디룸 GitHub Projects 로드맵', caption: '인증, 예약 동시성, 환불, 공통 라우팅과 화면 작업을 이슈·담당·일정으로 추적한 실제 로드맵', source: 'https://github.com/users/heebaek200/projects/5/views/7' },
    ],
    qa: [
      ['1월 1일', '오전 10시부터 11시까지 1번 방을 쓰겠다는 요청을 여덟 건 동시에 보냈습니다.', '1건 성공 · 7건 실패'],
      ['1월 2일', '오전 10시부터 오후 2시까지 1번 방을 한 시간씩 이어서 쓰겠다는 요청을 네 건 동시에 보냈습니다.', '4건 모두 성공'],
      ['1월 3일', '오전 10시부터 11시까지 한 분은 1번 방을, 한 분은 2번 방을 동시에 예약했습니다.', '2건 모두 성공'],
    ],
    qaLinks: [
      { label: '저장된 Gradle 테스트 리포트', url: report },
      { label: '교차 테스트 이슈 #12', url: study + '/issues/12' },
      { label: '프로젝트 보드', url: 'https://github.com/users/heebaek200/projects/5' },
    ],
    reflection: '한 명이 어제 날짜로 예약하면 어떻게 할 거냐는 질문은 없더군요.',
    featuredCase: 'reservation',
  },
};

/** 프로젝트 본문과 이전 주소에서도 같은 사례 목록과 원본 링크를 사용한다. */
export function getProjectCases(projectId: string): StockFlowCase[] | YmsCase[] | CreatureCase[] | StudyCase[] {
  if (projectId === 'study-room') return studyCases;
  if (projectId === 'creature') return creatureCases;
  if (projectId === yms.id) return ymsCases;
  if (projectId === 'stockflow') return stockflowCases;
  return [];
}
