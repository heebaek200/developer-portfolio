/** README 원본과 웹 재생본은 동일한 파일명으로 대응시킨다. */
export const scenarioSource = 'https://github.com/heebaek200/stockflow/blob/b311db6ab24a80ed1e897dbca449e1756977ec08/docs/assets/scenarios/';
export const demoPath = './evidence/stockflow/demos/';

interface Scene {
  id: string;
  title: string;
  description: string;
  seconds: number;
}

export interface Film extends Scene {
  chapters?: [start: number, label: string][];
  hasGif: boolean;
}

/** 1080p 원본의 챕터 시작 시각을 초 단위로 유지한다. */
export const highlights: Film[] = [
  {
    id: 'stockflow-demo', title: '전체 요약', seconds: 48, hasGif: false,
    description: '점주가 쿠키 24개를 주문했는데 12개만 도착했습니다. 점원이 실제로 받은 수량을 기록하고, 마감 때 남은 재고와 미도착 수량을 다음 근무자에게 전합니다.',
    chapters: [[0, '판매 순위'], [7.05, '발주 추천'], [13.85, '발주와 입고'], [22.7, '판매와 마감'], [36, '인수인계']],
  },
  {
    id: 'stockflow-walkthrough', title: '매장 운영', seconds: 238, hasGif: true,
    description: '점주와 점원이 각자 어떤 화면을 쓰는지 한글 자막으로 따라갑니다. 다음 근무자가 미도착한 쿠키 12개를 인계받는 과정까지 담았습니다.',
    chapters: [[0, '점포 선택'], [18, '신규점 추천'], [38, '본점 추천'], [55, '발주'], [85, '실입고'], [105, '판매'],
      [127, '폐기'], [143, '마감 실사'], [158, '부족 알림'], [167, '변동 이력'], [182, '인수인계'], [212, '다음 근무자의 댓글']],
  },
  {
    id: 'stockflow-workflow-details', title: '업무별 기능', seconds: 96, hasGif: true,
    description: '판매량 비교부터 발주서 작성, 입고 정정, 폐기까지 실제 화면으로 보여 줍니다. 재고가 충분할 때와 추천 근거가 부족할 때의 차이도 자막으로 설명합니다.',
    chapters: [[0, '순판매량'], [12, '추가 발주 0개'], [20, '산출 불가'], [28, '발주 초안'], [47, '품목 검색'],
      [62, '입고 조회'], [68, '정정 권한'], [78, '폐기 경고']],
  },
];

export const clips: Film[] = [
  {
    id: 'store-dashboard', title: '점포 선택과 판매 순위', seconds: 15.3, hasGif: true,
    description: '3D 화면에서 전포 로스터리를 선택합니다. 판매 1위인 버터 쿠키의 순판매량은 654개, 현재고는 119개입니다.',
  },
  {
    id: 'recommendation-compare', title: '두 매장의 발주량 비교', seconds: 20, hasGif: true,
    description: '같은 원두 7일 치를 계산했습니다. 신규점은 가상 상권 자료로 41,700g, 본점은 매장 소비 기록으로 7,800g을 추천합니다.',
  },
  {
    id: 'cookie-order-receipt', title: '주문 24개와 입고 12개', seconds: 39, hasGif: true,
    description: '점주가 쿠키 24개를 발주해도 재고는 8개입니다. 점원이 먼저 도착한 12개를 등록하자 20개로 늘어납니다.',
  },
  {
    id: 'cookie-mobile-shift', title: '모바일 판매와 마감 실사', seconds: 51, hasGif: true,
    description: '점원이 쿠키 3개를 팔고 1개를 폐기한 뒤 마감 실사를 합니다. 장부에 남은 16개를 실제로 센 15개에 맞춥니다.',
  },
  {
    id: 'cookie-alert-handover', title: '부족 알림과 인수인계', seconds: 66, hasGif: true,
    description: '점주는 부족 알림에서 재고가 줄어든 이유를 확인합니다. 마감 점원과 다음 근무자는 게시글과 댓글로 미도착 물량 12개를 인계합니다.',
  },
  {
    id: 'monthly-sales-detail', title: '전년 동월 순판매량 비교', seconds: 18, hasGif: true,
    description: '매출 차트를 버터 쿠키의 순판매량으로 바꿉니다. 11월 판매량 731개와 전년 동월 733개를 비교합니다.',
  },
  {
    id: 'recommendation-zero-vs-unavailable', title: '추가 발주 0개와 산출 불가', seconds: 22, hasGif: true,
    description: '컵은 959개가 남아 14일 치를 충당합니다. 말차 파우더는 매장 기록과 상권 자료가 부족해 수량을 제시하지 않습니다.',
  },
  {
    id: 'recommendation-order-draft', title: '발주 초안 수정과 초기화', seconds: 25, hasGif: true,
    description: '추천량 7,800g을 초안에서 7,500g으로 고쳤습니다. 저장 전에 초기화하면 기존 발주 이력 30건은 그대로입니다.',
  },
  {
    id: 'order-item-filter', title: '여러 품목 중 우유만 조회', seconds: 20, hasGif: true,
    description: '우유만 표시하면 목록에 4,022mL가 보입니다. 발주서를 열면 함께 주문한 원두와 시럽도 남아 있습니다.',
  },
  {
    id: 'receipt-permissions', title: '점원별 입고 정정 권한', seconds: 19, hasGif: true,
    description: '두 점원 모두 입고 수량 12개를 확인할 수 있습니다. 정정 권한이 있는 점원만 수량과 사유를 입력할 수 있습니다.',
  },
  {
    id: 'disposal-warning', title: '재고 초과와 대량 폐기 경고', seconds: 24, hasGif: true,
    description: '쿠키가 15개일 때 16개 폐기는 막고, 8개 폐기는 53.3% 감소 경고를 표시합니다. 1개로 고치면 예상 재고는 14개입니다.',
  },
];

export const gifStories: Scene[] = [
  {
    id: 'order-guide', title: '원두는 몇 g, 컵은 몇 개 주문할까?', seconds: 16,
    description: '두 매장의 원두 발주량과 컵의 추가 주문 0개, 말차의 산출 불가를 비교합니다.',
  },
  {
    id: 'cookie-shift', title: '쿠키 24개를 주문하고 15개로 마감한 이유', seconds: 32,
    description: '실입고부터 판매, 폐기와 마감까지 재고 변화를 여덟 장면으로 보여 줍니다.',
  },
];
