import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dossiers } from './casebook';
import { bookingSequence, studyCases } from './study-cases';
import type { Project } from './content';
import { projectDesigns } from './design-evidence';
import { DataTable, DecisionDiagram, EvidenceLinks, Gallery, mediaPath } from './exhibits';
import { ProjectCaseList } from './guides';
import { studyWork } from './practice';
import keySketch from './study-key.webp';
import './study-story.css';

const dossier = dossiers['study-room'];
const design = projectDesigns['study-room'];
const [, permission] = design.documents;
const [login, rooms, reservation, admin] = dossier.captures;
const [roadmap] = dossier.records;
const [report, crossTest, board] = dossier.qaLinks;
const [concurrency] = studyCases;

/** 첫날 정한 환불 규칙 한 줄을 권한표와 실제 세 사람의 작업 기록에서 찾아본다. */
function TeamDesign() {
  return <>
    <section>
      <h2 id="design" tabIndex={-1}>다른 조가 코드를 짤 때,<br /> 우리 조는 설계서를 만들었습니다</h2>
      <p>프로젝트 첫날 제가 블로그에 쓴 글의 제목입니다.</p>
      <p>회원이 원하는 시간에 스터디룸을 예약하고, 관리자는 스터디룸과 전체 예약·환불 내역을 관리하는 전형적인 CRUD 프로젝트입니다.</p>
      <Gallery items={[{ ...rooms, caption: '제일 위에 있는 게 바로 그 1번 방입니다.' }]} />
      <p>주제만 들으면 세 사람이 생각하는 프로그램이 다 거기서 거기일 것 같습니다. 그런데 제가 그날 블로그에 적어 놓은 질문 중에 이런 게 있습니다.</p>
      <blockquote>예약을 취소하면 환불 요청도 생성되는가?</blockquote>
      <p>한 사람은 취소 버튼을 누르면 환불 요청까지 만들어지는 걸로 생각하고, 다른 한 사람은 회원이 따로 환불 신청을 하는 걸로 생각했다고 가정해 보겠습니다.</p>
      <p>두 사람 다 맡은 기능을 아주 잘 구현했습니다. 그럼 회원은 취소 버튼을 누르고 나서 환불 신청을 한 번 더 해야 할까요?</p>
      <p>제가 과거 현업에서 경험했던 프로젝트에서도 어려웠던 것은 여러 사람이 같은 기준으로 시스템을 변경하는 일이었습니다. 개발을 다시 배우는 지금, 그 과정도 다시 연습해 보고 싶었습니다.</p>
      <p>처음 생각한 설계 문서가 열세 개였습니다. 다만 저희는 세 명이 짧은 시간 동안 JDBC를 가지고 스터디룸 예약 프로그램을 만들어야 했습니다. 문서를 만드는 데 시간을 다 써 버리면 정작 프로그램은 언제 만듭니까?</p>
      <p>우선 다섯 가지로 줄였습니다. 예약 상태가 언제 바뀌는지, 어디까지 한꺼번에 처리할지는 관련 문서에 같이 적기로 했습니다.</p>
      <details>
        <summary id="design-documents">그렇게 줄인 설계서가 나중에는 몇 개가 됐을까요?</summary>
        <p>처음에는 요구사항, 권한표, 데이터베이스 설계, 사용자 시나리오와 업무 규칙, 작업 분담까지 다섯 가지였습니다. 여기에 화면 설계서와 클래스 다이어그램이 더해졌습니다.</p>
        <Gallery items={[design.index]} kind="design-index" />
        <Gallery items={design.documents} kind="design" />
        <DecisionDiagram diagram={design.trace} />
        <EvidenceLinks items={design.links} />
      </details>
    </section>

    <section>
      <h2 id="process" tabIndex={-1}>설계서에는 ‘자동’이라고 적어 놨습니다</h2>
      <p>아까 질문에 대한 저희 조의 답입니다.</p>
      <figure className="study-rule">
        <a href={permission.source}>
          <img loading="lazy" src={mediaPath(permission.key, permission.extension)}
            width={permission.size?.[0]} height={permission.size?.[1]} alt="권한별 기능 매트릭스에서 예약 취소 시 환불 요청 생성 항목의 회원 칸에 적힌 ‘자동’" />
        </a>
        <figcaption>회원이 예약을 취소하면 환불 요청도 같이 만들어집니다.</figcaption>
      </figure>
      <p>물론 만드는 사람 입장에서야 저절로 되는 게 뭐가 있겠습니까.</p>
      <p>당시 <a href={board.url}>스터디룸 Projects 보드</a>에 등록한 이슈들을 한번 보겠습니다.</p>
      <Gallery items={[{ ...roadmap, caption: '8번, 7번, 9번 이슈 끝에 붙어 있는 얼굴이 다 다릅니다.' }]} kind="records" />
      <p>예약을 만드는 사람, 그 예약을 조회하는 사람, 그걸 다시 취소하는 사람이 다 달랐습니다. 저희 조 세 명이 여기 다 나옵니다.</p>
      <p>제가 <a href={studyWork.create}>예약을 만들었습니다.</a> 다른 팀원이 그 예약을 <a href={studyWork.list}>목록에 보여 주고</a>, 또 다른 팀원이 <a href={studyWork.cancel}>취소와 동시에 환불 요청을 만들어 줍니다.</a> 그럼 다시 제가 그 요청을 받아 관리자 화면에서 <a href={studyWork.refund}>승인하거나 거절</a>할 수 있도록 했습니다. 여기까지가 저희 프로그램 안에서 처리하는 환불 업무입니다.</p>
      <p>그런데 제가 <Link to="/projects/study-room/cases/refund-state">조금 전에 승인한 환불을 다른 탭에서 거절하면</Link> 어떻게 될까요? 회원이 <Link to="/projects/study-room/cases/reservation-ownership">자기 환불 내역을 조회할 때</Link>는 이 중에서 어느 게 본인 것인지 어떻게 알 수 있을까요?</p>
      <p>처음에는 콘솔에서 결과를 확인하면 되겠거니 했는데, 기왕 만드는 김에 HTML로 화면도 만들었습니다.</p>
      <Gallery items={[login, admin]} />
      <p className="meta">테스트 계정과 예시 데이터를 사용한 화면입니다.</p>
      <p>혼자 <Link to="/projects/yms">YMS</Link>를 만들 때도 이슈를 등록하고 브랜치를 만들고 Pull Request를 올렸습니다. 이번에는 제가 올린 Pull Request를 다른 분이 읽어 줍니다. 제가 만든 예약을 다른 분이 직접 <a href={crossTest.url}>취소도 해 봅니다.</a></p>
      <p>조장을 맡은 제가 처음에 한 일은 이슈를 하나 골라서 브랜치를 만들고 Pull Request를 올리는 과정을 팀원들 앞에서 한번 해 보는 것이었습니다. 이슈마다 어떤 작업이 먼저 끝나야 하는지, 어디까지 하면 그 일을 마친 걸로 볼지도 적어 뒀습니다.</p>
      <p>그래도 공통 파일에서 충돌이 나기도 하고 잘못 병합한 코드를 되돌렸다가 다시 적용하기도 했습니다. Discord에서 한번 설명한 내용은 다음 사람이 다시 찾아볼 수 있게 <a href={studyWork.workflow}>Wiki에 남겨 뒀습니다.</a></p>
      <p>나중에는 팀원들이 보드를 보고 다음에 할 일을 직접 고르셨습니다. 그런데 다음 팀 프로젝트를 하려면 저는 또 보드와 Wiki부터 만들어야겠더군요. 그래서 <Link to="/projects/bootstrapper">이것도 프로그램으로 만들었습니다.</Link></p>
    </section>
  </>;
}

