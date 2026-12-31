import { Link } from 'react-router-dom';
import { bootstrapperReview } from './bootstrapper';
import { teamSkillEvidence } from './casebook';
import { EvidenceLinks } from './exhibits';
import { stockflowSkillEvidence } from './stockflow';
import { ymsSkillEvidence, ymsSync } from './yms';
import './skills-story.css';

/** 브라우저가 패널을 여닫고, 나사의 위치와 회전은 CSS가 열린 상태에 맞춰 바꾼다. */
function ScrewPanel() {
  return <details className="screw-panel">
    <summary>
      <span className="screw-socket" aria-hidden="true"><span className="screw-head" /></span>
      <span className="screw-loosen">나사 풀기</span>
      <span className="screw-tighten">다시 조이기</span>
    </summary>
    <div>
      <p>당시에는 아직 수업에서 JavaScript를 배우기 전이었습니다. 그래서 전원이 켜졌다, 꺼졌다 하는 상태만 JavaScript로 바꾸고 화면 전환이나 애니메이션은 가급적 CSS로 처리했습니다.</p>
      <p>그럼 방금 이 나사를 푸는 데는 JavaScript를 몇 줄이나 썼을까요?</p>
      <p><strong>한 줄도 안 썼습니다.</strong></p>
      <p>열고 닫는 건 HTML의 <code>&lt;details&gt;</code>와 <code>&lt;summary&gt;</code>가 알아서 해 주니 저는 CSS로 나사만 돌려 주면 됩니다.</p>
    </div>
  </details>;
}

/** 같은 언어를 쓴 두 작업에서 직접 작성한 코드와 AI에 맡기고 확인한 일을 구분한다. */
function JavaExamples() {
  return <section className="java-examples">
    <h2 id="java" tabIndex={-1}>Java로 예약과 정산을 만들 때 제가 맡은 일</h2>
    <section>
      <h3><Link to="/projects/study-room/cases/reservation">스터디룸 예약</Link> <span>Java · JDBC · MySQL</span></h3>
      <p>스터디룸에서는 예약 기능을 맡았습니다. JDBC로 트랜잭션을 시작해서 방 하나를 잠그고, 시간이 겹치는 예약이 있는지 확인하고, 예약을 저장하는 데까지 제가 직접 코드를 작성했습니다.</p>
      <p>자동 테스트는 AI에 부탁했습니다. 같은 방, 같은 시간으로 예약 요청을 여덟 건 한꺼번에 보냈더니 한 건만 성공하더군요. 그 결과를 팀원들과 공유했습니다.</p>
      <EvidenceLinks items={teamSkillEvidence.reservation} />
    </section>
    <section>
      <h3><Link to="/projects/yms/cases/settlement">YMS 정산</Link> <span>Java · Spring Boot · Spring Data JPA · MySQL</span></h3>
      <p>YMS에서는 제가 먼저 정산 조건을 정했습니다. 가령 편집비가 22만 원인 걸 보고 확정 버튼을 눌렀으면, 제가 확정한 금액도 22만 원이어야 합니다.</p>
      <p>그사이에 작업 내역이나 완료 시각, 금액이 달라졌으면 정산을 멈추고 다시 계산하도록 했습니다. 정산을 확정하고 지급 내역을 남기는 코드는 AI에 맡겼습니다.</p>
      <p>제 PC에 MySQL을 연결해 놓고 정산 확정과 지급 완료를 한 번씩 더 요청해 봤습니다. 지급 내역은 한 건만 남았습니다.</p>
      <EvidenceLinks items={ymsSkillEvidence.settlement}>
        <li><Link to="/projects/yms#review">AI가 작성한 코드를 검토한 과정</Link></li>
      </EvidenceLinks>
    </section>
  </section>;
}

