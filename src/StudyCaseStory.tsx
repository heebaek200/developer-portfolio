import { Link } from 'react-router-dom';
import { projectDesigns } from './design-evidence';
import { DataTable, DecisionDiagram, Gallery } from './exhibits';
import { bookingSequence, type StudyCase } from './study-cases';
import { BookingTimeline, RefundTabs } from './StudyCaseDemos';
import './study-cases.css';

/** 서로 다른 방을 동시에 잠근 테스트에서 시작해 직접 작성한 예약 SQL까지 따라간다. */
function Reservation() {
  return <>
    <p>스터디룸 하나를 예약하는 데 3초나 걸렸습니다. 상당히 느립니다.</p>
    <p>일부러 그렇게 해 놨습니다. 한쪽에서 데이터베이스에 잠금을 걸었을 때 다른 쪽에서 어떻게 되는지 보려고 테스트할 때는 3초 동안 잠금을 풀지 않도록 했습니다.</p>
    <p>이번에는 한 사람은 1번 방을, 다른 한 사람은 2번 방을 동시에 예약합니다. 두 분 다 오전 10시부터 11시까지 사용하시겠답니다. 각각 3초씩 걸리니 두 분 다 예약을 마치려면 6초쯤 걸릴까요?</p>
    <BookingTimeline />
    <p><strong>3.017초입니다.</strong></p>
    <p>다행입니다. 제가 1번 방을 예약하고 있는데 2번 방을 예약하실 분이 저를 기다리고 계셔야 할 이유가 없으니까요.</p>

    <h2>그런데 왜 시간당 이용료를 조회하고 있을까요?</h2>
    <p>제가 작성한 예약 생성 코드를 보니 JDBC로 트랜잭션을 시작하고 나서 제일 먼저 실행하는 SQL이 이겁니다.</p>
    <pre><code>{`SELECT hourly_rate
  FROM study_room
 WHERE room_id = ?
   FOR UPDATE`}</code></pre>
    <p>얼마를 받아야 할지도 계산해야 하니 이용료가 필요하긴 합니다. 그런데 제가 이걸 제일 먼저 조회한 이유는 마지막 줄의 <code>FOR UPDATE</code>에 있습니다.</p>
    <p>아직 아무도 예약하지 않은 방이라면 예약 테이블을 열어 봐도 잠글 예약이 없습니다. 그래서 이용료를 조회하면서 스터디룸 테이블에 있는 1번 방을 잠갔습니다. 제가 잠금을 풀기 전까지 같은 방을 예약하실 분은 저 SQL에서 기다리게 됩니다.</p>
    <DecisionDiagram diagram={bookingSequence} />
    <p>저는 그사이에 같은 방에 시간이 겹치는 확정 예약이 있는지 확인합니다. 없으면 이용료를 계산하고 예약을 저장한 뒤 커밋합니다. 중간에 문제가 생기면 롤백합니다. 여기까지 같은 JDBC 연결을 사용했습니다.</p>

    <h2>12시에 나가는 사람과 12시에 들어오는 사람</h2>
    <p>오전 10시부터 12시까지 제가 방을 예약했습니다. 다른 분이 11시부터 쓰시겠다고 하면 제가 아직 안 나왔으니 곤란합니다만, 낮 12시부터 쓰시겠다고 하면 아무 문제가 없습니다.</p>
    <pre><code>{`WHERE room_id = ?
  AND status = 'CONFIRMED'
  AND start_time < ?
  AND end_time > ?`}</code></pre>
    <p><code>start_time</code> 옆의 물음표에는 새 예약의 종료 시각을, <code>end_time</code> 옆에는 시작 시각을 넣습니다. 기존 예약의 종료 시각과 다음 예약의 시작 시각이 똑같이 12시라면 마지막 조건이 성립하지 않습니다.</p>
    <p>여기다 등호까지 붙여 놓으면 제가 12시에 방을 비워 드려도 다음 분이 들어오실 수가 없습니다.</p>
    <p>테스트 결과를 보시면 같은 1번 방에 여덟 건을 한꺼번에 신청했을 때는 한 건만 성공했습니다. 오전 10시부터 오후 2시까지 한 시간씩 이어서 쓰겠다고 신청한 네 건은 전부 성공했습니다.</p>
    <p>재미있는 건 그 네 분 중에서 제일 먼저 예약에 성공하신 분은 낮 12시부터 쓰겠다고 하신 분입니다. 방을 예약하는 순서와 방을 쓰는 순서는 아무 관계가 없습니다.</p>

    <h2>그때 결과라도 올려 놓기를 잘했습니다</h2>
    <p>팀원들과 함께 ChatGPT에 요구사항을 입력해 가며 몇 가지 방법을 검토했습니다. 저희는 방을 먼저 잠그는 비관적 잠금을 선택했습니다. 예약 생성 로직은 제가 직접 구현했고 자동 테스트 작성은 AI에 맡겼습니다.</p>
    <p>팀원들도 결과를 보실 수 있게 Gradle 테스트 리포트를 GitHub Pages에 올려 놨습니다. 몇 달 뒤에 제가 이걸 열어 놓고 3초와 6초를 비교하고 있을 줄은 몰랐습니다.</p>
    <p><Link to="/projects/creature#process">다음 팀 프로젝트에서는 구현할 일과 같이 테스트할 일을 어떻게 나눴을까요?</Link></p>
  </>;
}

