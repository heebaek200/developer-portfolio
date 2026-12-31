import { useState } from 'react';
import { Link } from 'react-router-dom';
import { dossiers, getProjectCases } from './casebook';
import { creatureChanges } from './creature-cases';
import type { Project } from './content';
import { projectDesigns } from './design-evidence';
import { DataTable, DecisionDiagram, EvidenceLinks, Gallery, GrowthFilm, mediaPath } from './exhibits';
import { ProjectCaseList } from './guides';
import { creatureWork } from './practice';
import notes from './creature-notes.webp';
import './creature-story.css';

const dossier = dossiers.creature;
const design = projectDesigns.creature;
const [board, reports] = dossier.records;
const [join, checkin, growth, ranks] = dossier.captures;

/** 설계서에서 그룹 생성 기능을 찾고, 그 설계를 가지고 네 사람이 일을 나눈 과정이다. */
function TeamDesign() {
  return <>
    <section>
      <h2 id="design" tabIndex={-1}>그럼 무슨 문서를 읽으면 될까요?</h2>
      <p>가령 제가 팀원에게 그룹 생성 화면을 만들어 달라고 부탁했다고 치겠습니다. 그럼 그분께 어떤 문서를 읽어 보시라고 하면 될까요?</p>
      <p>첫날에 <Link to="/projects/bootstrapper">프로젝트 초기화</Link>부터 <Link to="/productivity#evolution">설계 문서 초안 작성</Link>까지 다 해 놨는데도 이걸 설명하기가 참 애매했습니다. 요구사항 정의서에서 읽었던 내용이 업무 규칙에 또 나오고, 정작 그룹을 만들 때 서버에 뭘 보내고 뭘 받아 오면 되는지는 이 문서 저 문서에 흩어져 있었습니다.</p>
      <p>결국 <Link to="/projects/creature/cases/contract">문서마다 어디까지 적을지</Link>부터 다시 정했습니다. <a href={creatureWork.redesign}>당시의 Pull Request</a>를 보니 문서 세 개에서 1,481줄을 지우고 1,023줄을 다시 썼더군요.</p>
      <details>
        <summary id="design-documents">다시 쓴 설계서에서 그룹 생성 기능을 찾아보면</summary>
        <Gallery items={[design.index]} kind="design-index" />
        <DecisionDiagram diagram={design.trace} />
        <EvidenceLinks items={design.links} />
        <Gallery items={design.documents} kind="design" />
        <EvidenceLinks items={creatureWork.documents} />
      </details>
    </section>

    <section>
      <h2 id="process" tabIndex={-1}>네 명이니까 일을 4등분하면 될까요?</h2>
      <p>그룹 생성 화면을 맡으신 분께 일을 드려 놓고 서버 쪽이 다 될 때까지 기다려 달라고 할 수는 없겠지요. 기왕에 네 명이 같이 앉아서 서버에 뭘 보내고 뭘 받아 올지 정해 놨으니, 일단 적어 놓은 대로 응답이 온 셈 치고 화면을 만들 수 있게 공통 API 클라이언트와 모의 응답을 준비했습니다.</p>
      <p>프로젝트가 끝난 뒤 <a href={creatureWork.workshop}>팀원들과 얘기해 보니</a> 프론트엔드를 처음 맡았는데 설계 문서 덕분에 뭘 어떻게 만들어야 할지 알 수 있었다고 하시더군요. 설계서를 다시 쓴 보람이 있었습니다.</p>
      <p>처음부터 큰 기능을 하나씩 통째로 맡기기에는 저도 아직 팀원들이 어떤 일을 어느 정도까지 하실 수 있는지 잘 몰랐습니다. 그래서 비교적 작은 단위로 이슈를 나눴습니다. 하나를 마치고 나면 그 결과물과 전체 진행 상황을 봐 가며 다음 일을 부탁드렸습니다.</p>
      <p>하루 일과가 끝나면 일일 리포트도 써 달라고 했습니다. 깜빡하고 안 쓰신 분께는 다음 날 아침에라도 써 달라고 했습니다.</p>
      <details>
        <summary>저희 팀이 하루를 마치면서 남긴 글들</summary>
        <Gallery items={[reports]} kind="records" />
        <ul className="links">
          <li><a href={creatureWork.reports}>GitHub Discussions에서 일일 리포트 읽기</a></li>
          <li><a href={creatureWork.socket}>실시간 통신 규칙이 바뀌었을 때 팀원에게 전달한 내용</a></li>
        </ul>
      </details>
    </section>
  </>;
}