/** 펼치기 전에도 기술명을 훑을 수 있게 두고 경험 바로 아래에 구현과 검증 자료를 짝지어 둔다. */
function SkillIndex() {
  return <section className="skill-index">
    <h2 id="technologies" tabIndex={-1}>어디에 써 봤느냐 하면</h2>
    <details>
      <summary>PHP · FuelPHP · Laravel · jQuery · PostgreSQL</summary>
      <p>일본에서 운송·창고 관리 프로그램을 만들 때는 테이블만 수십 개였습니다. 그때는 FuelPHP로 필수 입력 여부나 자릿수를 한 번만 정해 놓으면 입력 화면과 서버에서 같이 쓰도록 공통 코어를 만들었습니다. 나중에는 <Link to="/experiences/metadata-core">협력사에서 직접 설정을 바꿀 수 있는 도구</Link>도 만들었습니다.</p>
      <p>화면에서는 jQuery를 주로 썼고, 조회할 때는 PostgreSQL에서 테이블 여러 개를 JOIN하거나 서브쿼리를 작성하는 일이 많았습니다. 차세대 제품에서는 제가 Laravel로 공통 코어를 다시 만들고 <Link to="/experiences/tenant-boundary">고객사별 조회 조건</Link>은 팀과 함께 공통화했습니다.</p>
    </details>
    <details>
      <summary>JavaScript · React · TypeScript · Vite · WebSocket · STOMP</summary>
      <p>StockFlow에서 React와 JavaScript로 월별 발주 추세와 발주 추천 이력을 만들었습니다. 그런데 품목을 삭제하고 나니 지난달에 몇 개를 발주했는지까지 안 보이더군요. 발주 내역이 유효하면 계속 조회할 수 있도록 고쳤습니다.</p>
      <EvidenceLinks items={stockflowSkillEvidence.orders} />
      <p>React와 TypeScript는 기존 코드와 문서를 참고해 가며 씁니다. YMS에서 A 팀을 보다가 B 팀으로 옮겼는데 A 팀 자료가 한 발 늦게 도착하면 어떻게 될까요? 화면에는 B 팀이라고 적혀 있는데 내용은 A 팀 것이 됩니다.</p>
      <p>그래서 팀을 옮기기 전에 보낸 요청의 응답은 무시하도록 했습니다. 브라우저 탭을 두 개 열어 놓고 한쪽에서 계정을 바꿔 보기도 했습니다.</p>
      <EvidenceLinks items={ymsSkillEvidence.workspace} />
      <p>채팅은 연결이 끊겼다가 다시 붙으면 그동안 못 받은 메시지가 있습니다. STOMP 구독이 준비된 다음에 REST API로 대화 이력을 한 번 더 읽어 옵니다.</p>
      <EvidenceLinks items={ymsSkillEvidence.chat} />
    </details>
    <details>
      <summary>Spring Security · JWT · Redis</summary>
      <p>StockFlow의 시연 서버는 두 대였습니다. 점주가 점원의 조회 권한을 없앴는데 어느 서버에 접속하느냐에 따라 조회가 됐다 안 됐다 하면 곤란합니다.</p>
      <p>공통 인증을 구현하면서 두 서버가 Redis로 로그인 상태를 공유하도록 했습니다. 권한을 회수하고 나니 양쪽 서버가 다 그다음 요청부터 접근을 차단했습니다.</p>
      <EvidenceLinks items={stockflowSkillEvidence.auth}>
        <li><Link to="/projects/stockflow#decisions">서버 두 대에서 로그인 상태를 공유한 이유</Link></li>
      </EvidenceLinks>
    </details>
    <details>
      <summary>YouTube Data API · Google OIDC</summary>
      <p>YMS에서 영상 조회 수며 좋아요 수며 댓글 수는 YouTube Data API로 가져옵니다. 똑같은 영상을 두 사람이 동시에 갱신하면 YouTube에도 두 번 물어봐야 할까요?</p>
      <p>한 번만 물어보면 됩니다. 다만 답을 기다리는 동안 한 사람이 팀을 나갈 수도 있습니다. AI가 작성한 코드를 보다가 조회 결과만 같이 쓰고 저장 직전에는 각자 권한을 다시 확인하도록 수정과 테스트 추가를 요청했습니다.</p>
      <EvidenceLinks items={ymsSync} />
      <p>이메일로 가입해서 잘 쓰고 있던 사람이 Google로 로그인했다고 해서 그동안 해 놓은 작업이 하나도 안 보이면 곤란하겠죠. 기존 계정에 Google 계정을 연결하고 다시 로그인해 봤습니다.</p>
      <EvidenceLinks items={ymsSkillEvidence.google} />
    </details>
    <details>
      <summary>Spring Boot · 스케줄러</summary>
      <p>사진 300장을 지워야 하는데 앞의 100장이 계속 지워지지 않습니다. 매번 앞에서부터 다시 시도하면 101번째 사진은 언제 지워질까요?</p>
      <p>‘다 같이 키우는 생명체’에서는 새로 지울 사진과 다시 시도할 사진을 번갈아 처리하도록 순서를 정하고 테스트 결과를 확인했습니다. 앞의 100건이 계속 실패하는 동안에도 뒤의 200건은 처리됐습니다.</p>
      <EvidenceLinks items={teamSkillEvidence.photos}>
        <li><Link to="/projects/creature/cases/photo-retention">사진 정리와 재시도 순서</Link></li>
      </EvidenceLinks>
    </details>
    <details>
      <summary>AWS EC2 · Docker Compose · GitHub Actions · GHCR · Flyway</summary>
      <p>YMS에서는 웹과 API를 같이 배포했습니다. 백업 파일이 생기는 것까지 보고 나니 이걸로 정말 복구가 되는지 궁금하더군요. MySQL 백업을 별도 DB에 복원하고 같은 이미지로 서버를 띄워서 Flyway의 변경 이력과 서버 상태를 확인했습니다.</p>
      <EvidenceLinks items={ymsSkillEvidence.deploy}>
        <li><Link to="/projects/yms#verification">YMS 배포와 환경별 검증 기록</Link></li>
      </EvidenceLinks>
      <p>StockFlow에서는 <Link to="/projects/stockflow/cases/rollout">시연 서버를 한 대씩 교체했습니다.</Link> 새 버전이 제대로 안 뜨면 이전 버전으로 돌아가는지, 그동안 로그인은 풀리지 않는지도 시험했습니다.</p>
      <EvidenceLinks items={stockflowSkillEvidence.deploy} />
    </details>
    <details>
      <summary>Git · GitHub Issues · Projects · PR · GitHub CLI · PowerShell</summary>
      <p>팀원들과 GitHub Issues로 일을 나누고, Projects에서 진행 상황을 확인하고, PR이 올라오면 코드를 리뷰했습니다. ‘다 같이 키우는 생명체’에서는 화면 담당자가 서버를 기다리지 않고 작업할 수 있게 <Link to="/productivity/execution-contract">같이 쓸 코드와 연동 예제</Link>도 미리 만들어 뒀습니다.</p>
      <p>저장소와 Wiki, 칸반 보드는 <Link to="/projects/bootstrapper#setup">GitHub Project Bootstrapper</Link>로 만들었습니다. 제가 설정할 항목과 순서를 정하고 PowerShell 코드는 Codex에 맡겼습니다. 제 GitHub 계정으로 실행해 가며 그 순서대로 만들어지는지 확인했습니다.</p>
      <EvidenceLinks items={bootstrapperReview}>
        <li><Link to="/projects/bootstrapper#review">기존 보기를 지우는 순서를 뒤집은 이유</Link></li>
      </EvidenceLinks>
    </details>
    <details>
      <summary>일본어 · Excel · Google Sheets · SQLite · Premiere Pro · After Effects · Photoshop</summary>
      <p>일본에서는 일본어로 회의하고 업무 문서를 작성했습니다. 신입 사원들에게 프로그래밍을 가르치기도 했습니다. 업무 자료를 집계할 때는 Excel을 썼고 기존 VBA 매크로도 손봤습니다.</p>
      <p>귀국해서는 Premiere Pro로 영상을 편집하고 After Effects로 효과를 넣고 Photoshop으로 썸네일을 만들었습니다. 채널을 운영하면서 모은 자료는 Google Sheets에 정리했습니다.</p>
      <p>그러다 자료를 이리저리 옮겨 가며 비교하기가 번거로울 때는 SQLite에 테이블을 나눠서 넣고 JOIN을 걸어 봤습니다. 그러고 보니 영상 편집을 하면서도 SQL은 쓰고 있었군요.</p>
    </details>
  </section>;
}