/** 두 탭에서 보이는 상태가 달라도 먼저 처리한 한 건의 결과가 남는 이유를 설명한다. */
function RefundState() {
  return <>
    <p>저희 프로그램에서는 회원이 스터디룸 예약을 취소하면 자동으로 환불 요청이 생깁니다. 여기까지는 다른 팀원이 구현했고 저는 관리자가 이 요청을 승인하거나 거절하는 부분을 맡았습니다.</p>
    <p>관리자로 로그인해서 환불 내역을 열어 봤습니다. 처리 대기 중인 요청이 한 건 있습니다. 기왕 열어 본 김에 브라우저 탭을 하나 더 열어서 똑같은 화면을 띄워 놨습니다.</p>
    <p>첫 번째 탭에서 환불을 승인하고 두 번째 탭으로 돌아왔습니다. 여기에는 아직 거절 버튼이 있습니다. 한번 눌러 볼까요?</p>
    <RefundTabs />

    <h2>이미 처리된 환불 요청입니다.</h2>
    <p>이미 처리한 환불 요청에는 두 버튼을 다 숨겨 뒀습니다. 그런데 두 번째 탭을 열었을 때는 아직 처리하기 전이었습니다. 제가 다른 탭에서 무슨 짓을 하고 왔는지 이쪽 화면이 어떻게 알겠습니까.</p>
    <p><Link to="/projects/study-room/cases/reservation">예약할 때는 스터디룸을 잠갔습니다.</Link> 이번에는 잠글 데이터를 찾느라 고민할 필요가 없었습니다. 환불 요청이 이미 있으니까요.</p>
    <p>먼저 관리자로 로그인했는지 확인합니다. 그다음 트랜잭션을 시작하고 해당 환불 요청을 <code>FOR UPDATE</code>로 잠가서 지금도 처리 대기 중인지 확인합니다.</p>
    <p>그래서 첫 번째 탭에서 승인한 뒤에 두 번째 탭에서 거절을 눌러도, 서버에서 다시 읽은 환불 요청에는 이미 승인했다고 적혀 있습니다. 이때 돌려 드리는 메시지가 아까 보신 저 문구입니다.</p>
    <p>그런데 코드를 다시 읽어 보니 제가 한 군데 더 적어 놨더군요.</p>
    <pre><code>{`UPDATE refund
   SET status = ?
 WHERE refund_id = ?
   AND status = 'REQUESTED'`}</code></pre>
    <p>Java 코드에서 이미 처리 대기 중인지 확인했습니다. 그런데 SQL에도 또 적어 놨습니다.</p>
    <p>나중에 제가 작성한 프로그램이 어떻게 수정될지는 저도 모르겠습니다만, 적어도 이 SQL로는 이미 승인한 환불을 거절할 수 없습니다.</p>
    <p>실제로 변경된 행이 한 건일 때만 커밋하고, 한 건이 아니거나 도중에 오류가 발생하면 롤백하도록 했습니다.</p>

    <h2>그럼 돈은 언제 들어오나요?</h2>
    <p>이번에는 JDBC를 학습하기 위한 프로젝트였습니다. 저희 프로그램에서는 관리자가 환불 요청을 승인하거나 거절하고 회원이 그 결과를 확인하는 데까지 구현했습니다.</p>
    <p>다음 팀 프로젝트에서는 결제 대행사를 연동했습니다. 그랬더니 이번에는 <Link to="/projects/creature/cases/payment">제가 환불을 승인했는데 결제 대행사에서 대답을 안 해 줍니다.</Link></p>
  </>;
}

