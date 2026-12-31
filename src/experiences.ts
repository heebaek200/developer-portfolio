import type { Diagram } from './casebook';

/** 현업 개발의 네 편을 한 자리에서 읽거나 각 글의 기존 주소로 열 수 있게 한다. */
const professionalStories = [
  {
    id: 'metadata-core', subject: '운송·창고 SaaS · FuelPHP 공통 코어',
    title: '화면 만드는 게 귀찮아서 화면을 하나 더 만들었습니다',
    summary: '운송·창고 SaaS에서 화면과 서버가 같은 입력 규칙을 쓰게 했습니다. 그러고 나니 이번에는 메타테이블을 수정하는 일이 남았습니다.',
  },
  {
    id: 'tenant-boundary', subject: '운송·창고 SaaS · Laravel과 고객사별 데이터 조회',
    title: '‘우리 회사 것만 보여 주세요’는 누가 입력할까요?',
    summary: '배차일과 품목은 화면마다 달랐습니다. 어느 회사의 자료를 보여 줄지는 매번 확인해야 했습니다.',
  },
  {
    id: 'lunch-order', subject: '사내 시스템 · Android 타임카드와 도시락 주문',
    title: '저도 이걸로 도시락을 시켜 먹었습니다',
    summary: '출근하면서 타임카드에 체크한 도시락 한 개가 오전 10시에 팩스로 어떻게 전달됐는지에 관한 이야기입니다.',
  },
  {
    id: 'legacy', subject: 'Excel 출력 · Python으로 작성된 CSV 처리 프로그램',
    title: '일주일이면 된다고 해 버렸습니다',
    summary: '담당자가 퇴사하고 제게 넘어온 Python 프로그램을 동료들도 고칠 수 있게 PHP로 다시 만들었습니다.',
  },
] as const;

/** 영상 편집과 채널 운영에 관한 세 편의 제목은 전체 목록과 단독 글에서도 함께 쓴다. */
const productStories = [
  {
    id: 'channel-discovery', subject: '소재를 고르는 일 · 제목과 썸네일',
    title: '아침 6시부터 남의 유튜브를 보고 있었습니다',
    summary: '아침 6시와 밤 10시, 구독한 채널 약 200개를 훑어보다 저도 모르게 마우스가 가는 영상이 있으면 그 이유를 생각해 봤습니다.',
  },
  {
    id: 'production-discovery', subject: '라이브 방송 편집 · Python, Google Sheets, SQLite',
    title: '‘ㅋㅋㅋ’를 찾으러 GitHub에 들어갔습니다',
    summary: '공개된 Python 프로그램으로 채팅에서 사람들이 웃은 시간대부터 찾았습니다. 그런데 왜 웃었는지는 영상을 봐야 알겠더군요.',
  },
  {
    id: 'resource-allocation', subject: '영상 기획과 편집 · After Effects',
    title: '그럼 그다음부터는 편집을 대충 했을까요?',
    summary: '2주 동안 편집한 영상의 조회수가 망했습니다. 그 뒤에 만든 하이라이트 영상에는 오히려 편집에 더 힘을 줬습니다.',
  },
] as const;

export const experiences = [
  {
    id: 'professional', title: '현업 개발', byline: '일본 · 업무 시스템 개발 6년 6개월',
    summary: '일본에서 운송·창고 SaaS와 제조업 사내 시스템을 개발할 때 이야기입니다.',
    items: professionalStories,
  },
  {
    id: 'product-data', title: '제품·데이터', byline: '유튜브 채널 운영과 영상 편집 · 2021.01–2026.06',
    summary: '제 유튜브 채널을 운영하면서 다른 채널의 영상 편집도 맡았습니다. 그때 제가 제일 갖고 싶었던 게 소위 말하는 ‘감’이었습니다.',
    items: productStories,
  },
] as const;

export type ExperienceGroup = typeof experiences[number];
export type ExperienceStory = ExperienceGroup['items'][number];

export const experienceDiagrams: Record<string, Diagram> = {
  'metadata-core': { title: '공통 메서드를 고쳤는데 한 곳에서만 그대로였습니다', kind: 'comparison', columns: [
    { label: '그대로 상속한 고객사', steps: ['공통 메서드를 호출', '수정한 코드가 실행됨'] },
    { label: '오버라이딩한 고객사', steps: ['고객사 전용 메서드를 호출', '기존 코드가 그대로 실행됨'] },
  ] },
  'lunch-order': { title: '제가 출근하면서 신청한 도시락 한 개가 팩스에 실리기까지', kind: 'timeline', columns: [
    { label: '타임카드 · Android', steps: ['출근할 때 신청', '오전 10시 전까지 취소'] },
    { label: '서버 · PHP와 PostgreSQL', steps: ['신청 내역을 모아 집계', '옆 태블릿에 현황 표시'] },
    { label: '오전 10시 · 배치', steps: ['당일 주문 수량 확정', '업체에 팩스 전송'] },
  ] },
};