/** 보드에서 잘라 보여 주는 부분을 읽지 못해도 이슈 제목과 링크는 남긴다. */
function IssueCard() {
  const [failed, setFailed] = useState(false);
  const label = '이슈 #33 · 공통 레이아웃과 UI 컴포넌트 정리, 반응형과 다크 모드 완성';
  return <a className={failed ? undefined : 'creature-issue'} href={creatureChanges.issue}>
    {failed ? label : <img loading="lazy" src={mediaPath(board.key)} width={board.size?.[0]} height={board.size?.[1]}
      alt={label} onError={() => setFailed(true)} />}
  </a>;
}

/** 완료 카드에 연결된 팀원의 코드 리뷰와 직접 맡은 QA 후속 작업을 구분한다. */
function ReviewAndQuest() {
  return <>
    <section>
      <h2 id="review" tabIndex={-1}>기왕 칸반 보드를 열어 놨으니,<br /> 33번을 한번 볼까요?</h2>
      <p>저희 프로젝트에서 단 하나만 보여 드릴 수 있다면 저는 Issues와 Pull Requests를 보여 드리고 싶습니다.</p>
      <p>아까 보신 칸반 보드의 맨 오른쪽, 완료 목록에서 두 번째에 있던 카드입니다.</p>
      <IssueCard />
      <p>그 밑에 조그맣게 붙어 있는 <a href={creatureChanges.layout}>95번</a>이 이 작업을 맡은 팀원이 올려 주신 Pull Request입니다.</p>
      <p>저희 프로그램은 화면 상단에 이번 시즌이 끝날 때까지 얼마나 남았는지를 표시합니다. 그런데 코드를 읽어 보니 이 화면을 켜 놓은 채로 다음 시즌을 맞이해도 계속 지난 시즌의 종료 시각을 가지고 계산하겠더군요.</p>
      <p><a href={creatureChanges.request}>리뷰에 이 내용을 적어 수정을 부탁드렸습니다.</a> 팀원은 시즌이 끝났을 때, 페이지에 들어왔을 때, 다른 탭을 보고 돌아왔을 때 시즌 정보를 다시 조회하도록 수정해 주셨습니다.</p>
      <p>저는 기존 타이머가 잘 정리되는지, 뒤늦게 도착한 이전 요청의 응답이 새 시즌 정보를 덮어쓰지는 않는지 <a href={creatureChanges.approval}>다시 확인하고 승인했습니다.</a></p>
      <p>완성된 프로그램을 켜 보면 그냥 남은 시간이 표시됩니다. 제가 무슨 얘기를 했고 팀원이 어디를 어떻게 고쳐 주셨는지는 저 조그만 95번에 다 남아 있습니다.</p>
      <p><Link to="/projects/creature/cases/season-header">일요일 밤 11시 59분부터 수정 전후 타이머를 비교해 보겠습니다.</Link></p>
    </section>

    <section>
      <h2 id="screens" tabIndex={-1}>아직 알에서 깨어나지도 않았는데 벌써 끝났답니다</h2>
      <p>이번에는 제가 수정할 차례입니다.</p>
      <p>그룹에 가입하고 아침에 일어나서 기상 체크인을 합니다. 저희가 만든 화면으로 보면 이렇습니다.</p>
      <Gallery items={[join, checkin]} />
      <p className="meta">시연은 테스트 계정과 예시 데이터를 사용했습니다.</p>
      <p>그런데 팀에서 테스트를 하던 중에 퀘스트를 완료하려고 하니 기간이 끝났다는 안내가 나왔습니다. 시즌도 안 끝났고 퀘스트 기간도 남아 있었습니다.</p>
      <p>아직 알에서 깨어나지 않아서 그랬습니다. 서버에서는 부화 준비 중인 그룹의 퀘스트 완료를 막고 있었습니다. 그렇다고 그룹 상태를 확인하는 부분을 통째로 빼 버리면 이번에는 이미 활동이 끝난 그룹에서도 보상을 받을 수 있게 됩니다.</p>
      <p>이 내용을 <a href={creatureChanges.quest}>135번 이슈로 등록하고 제가 맡았습니다.</a> 시즌과 퀘스트 기간이 유효하면 부화 준비 중인 그룹과 활동 중인 그룹에서 모두 보상을 받을 수 있도록 했습니다.</p>
      <p>기왕 고치는 김에 완료할 수 없는 경우에는 그 이유도 제대로 알려 주도록 <a href={creatureChanges.fix}>137번 Pull Request</a>에 같이 담았습니다. <Link to="/projects/creature/cases/qa">기간이 끝났을 때와 그룹 활동이 끝났을 때</Link>는 안내할 내용도 다르니까요.</p>
    </section>
  </>;
}