/** CSS 실습에서 시작해 직접 구현한 범위와 기술별 경험으로 이어진다. */
export function Skills() {
  return <article className="skills-story">
    <header>
      <div className="eyebrow">Skills</div>
      <h1>제일 자신 있는 기술이요?</h1>
      <p>요즘 주로 사용하는 언어는 <strong>Java, JavaScript, SQL</strong>입니다. 일본에서 업무 시스템을 개발할 때는 주로 PHP를 사용했습니다.</p>
      <nav className="section-jump" aria-label="기술별 경험 바로가기">
        <Link to="/skills#java">Java · 직접 구현한 범위</Link>
        <Link to="/skills#technologies">다른 기술별 사례</Link>
      </nav>
      <p>그런데 이렇게 적어 놓고 보니 정작 제가 제일 자신 있는 게 빠졌습니다.</p>
      <p className="skills-answer"><strong>CSS입니다.</strong></p>
      <p>학원에서 세 명이 사흘 동안 HTML과 CSS로 포트폴리오를 만든 적이 있습니다. 전원을 켜면 화면이 바뀌고, 스위치를 누르면 프로필이 바뀌고, 잠겨 있던 패널이 열립니다.</p>
      <p>여기까지는 그렇다 치고, 나사까지 풀 수 있게 해 놨습니다.</p>
      <ScrewPanel />
      <p>물론 매번 나사를 달고 다니지는 않습니다. 평소에는 Flexbox와 Grid로 화면을 잡습니다. YMS에서는 화면 폭에 맞춰 달력과 정산표의 배치가 바뀌도록 했습니다.</p>
    </header>
    <JavaExamples />
    <SkillIndex />
  </article>;
}