/** 원본 리포트의 예약 날짜를 선택한다. 인쇄본에는 세 날짜의 기록을 모두 남긴다. */
function BookingResults() {
  const [selected, setSelected] = useState(0);
  return <figure className="study-results">
    <fieldset>
      <legend>예약 날짜 · 2099년</legend>
      <div>{dossier.qa.map(([date], index) => <label key={date}>
        <input type="radio" name="booking-date" checked={selected === index} onChange={() => setSelected(index)} />
        {date}
      </label>)}</div>
    </fieldset>
    <div aria-live="polite" aria-atomic="true">
      {dossier.qa.map(([date, request, result], index) => <div key={date} data-selected={selected === index}>
        <span className="study-date">{date}</span>
        <p>{request}</p>
        <strong>{result}</strong>
      </div>)}
    </div>
    <figcaption>테스트를 실행한 날은 셋 다 2026년 9월 14일입니다. <a href={report.url}>Gradle 테스트 리포트</a></figcaption>
  </figure>;
}

/** 같은 방을 잠근 이유와, 시간이 맞닿거나 방이 다른 예약까지 함께 시험한 이유를 설명한다. */
function BookingTest() {
  return <>
    <section>
      <h2 id="locking" tabIndex={-1}>아직 아무도 예약을 안 했는데 뭘 잠그죠?</h2>
      <p>다시 첫날 블로그로 돌아가 보겠습니다. 환불 얘기 바로 밑에 적어 놓은 질문입니다.</p>
      <blockquote>같은 시간에 두 명이 예약하면 누가 성공하는가?</blockquote>
      <p>제가 맡은 <a href={studyWork.create}>8번 이슈</a>입니다.</p>
      <p>1번 방에 예약이 있는지 확인했습니다. 없습니다. 그래서 저장하려고 하는데, 제가 저장하기 직전에 다른 분도 확인했습니다.</p>
      <p>그분이 보셔도 없습니다. 제가 아직 저장을 안 했거든요.</p>
      <p>그럼 한 사람이 처리하는 동안 다른 사람은 기다리도록 잠금을 걸면 되겠습니다. 그런데 아직 한 건도 예약이 안 된 방이면 잠금을 걸 예약 데이터가 어디 있을까요?</p>
      <p><strong>예약은 없어도 방은 있습니다.</strong></p>
      <p>팀원들과 함께 ChatGPT에 요구사항을 입력해 가며 몇 가지 방법을 검토했고, 저희는 스터디룸 테이블에서 1번 방에 해당하는 행을 먼저 잠그기로 했습니다.</p>
      <p>제가 작성한 코드에서는 JDBC로 트랜잭션을 시작하고 <code>SELECT … FOR UPDATE</code>로 그 방의 시간당 이용료를 읽어 오면서 잠금을 겁니다. 그다음에 겹치는 예약이 있는지 확인하고 저장합니다. 제가 커밋하고 나면 뒤에서 기다리던 분은 이제 제가 저장한 예약을 보게 됩니다.</p>
      <p>이때만 해도 모르는 부분이 있으면 예전에 구글에서 검색하듯이 ChatGPT에 물어 가며 직접 코드를 작성했습니다. 제가 Codex라는 걸 처음 알게 된 것도 이 프로젝트를 하면서였습니다. 옆에 계신 조원분이 알려 주셨습니다.</p>
      <p className="meta"><Link to="/projects/study-room/cases/reservation">{concurrency.title}</Link> · 예약 조건을 바꿔 가며 타임라인 보기</p>
    </section>

    <section>
      <h2 id="verification" tabIndex={-1}>그럼 이번에는 네 건이 다 성공해야 합니다</h2>
      <p>새해 첫날에는 일곱 건이나 실패해서 다행이라고 해 놓고, 그다음 날에는 한 건이라도 실패하면 곤란합니다.</p>
      <p>오전 10시부터 11시까지 제가 쓰고, 11시부터 12시까지 다른 분이 쓰시겠답니다. 제가 11시에 나왔는데 그분이 방을 못 쓰실 이유가 없지 않습니까.</p>
      <BookingResults />
      <p>자동 테스트 코드 작성은 수업에서 배운 대로 LLM에 맡겼습니다. 당시에는 테스트 코드도 같이 커밋해 둬야 한다는 생각을 못 했습니다. 그래도 결과는 올려 두는 게 좋겠다 싶어 <a href={studyWork.report}>GitHub Pages에 올렸습니다.</a></p>
      <p>그때 결과라도 올려 두기를 잘했습니다. 그걸 안 올려 놨으면 제가 2099년 1월 1일에 쓸 방을 예약했다는 걸 어떻게 기억하겠습니까.</p>
    </section>
  </>;
}