/** 실제 성장 시연을 보고, 보상 처리와 발표에서 받은 서비스 피드백을 함께 돌아본다. */
function Rewards() {
  return <section>
    <h2 id="rewards" tabIndex={-1}>그런데 내일 아침에도 체크인을 할까요?</h2>
    <p>퀘스트를 완료했는데 보상을 못 받으면 어떡하지? 반대로 같은 보상을 두 번 받으면?</p>
    <p>개발을 하면서는 이런 것들을 고민했습니다.</p>
    <p>제가 맡았던 스케줄러의 경우에는 <Link to="/projects/creature/cases/scheduler">서버가 꺼져 있는 동안 알이 부화할 시간이 지나 버리면</Link> 어떻게 할지도 정해야 했습니다.</p>
    <p>가령 서버를 다시 켜고 시계를 봤습니다. 데이터베이스를 열어 봤더니 벌써 부화했어야 할 녀석이 아직 알입니다. 아직 시즌이 진행 중이면 그때라도 부화를 시켜 줘야겠지요.</p>
    <p>스케줄러 구현의 상당 부분을 Codex에 맡기고 이런 경우를 어떻게 처리했는지 코드와 테스트 결과를 확인했습니다.</p>
    <Gallery items={[growth, ranks]} />
    <p>이렇게 다 같이 키워 놓은 녀석을 보고 있으면 다른 팀원이 퀘스트를 완료했을 때 제 화면에서도 경험치가 올라갑니다. 중간에 <Link to="/projects/creature/cases/websocket">WebSocket 연결이 끊겼을 때</Link>는 서버에서 현재 상태를 다시 받아 옵니다.</p>
    <GrowthFilm />
    <p><a href={creatureWork.presentation}>최종 발표</a>에서 서비스의 방향성이 한눈에 들어오지 않는다거나, 보상 체계에 좀 더 시간을 들였으면 좋았겠다는 이야기를 들었습니다.</p>
    <p>생각해 보니 그렇습니다. 기획서에야 저도 이 서비스를 왜 만들었는지 잘 적어 놨습니다. 그런데 이걸 이용하실 분이 저희 기획서를 읽어 보고 오시지는 않을 테니까요.</p>
    <blockquote>보상을 정확하게 지급하는 시스템을 만드는 것과, 사용자가 그 보상을 받고 싶어 하는 서비스를 만드는 것 역시 다른 문제입니다.</blockquote>
    <p>당장 저부터도 내일 아침에 눈을 뜨면 저 녀석이 얼마나 자랐나 궁금해서 다시 접속할까요?</p>
    <p>그렇다고 주제를 선정하던 날로 돌아간다면 다른 걸 고르겠느냐고요?</p>
    <p>당시 제시됐던 17개의 기획안 중에서는 지금 다시 보아도 이게 제일 낫다고 생각합니다. 주제 선정에 대한 후회와 결과물에 대한 아쉬움은 구분할 필요가 있으니까요.</p>
    <details>
      <summary id="workshop">프로젝트 종료 후 팀 워크숍</summary>
      <p>저 녀석이 완전체가 됐습니다. 그럼 내일부터는 뭘 할까요?</p>
      <p>프로젝트가 끝난 뒤에도 팀원들과 모여 이 얘기를 했습니다. 몇 사람에게만 퀘스트가 몰리지 않으면서 다 같이 순위 경쟁을 즐길 방법도 얘기해 봤습니다.</p>
      <DataTable headings={['함께 살펴본 서비스', '궁금했던 점']} rows={[
        ['산사', '같은 공간에 있는 사람들과 어떻게 느슨한 관계를 맺을까?'],
        ['투두메이트', '어떻게 하면 작은 일을 매일 반복하게 될까?'],
        ['Pikmin Bloom', '일상 속 활동을 어떻게 공동의 목표와 보상으로 연결할까?'],
      ]} />
      <p><a href={creatureWork.workshop}>워크숍 회의록 읽기</a></p>
    </details>
  </section>;
}

