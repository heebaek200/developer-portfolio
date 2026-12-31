import type { Capture, Diagram } from './casebook';
import type { Evidence } from './content';

const repository = 'https://github.com/heebaek200/github-project-bootstrapper';

/** 개인 도구의 목록, 상세, 인쇄에 공통으로 쓰는 개요. */
export const bootstrapper = {
  id: 'bootstrapper',
  title: 'GitHub Project Bootstrapper',
  period: '2026년 9월 초기 버전',
  team: '개인 프로젝트 · 기획·설계·검증',
  stack: 'Windows PowerShell 5.1 · WPF · GitHub CLI',
  summary: 'GitHub 저장소와 Wiki, 작업 보드, 팀원 권한을 한꺼번에 설정하는 도구입니다. 제가 작성한 팀 프로젝트 매뉴얼을 바탕으로 작업 순서를 정하고, Codex가 짠 코드를 실제 저장소에서 시험했습니다.',
  contribution: '저장소와 협업 환경을 두 단계로 설정하는 도구를 설계했습니다. Codex가 작성한 코드를 실제 GitHub 환경에서 검증했습니다.',
};

/** 블로그에 남긴 첫 매뉴얼부터 공동 육성 팀에서 실제로 쓴 문서까지의 목차. */
export const bootstrapperChapters = [
  { id: 'manual', label: '그대로 붙여 넣습니다' },
  { id: 'setup', label: '버튼이 두 개가 된 이유' },
  { id: 'preflight', label: '숫자 하나면 됐습니다' },
  { id: 'review', label: '언제 지워도 될까?' },
  { id: 'requirements', label: '오전과 오후의 요구사항' },
];

export const bootstrapperSteps = [
  ['실행 전 확인', 'Git·gh 설치와 활성 계정, Projects 접근 권한과 템플릿을 확인합니다. VBS 실행 파일에서 WPF GUI를 엽니다.'],
  ['저장소 만들기', '개인 계정에 공개 저장소를 준비하고 기본 파일·설계 문서 틀·Ruleset·Pages를 구성합니다. Spring Boot가 필요하면 Initializr에서 Java 21·Gradle 기반을 만들어 로컬 H2와 개발 MySQL 설정 예시를 준비합니다.'],
  ['Wiki Home 수동 생성', 'GitHub에서 Home을 한 번 만들면 Wiki Git 저장소가 생깁니다. 이 지점을 기준으로 자동화 단계를 나눴습니다.'],
  ['협업 환경 구성', 'Wiki 템플릿, Discussions, Projects의 상태·라벨·날짜·보기와 선택한 팀원의 쓰기 권한을 구성합니다.'],
  ['팀에서 마무리', '필요하면 Project 설정에서 기본 저장소를 직접 지정합니다. Discussions 카테고리와 첫 일일 리포트는 팀이 준비합니다.'],
];

const script = repository + '/blob/da748cf24a8363d89bd78d6cae20cbeb73e33cf3/TeamProjectStarter.ps1';

const creatureSource = 'https://github.com/heebaek200/shared-creature-game/blob/';
const firstCommit = '3ef048ac3cc9b80dc49b46dbbb53200e6525b20c';

/** 도구를 처음 공개했을 때의 파일과 도입 사례는 당시 버전으로 연결한다. */
export const bootstrapperStory = {
  firstWiki: repository + '/tree/217c0a1a879bbe06400e80c1bb1223c889781d94/wiki',
  firstPost: 'https://heebaek.tistory.com/entry/반복-작업이-귀찮아서-바이브-코딩으로-GitHub-팀-프로젝트-초기-설정을-자동화해봤다',
  springPost: 'https://heebaek.tistory.com/entry/팀-프로젝트-초기화-도구를-Spring-Boot와-Codex-프로토콜까지-확장해봤다',
  preflight: script + '#L328-L336',
  templates: script + '#L728-L745',
  convention: creatureSource + firstCommit + '/docs/convention.md',
};

/** 같은 날의 두 커밋에서 가져온 원문이다. 오후 기록은 그룹 정원이 명시된 한 줄만 보여 준다. */
export const requirementRevisions = [
  {
    time: '오전 10시 39분', commit: firstCommit, label: '초기화 직후 전문',
    start: 1, lines: ['# 요구사항', '', '> 프로젝트 설계 과정에서 내용을 작성합니다.'],
  },
  {
    time: '오후 5시 36분', commit: 'bc0eb53e3ecc94de504a695bbc5bc47c99e1a7c0', label: '설계 초안 중 그룹 가입 부분',
    start: 58, lines: ['- 공개 그룹은 최대 20명이 참여할 수 있고 전체 관리자는 여러 그룹을 관리할 수 있습니다.'],
  },
].map((revision) => ({
  ...revision,
  url: creatureSource + revision.commit + '/docs/requirements.md#L' + revision.start,
}));

export const bootstrapperReview: Evidence[] = [
  { label: 'GraphQL 삭제 응답 필드', url: script + '#L1059-L1067' },
  { label: '새 보기 3개 확인과 교체 순서', url: script + '#L1130-L1165' },
];

export const bootstrapperDecisions = [
  ['UTF-8 JSON', 'Windows PowerShell 5.1에서 출력 인코딩과 JSON 해석이 어긋나는 문제를 확인했습니다. 필요한 값은 gh --jq로 추출하고 입출력 인코딩을 맞췄습니다.'],
  ['활성 계정과 실행 기록', '실행할 계정은 gh에서 확인합니다. 인증값을 코드에 고정하지 않고 로컬 상태·실행 로그는 Git에서 제외합니다.'],
];

export const bootstrapperArchitecture: Diagram = {
  title: 'Windows GUI에서 GitHub 설정까지',
  kind: 'timeline',
  columns: [
    { label: '입력과 확인', steps: ['VBS로 시작', 'WPF GUI에서 대상 저장소·Project와 활성 계정 확인'] },
    { label: '로컬 구성', steps: ['PowerShell이 템플릿과 Git 작업 관리', '선택 시 Spring Initializr 호출'] },
    { label: 'GitHub 설정', steps: ['gh CLI로 REST·GraphQL 요청', '저장소 정책과 협업 환경 구성'] },
  ],
};

export const bootstrapperNotes: Capture[] = [
  { key: 'bootstrapper-design-notes', size: [1070, 759], extension: 'png', label: '팀 개발 절차의 초기 메모', caption: '환경 준비부터 공동 설계, 공통 개발, 업무 분담까지 팀의 작업 순서를 기록했습니다.' },
];

export const bootstrapperProof: Evidence[] = [
  { label: 'Bootstrapper 사용법과 소스', url: repository },
  { label: 'PowerShell 실행 코드', url: repository + '/blob/main/TeamProjectStarter.ps1' },
  { label: '생성되는 Wiki 템플릿', url: repository + '/tree/main/wiki' },
  { label: '팀 코드 컨벤션 템플릿', url: repository + '/blob/main/templates/convention.md' },
  { label: '초기 공개 버전', url: repository + '/commit/217c0a1' },
  { label: 'Spring Boot 초기화 확장', url: repository + '/commit/045b57e' },
];