/** 여덟 명이 동시에 신청한 테스트에서 출발해 한 명이 신청할 때 놓친 조건으로 돌아온다. */
export function StudyRoomDetail({ project }: { project: Project }) {
  return <article className="study-story">
    <header>
      <p className="study-byline"><strong>{project.title}</strong> <span>{project.period}</span> <span>{project.team}</span></p>
      <h1 id="purpose" tabIndex={-1}>2099년 1월 1일에 쓸<br /> 방을 예약했습니다</h1>
      <p>2026년 9월, 세 명이서 스터디룸 예약 프로그램을 만들었습니다. <Link to="/projects/study-room#team">제가 맡은 일</Link> 중 하나가 예약 신청입니다. JDBC로 트랜잭션을 시작해서 방을 잠그고, 예약 시간이 겹치는지 확인한 다음 저장하는 데까지 직접 코드를 작성했습니다.</p>
      <p>이번에 포트폴리오를 작성하면서 당시 GitHub Pages에 올려 둔 <a href={report.url}>테스트 결과</a>를 다시 열어 봤습니다. 저희가 스터디룸을 상당히 일찍 예약해 놨더군요.</p>
      <p>2099년 1월 1일 오전 10시부터 11시까지, 1번 방입니다. 그것도 같은 방에 같은 시간으로 예약 요청을 여덟 개나 보냈습니다. 한꺼번에요.</p>
      <figure className="study-key">
        <img className="practice-sketch" src={keySketch} width="2172" height="724"
          alt="1번 방 열쇠 하나를 들고 흐뭇하게 웃는 조장과 동시에 열쇠를 받으려고 손을 내민 여덟 명의 삽화" />
        <figcaption>다행히 일곱 개가 실패했습니다.</figcaption>
      </figure>
      <p>개인적으로 이번 프로젝트에서 가장 만족스러웠던 부분입니다. 그런데 최종 리뷰를 받고 보니, 딱 한 건만 요청해 봤어도 좋았을 테스트가 하나 더 있었습니다.</p>
    </header>

    <TeamDesign />
    <BookingTest />

    <section className="study-closing">
      <h2 id="screens" tabIndex={-1}>이번에는 한 명입니다.</h2>
      <p>프로젝트가 끝나고 강사님께서 LLM을 활용해 저희 프로그램을 리뷰해 주셨습니다. 동시성 처리는 좋은 평가를 받았습니다.</p>
      <p>먼저 저희가 만든 예약 신청 화면을 한번 봐 주시기 바랍니다.</p>
      <Gallery items={[{ ...reservation, caption: '시작 일시와 종료 일시를 입력하는 부분입니다.' }]} />
      <blockquote>종료 일시는 시작 일시보다 늦어야 합니다.</blockquote>
      <p>그럼 어제 오전 10시부터 어제 오전 11시까지 예약을 신청한다고 가정해 보겠습니다.</p>
      <p>종료 일시는 시작 일시보다 늦습니다.</p>
      <p><strong>그런데 어제입니다.</strong></p>
      <p>예약 시작 일시와 종료 일시를 열심히 비교해 놓고, 정작 예약 시작 일시를 현재 시각과 비교하는 부분을 빠뜨렸습니다. 최종 리뷰에서 지적받은 내용 중에 이게 가장 기억에 남습니다.</p>
      <p>첫날 블로그에 제가 적어 놓은 질문들을 다시 읽어 봤습니다. 두 명이 동시에 예약하면 어떻게 할 거냐는 질문은 있었습니다.</p>
      <p>{dossier.reflection}</p>
    </section>

    <footer>
      <details>
        <summary id="decisions">기술 사례와 서비스 구조</summary>
        <ProjectCaseList project={project.id} />
        <DecisionDiagram diagram={bookingSequence} />
        <DecisionDiagram diagram={{ title: '회원 로그인부터 관리자의 환불 요청 처리까지', kind: 'timeline', columns: dossier.flow.map((label, index) => ({ label: String(index + 1), steps: [label] })) }} />
        <p>Java에 내장된 HttpServer 위에 Handler, Service, DAO를 두고 JDBC로 MySQL에 연결했습니다. 별도의 웹 프레임워크 없이 라우팅, 세션, 템플릿 렌더링, 정적 파일 제공까지 직접 구현했습니다.</p>
        <DecisionDiagram diagram={dossier.architecture} />
        <DataTable headings={['기능', '저희가 만든 프로그램에서 하는 일']} rows={dossier.features} />
      </details>
      <details>
        <summary id="team">제가 맡은 일과 팀원들이 맡은 일</summary>
        <DataTable headings={['구분', '맡은 일']} rows={dossier.roles} />
        <ul className="links">
          <li><a href={studyWork.form}>예약 신청 화면 PR #34</a></li>
          <li><a href={crossTest.url}>{crossTest.label}</a></li>
        </ul>
      </details>
      <p className="meta">{project.stack}</p>
      <EvidenceLinks items={project.evidence}>
        <li><Link to="/productivity">설계와 AI 활용</Link></li>
        <li><Link to="/projects">프로젝트 목록</Link></li>
      </EvidenceLinks>
    </footer>
  </article>;
}