/** 조장의 걱정으로 시작해 실제 칸반을 따라가고 팀원의 한마디로 마무리한다. */
export function CreatureDetail({ project }: { project: Project }) {
  const cases = getProjectCases(project.id);
  return <article className="creature-story">
    <header>
      <p className="creature-byline"><strong>{project.title}</strong> <span>{project.period}</span> <span>{project.team}</span></p>
      <h1 id="purpose" tabIndex={-1}>칸반 보드가<br /> 제 이름으로 가득 찰까 봐</h1>
      <p>아침에 일어나서 기상 체크인을 합니다. 밖에 나가서 사진을 찍어 올리기도 합니다. 그러면 저희 그룹에서 다 같이 키우는 생명체가 자랍니다.</p>
      <p>혼자서는 작심삼일로 끝날 일도 여럿이서 같이 하면 조금 더 오래 하지 않을까 싶었습니다. 이런 프로그램을 네 명이서 약 3주 반에 걸쳐 만들었습니다.</p>
      <p>기껏 네 명이서 팀 프로젝트를 진행했는데, 다 끝나고 나서 칸반 보드를 열어 봤더니 담당자에 온통 제 이름만 적혀 있으면 참 곤란한 일입니다.</p>
      <p>저야 포트폴리오에 쓸 내용이 많아서 좋겠습니다만, <strong>나머지 세 분은요?</strong></p>
      <p>그렇다고 제가 일을 안 할 수도 없는 노릇이고요. 저는 조장으로서 <Link to="/projects/creature#team">네 사람의 일을 나누고</Link>, 개발 쪽에서는 알을 제때 부화시키는 <Link to="/projects/creature/cases/scheduler">스케줄러</Link>와 다른 그룹원의 활동이 제 화면에도 바로 보이게 하는 WebSocket 연동을 맡았습니다.</p>
      <div className="creature-board">
        <Gallery items={[{ ...board, caption: '개발 도중에 찍어 둔 저희 팀의 칸반 보드입니다.' }]} kind="records" />
        <Link to="/projects/creature#review">33번 카드에 남긴 코드 리뷰 읽기</Link>
      </div>
    </header>

    <TeamDesign />
    <ReviewAndQuest />
    <Rewards />

    <section className="creature-closing">
      <h2 id="closing" tabIndex={-1}>“다음은 이거 하면 되죠?”</h2>
      <p>프로젝트 후반부에 팀원에게서 이런 말을 들었습니다.</p>
      <p>칸반 보드를 보면서 다음에 자신이 맡을 업무를 확인하고 있었습니다. 처음에는 제가 칸반 보드를 어떻게 사용하는지부터 설명해야 했는데 말입니다.</p>
      <p>개인적으로 이번 프로젝트에서 만족스러웠던 순간 중 하나입니다.</p>
      <p>재미있는 것은 팀원들은 칸반 보드를 보고 다음에 할 일을 찾고 있었는데, 정작 저는 포스트잇을 보고 아까 하던 일을 찾고 있었다는 겁니다.</p>
      <figure className="creature-notes">
        <img className="practice-sketch" src={notes} width="2172" height="724" loading="lazy"
          alt="모니터에 포스트잇을 가득 붙여 놓고 아까 하던 일을 찾느라 머리를 긁적이는 조장의 삽화" />
        <figcaption>아, 잠깐. 내가 아까 뭘 하고 있었더라?</figcaption>
      </figure>
      <p>제 코드를 수정하고 있는데 별도의 Git Worktree에서 작업하던 Codex가 구현을 마쳤다고 합니다. 잠시 제 작업을 멈추고 코드를 읽고 있으면 이번에는 팀원에게서 Pull Request 리뷰 요청이 들어옵니다.</p>
      <p>팀원의 다음 작업이 늦어지지 않게 일단 그걸 먼저 봅니다. 읽다 보니 설계서도 고쳐야 합니다. 설계서를 고치다 문득 생각이 납니다.</p>
      <p>아, 잠깐. 아까 수정한 API 계약이 <Link to="/projects/creature/cases/contract">다른 이슈에도 들어 있었는데?</Link></p>
      <p>그래서 일을 멈출 때마다 어디까지 했는지, 돌아오면 뭘 확인해야 하는지 포스트잇에 적어서 붙여 놨습니다.</p>
      <p>현업의 업무 방식을 도입한다는 명목으로 제가 참 번거로운 일들을 많이도 부탁드렸습니다. 그럼에도 마지막까지 잘 따라와 준 세 명의 팀원에게 감사의 말을 전하고 싶습니다.</p>
      <p>칸반 보드는 제가 만들었지만, 그것을 팀의 업무 관리 도구로 완성한 것은 팀원 모두였습니다.</p>
      <p><strong>다 같이 키우기로 했던 것은 생명체 한 마리였는데, 프로젝트가 끝나고 보니 저 역시 조금은 성장한 것 같습니다.</strong></p>
    </section>

    <footer>
      <nav className="creature-picks" aria-label="먼저 읽어 볼 기술 사례">
        <p>여덟 편 중 세 편만 고른다면</p>
        <ul>{['contract', 'photo-retention', 'qa'].map((id) => <li key={id}>
          <Link to={'/projects/creature/cases/' + id}>{cases.find((item) => item.id === id)?.title}</Link>
        </li>)}</ul>
      </nav>
      <details>
        <summary id="decisions">기술 사례와 서비스 구조</summary>
        <ProjectCaseList project={project.id} />
        <DecisionDiagram diagram={dossier.architecture} />
        <DataTable headings={['기능', '저희가 정한 규칙']} rows={dossier.features} />
      </details>
      <details>
        <summary id="verification">가입부터 실시간 동기화까지, 팀에서 테스트한 결과</summary>
        <DataTable headings={['테스트 영역', '확인한 동작', '기록']} rows={dossier.qa} />
        <EvidenceLinks items={dossier.qaLinks} />
      </details>
      <details>
        <summary id="team">제가 맡은 일과 팀원들이 맡은 일</summary>
        <DataTable headings={['구분', '맡은 일']} rows={dossier.roles} />
        <EvidenceLinks items={creatureWork.implementation} />
      </details>
      <p className="meta">{project.stack}</p>
      <ul className="links">
        <li><a href={creatureWork.repo}>GitHub 저장소</a></li>
        <li><a href={creatureWork.board}>GitHub Projects 보드</a></li>
        <li><a href={creatureWork.tests}>통합 QA 기록</a></li>
        <li><Link to="/projects">프로젝트 목록</Link></li>
      </ul>
    </footer>
  </article>;
}