/** 예시 번호와 당시 권한표를 따라 회원 세션과 예약 소유권을 연결한다. */
function MyRefunds() {
  const [, permission] = projectDesigns['study-room'].documents;
  return <>
    <p>제가 담당한 기능 중에 ‘내 환불 내역’이라는 것이 있었습니다. 로그인한 회원의 번호로 환불 테이블을 조회하면 되겠거니 하고 설계서를 열어 봤습니다.</p>
    <DataTable headings={['컬럼', '내용']} rows={[
      ['refund_id', '환불 번호'],
      ['reservation_id', '예약 번호'],
      ['status', '환불 처리 상태'],
    ]} />
    <p>회원 번호가 없습니다. 그렇다고 설계하신 분한테 왜 회원 번호를 안 넣었냐고 따질 수도 없습니다. 저도 같이 설계했습니다.</p>

    <h2>제가 환불을 신청한 게 맞기는 한가요?</h2>
    <p>가만히 생각해 보니 저는 환불 신청 버튼을 누른 적이 없습니다. 예약을 취소했을 뿐입니다. 제가 취소하면 다른 팀원이 구현해 주신 기능에서 그 예약 번호로 환불 요청을 만들어 줍니다.</p>
    <DecisionDiagram diagram={{ title: '가령 제 회원 번호가 1번이라면', kind: 'timeline', columns: [
      { label: '로그인한 회원', steps: ['회원 번호 1번'] },
      { label: '제가 한 예약', steps: ['회원 번호 1번', '예약 번호 25번'] },
      { label: '제 환불 내역', steps: ['예약 번호 25번', '환불 번호 7번'] },
    ] }} />
    <p>7번 환불 요청에는 25번 예약을 취소했다고 적혀 있고, 25번 예약에는 1번 회원이 예약했다고 적혀 있습니다.</p>
    <pre><code>{`  FROM refund
 INNER JOIN reservation
         ON reservation.reservation_id
          = refund.reservation_id
 WHERE reservation.user_id = ?`}</code></pre>
    <h2>저 물음표에는 몇 번을 넣을까요?</h2>
    <p>저도 제 회원 번호는 모릅니다. 회원가입할 때 이름이랑 이메일 주소, 비밀번호를 입력했던 건 기억이 납니다만, 데이터베이스에서 저를 몇 번으로 등록했는지까지는 모르지요.</p>
    <pre><code>{`LoginSession session = authService
        .requireLogin(sessionId);`}</code></pre>
    <p>그래서 조회할 때 회원 번호를 따로 입력받지 않습니다. 서버에서 일반 회원으로 로그인한 걸 확인하고 세션에 들어 있는 회원 번호를 꺼내 저 물음표 자리에 넣었습니다.</p>
    <pre><code>{`long userId = session.getUserId();

return memberRefundQueryDAO
        .findByUserId(userId);`}</code></pre>

    <h2>그러면 관리자는요?</h2>
    <p>관리자로 로그인해서 ‘내 환불 내역’을 조회하면 제가 이렇게 적어 놓은 안내가 나옵니다.</p>
    <blockquote>일반 회원만 본인 환불 내역을 조회할 수 있습니다.</blockquote>
    <Gallery items={[{ ...permission, caption: '‘내 환불 내역 조회’와 ‘전체 환불 요청 조회’의 관리자 칸을 한번 봐 주시기 바랍니다.' }]} kind="design" />
    <p>관리자는 관리자용 환불 관리 화면에서 전체 환불 내역을 조회하도록 만들었습니다. 전체 회원의 환불 내역을 볼 수 있는 사람이 정작 자기 환불 내역은 못 보는 셈입니다.</p>
    <p>생각해 보니 저희 프로그램에서는 관리자가 스터디룸을 예약할 수도 없습니다. 예약을 못 했으니 환불받을 일도 없겠군요.</p>
  </>;
}

const stories = { reservation: Reservation, 'refund-state': RefundState, 'reservation-ownership': MyRefunds };

/** 기존 사례 주소에 해당하는 이야기와 시연만 연다. */
export function StudyCaseStory({ item }: { item: StudyCase }) {
  const Story = stories[item.id];
  return <Story />;
}
