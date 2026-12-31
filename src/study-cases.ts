import type { Diagram } from './casebook';
import type { Evidence } from './content';

export const study = 'https://github.com/heebaek200/study_room_reservation';
export const studySource = study + '/blob/42b3d827d467a3c968c21945e8baf4eaa333a289/';
export const bookingReport = 'https://heebaek200.github.io/study_room_reservation/com.studyroom.reservation.service.ReservationCreateServiceTest/';
const java = studySource + 'src/main/java/com/studyroom/reservation/';

export interface StudyCase {
  project: 'study-room';
  id: 'reservation' | 'refund-state' | 'reservation-ownership';
  title: string;
  outlineTitle: string;
  topic: string;
  evidence: Evidence[];
}

/** 같은 방의 첫 두 요청을 따라가며, 뒤의 요청이 언제 새 예약을 읽는지 보여 준다. */
export const bookingSequence: Diagram = {
  title: '같은 방을 예약하는 요청 A와 B', kind: 'lanes', columns: [
    { label: '먼저 잠근 쪽', steps: ['1번 방을 잠급니다.', '겹치는 예약이 없습니다.', '예약을 저장하고 커밋합니다.'] },
    { label: '기다리던 쪽', steps: ['저도 1번 방을 잠그려고 합니다.', '아직 제 차례가 아닙니다.', '이제 1번 방을 잠급니다.', '조금 전에 저장한 예약이 보입니다.'] },
  ],
};

/** 사례의 제목과 원본은 프로젝트의 글 목록과 상세 페이지에서 함께 사용한다. */
export const studyCases: StudyCase[] = [
  {
    project: 'study-room', id: 'reservation', title: '3초씩 두 번 기다렸는데 3초가 걸렸습니다', outlineTitle: '방을 두 개 잠그는 데 걸린 시간',
    topic: '예약 동시성 제어 · JDBC · MySQL',
    evidence: [
      { label: '예약 동시성 통합 테스트 3건', url: bookingReport + 'index.html' },
      { label: '이용료 조회와 시간 중복 검사', url: java + 'dao/ReservationCreateDAO.java#L18-L69' },
      { label: '한 연결에서 예약을 저장하는 코드', url: java + 'service/ReservationCreateService.java#L39-L93' },
      { label: '예약 생성 PR #33', url: study + '/pull/33' },
    ],
  },
  {
    project: 'study-room', id: 'refund-state', title: '분명히 승인했는데 거절 버튼이 아직 있습니다', outlineTitle: '두 탭에서 환불을 처리하면',
    topic: '환불 중복 처리 방지 · 트랜잭션',
    evidence: [
      { label: '관리자 환불 승인·거절 PR #40', url: study + '/pull/40' },
      { label: '이미 처리한 요청을 만났을 때', url: java + 'service/AdminRefundService.java#L133-L198' },
      { label: '환불 요청을 잠그고 상태를 바꾸는 SQL', url: java + 'dao/AdminRefundDAO.java#L135-L195' },
    ],
  },
  {
    project: 'study-room', id: 'reservation-ownership', title: '제 환불 내역을 조회하려고 했는데 제 회원 번호가 없습니다', outlineTitle: '내 환불 내역의 ‘내’는 어디에',
    topic: '본인 내역 조회 · 세션 · SQL JOIN',
    evidence: [
      { label: '회원 환불 내역 조회 PR #43', url: study + '/pull/43' },
      { label: '세션에서 회원 번호를 가져오는 코드', url: java + 'service/MemberRefundQueryService.java#L36-L60' },
      { label: '예약과 환불을 연결한 SQL', url: java + 'dao/MemberRefundQueryDAO.java#L20-L53' },
      { label: '관리자 승인·거절 PR #40', url: study + '/pull/40' },
      { label: '팀원 · 예약 취소와 환불 요청 생성 PR #42', url: study + '/pull/42' },
      { label: '팀원 · 취소 화면 연동 PR #51', url: study + '/pull/51' },
    ],
  },
];
