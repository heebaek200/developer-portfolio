import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  bootstrapper, bootstrapperArchitecture, bootstrapperDecisions, bootstrapperNotes,
  bootstrapperProof, bootstrapperReview, bootstrapperSteps, bootstrapperStory, requirementRevisions,
} from './bootstrapper';
import { DataTable, DecisionDiagram, EvidenceLinks, Gallery } from './exhibits';
import { setupCaptures } from './practice';
import manual from './bootstrapper-manual.webp';
import './bootstrapper-story.css';

const [repoScreen, teamScreen] = setupCaptures;

/** 한 번에 끝내려고 했던 초기 설정이 두 탭으로 나뉜 이유를 당시 화면에서 짚는다. */
function SetupStory() {
  return <>
    <section>
      <h2 id="manual" tabIndex={-1}>그대로 붙여 넣습니다</h2>
      <p>제가 쓴 매뉴얼의 첫 번째 항목을 다시 읽어 봤습니다.</p>
      <blockquote>새 문서를 처음부터 다시 쓰지는 않습니다. 이전 프로젝트의 Wiki에서 다음 문서를 가져와 그대로 붙여 넣습니다.</blockquote>
      <p>Home, GitHub Projects 도입, 작업 순서, Git 문제 해결.</p>
      <p>이전 프로젝트에서 쓰던 주소만 바꿔 주면 됩니다. 이번에 만들 프로그램이 스터디룸 예약 시스템이든, 여럿이서 생명체 한 마리를 키우는 게임이든 Git에서 충돌이 났을 때 해결하는 방법이 달라지지는 않으니까요.</p>
      <p>그런데 제가 굳이 이걸 하나씩 열어서 복사하고 붙여 넣을 필요가 있나 싶었습니다.</p>
      <p>그래서 <a href={bootstrapperStory.firstWiki}>이 네 개를 그대로 프로그램에 넣었습니다.</a></p>
      <p>기왕 하는 김에 저장소도 만들고, main 브랜치에 직접 Push하지 못하도록 설정도 하고, GitHub Pages도 열어 주고, 작업 보드도 만들어 주면 좋겠습니다.</p>
      <p>이렇게 제가 하고 있던 일을 하나씩 적어 가며 Codex에 코드 작성을 부탁했습니다. 만들어 준 프로그램을 제 GitHub 계정으로 직접 실행해 보고, 제가 하던 대로 됐는지 확인했습니다.</p>
      <p>처음에는 PowerShell 명령어 한 줄로 실행하면 되겠다 싶었습니다. 그런데 곰곰이 생각해 보니 그것도 썩 마음에 들지 않았습니다.</p>
      <p>다음 팀 프로젝트가 시작됐습니다. 그때 제가 맨 처음에 할 일이 지난번에 만들어 놓은 명령어를 찾는 일이면 좀 곤란하지 않겠습니까.</p>
    </section>

    <section>
      <h2 id="setup" tabIndex={-1}>방금 만드신 페이지는 곧 덮어쓸 겁니다</h2>
      <p>그래서 그냥 더블클릭하면 이런 창이 뜨도록 했습니다.</p>
      <Gallery items={[{ ...repoScreen, caption: '9월 27일에 찍어 둔 첫 번째 탭입니다.' }]} kind="setup" />
      <p>입력란에 예시로 적혀 있는 프로젝트가 어디서 많이 보던 프로젝트지요?</p>
      <p><Link to="/projects/study-room">스터디룸 예약 관리 시스템</Link>은 9월 16일에 끝났습니다. 이 프로그램이 그때 있었으면 참 좋았을 텐데 말입니다.</p>
      <p>저장소 이름과 설명을 입력하고 녹색 버튼을 누릅니다. 공개 저장소를 만들고 기본 파일을 올리고 브랜치 보호 규칙과 Pages까지 설정합니다.</p>
      <p>그리고 GitHub에 가서 Wiki의 첫 페이지를 직접 만들어 달라고 합니다.</p>
      <p>처음에는 저장소를 만들자마자 아까 준비한 문서 네 개를 올리려고 했습니다. 그런데 막상 올리려고 보니 Wiki용 Git 저장소가 없었습니다. 당시에는 웹에서 첫 페이지를 한 번 만들어야 생기더군요.</p>
      <p>여기서 한 가지 말씀드릴 게 있습니다. 첫 페이지에 무슨 내용을 써야 하나 고민하실 필요는 없습니다.</p>
      <Gallery items={[{ ...teamScreen, caption: '이번에는 ‘팀 환경 구성’을 누릅니다.' }]} kind="setup" />
      <p><strong>두 번째 녹색 버튼을 누르면 방금 만드신 페이지를 제가 준비한 Home.md로 덮어씁니다.</strong></p>
      <p>이어서 나머지 Wiki 문서를 올리고 작업 보드와 목록, 일정을 만들고 입력한 팀원들에게 권한을 줍니다.</p>
      <p>그럼 맨 오른쪽의 ‘Project 설정’은 무슨 일을 하느냐.</p>
      <p>말 그대로 설정 화면을 열어 줍니다.</p>
      <p>Project에 저장소를 연결해 놔도 새 이슈를 만들 때 그 저장소가 기본으로 선택되는 건 또 별개의 문제였습니다. 당시 제가 확인한 방법으로는 여기까지 자동으로 지정할 수가 없어서, 찾아가는 수고라도 덜어 드리기로 했습니다.</p>
      <p className="boot-caution">개인 계정으로 새 프로젝트를 시작할 때 쓰는 도구입니다. 기존 프로젝트에 실행하면 Wiki 문서, 라벨, Project 보기와 상태, 연결된 저장소가 바뀌고 <strong>비공개 저장소가 공개로 바뀔 수 있습니다.</strong></p>
      <details>
        <summary id="scope">지금은 어디까지 자동으로 해 주나요?</summary>
        <DataTable headings={['순서', '프로그램에서 하는 일과 직접 해야 하는 일']} rows={bootstrapperSteps} />
        <DecisionDiagram diagram={bootstrapperArchitecture} />
      </details>
    </section>
  </>;
}

/** 사전 점검에서 필요한 값과 보기 교체 시 확인할 조건을 실제 코드에 연결한다. */
function CodeReview() {
  return <>
    <section>
      <h2 id="preflight" tabIndex={-1}>JSON을 덜 가져오면 됐습니다</h2>
      <p>앞에서 녹색 버튼 얘기만 열심히 했습니다만, 사실 프로그램을 실행하면 맨 처음에 누르는 버튼은 따로 있습니다. 파란색으로 된 ‘사전 점검’입니다.</p>
      <p>여기서 GitHub Projects에 접근할 수 있는지 확인합니다. 그런데 접근이 되는지 확인하려고 가져온 데이터를 Windows PowerShell 5에서 제대로 읽지 못했습니다.</p>
      <p>한글이 들어 있는 프로젝트 목록을 어떻게 가져와야 하나 고민하다 보니 그 전에 생각해 볼 게 하나 있었습니다.</p>
      <p><strong>제가 지금 무슨 프로젝트가 있는지 궁금했던가요?</strong></p>
      <p>목록을 가져올 수 있는지만 알면 됩니다. 그래서 GitHub CLI 쪽에서 <a href={bootstrapperStory.preflight}><code>--jq '.totalCount'</code>로 숫자 하나만 뽑아 오도록</a> 했습니다. 입출력 인코딩도 UTF-8로 맞췄습니다.</p>
    </section>

    <section>
      <h2 id="review" tabIndex={-1}>이번에는 잘 지워졌습니다</h2>
      <p>사전 점검이 끝났으니 이번에는 GitHub Project의 기본 보기를 지워 보겠습니다.</p>
      <p>안 지워집니다.</p>
      <p>Codex가 작성한 코드를 보니 삭제한 보기의 ID를 <code>deletedViewId</code>라는 이름으로 달라고 하고 있었습니다. 이름만 보면 딱 제가 원하는 값입니다.</p>
      <p>그런데 당시 GitHub의 GraphQL 스키마를 직접 열어 보니 그런 항목이 없었습니다. <code>{'projectV2View { id }'}</code>를 요청하도록 수정을 부탁하고 다시 실행했습니다. 이번에는 잘 지워졌습니다.</p>
      <p>그럼 기존 보기를 다 지우고 새로 세 개를 만드는 도중에 방금 같은 오류가 또 발생하면 어떻게 될까요?</p>
      <p>가령 작업 보드와 작업 목록까지 만들고 프로젝트 일정을 만드는 데 실패했습니다. 기존에 쓰던 일정이라도 봐야겠는데, 그건 제가 방금 지웠습니다.</p>
      <p>그래서 순서를 뒤집었습니다. 작업 보드, 작업 목록, 프로젝트 일정을 임시 이름으로 먼저 만듭니다. GitHub에 다시 물어봐서 세 개가 모두 보이면 그때 기존 보기를 지우고 새 보기의 이름을 바꿉니다.</p>
      <p>처음에는 어떻게 하면 잘 지울 수 있을까 고민했습니다. 지우는 데 성공하고 나니 이번에는 언제까지 지우지 말아야 할지를 고민하게 됐습니다.</p>
      <EvidenceLinks items={bootstrapperReview} />
      <details>
        <summary>공개하기 전에 한 번 더 확인한 것들</summary>
        <p>저 혼자 쓰던 프로그램이다 보니 실행 기록에는 제 계정과 테스트용 저장소 주소가, Wiki에는 제가 쓰던 프로젝트 링크가 남아 있었습니다. 개인 링크를 정리하고 로그와 상태 파일은 Git에서 제외했습니다.</p>
        <DataTable headings={['항목', '처리 방법']} rows={bootstrapperDecisions} />
        <p>바이브 코딩으로 빠르게 만들었다고 해서 검토까지 바이브로 넘어가면 안 되는 부분이었습니다.</p>
      </details>
    </section>
  </>;
}

/** 동일한 파일의 두 시점을 키보드로도 전환하고 인쇄할 때는 두 원문을 함께 표시한다. */
function RequirementsHistory() {
  const [selected, setSelected] = useState(0);
  return <figure className="boot-history">
    <figcaption><code>docs/requirements.md</code> <span>2026년 11월 2일</span></figcaption>
    <fieldset>
      <legend>커밋 시각</legend>
      {requirementRevisions.map(({ time, commit }, index) => <label key={commit}>
        <input type="radio" name="commit-time" checked={index === selected} onChange={() => setSelected(index)} />
        {time}
      </label>)}
    </fieldset>
    <div aria-live="polite" aria-atomic="true">
      {requirementRevisions.map(({ time, commit, label, url, lines, start }, index) => (
        <div key={commit} data-selected={index === selected}>
          <p><span>{time} · </span>{label} · <a href={url}>원문 {commit.slice(0, 7)}</a></p>
          <ol start={start}>{lines.map((line) => <li key={line}><code>{line}</code></li>)}</ol>
        </div>
      ))}
    </div>
  </figure>;
}

/** 팀이 직접 결정한 내용을 첫 커밋의 빈 문서와 비교하고 9월의 매뉴얼로 돌아간다. */
function FirstTeam() {
  return <section className="boot-closing">
    <h2 id="requirements" tabIndex={-1}>그럼 제 프로그램이 만들어 놓은<br /> 요구사항 명세서를 한번 보시겠습니다</h2>
    <p>저장소를 만드는 데 성공하고 보니 어차피 Spring Boot 프로젝트도 만들어야 했습니다. 그래서 <a href={bootstrapperStory.springPost}>사흘 뒤에는 Spring Initializr도 연결하고</a>, 설계 문서도 미리 만들어 놓도록 했습니다.</p>
    <p>11월 2일, <Link to="/projects/creature#design">다 같이 키우는 생명체</Link> 프로젝트에서 실제로 이 도구를 사용했습니다. 그날의 첫 번째 커밋과 바로 다음 커밋에 들어 있는 같은 파일입니다.</p>
    <RequirementsHistory />
    <p>오전 10시 39분에 올린 요구사항 명세서는 중간에 빈 줄까지 포함해서 세 줄입니다.</p>
    <p>그런데 같은 시각에 올린 <a href={bootstrapperStory.convention}>코드 컨벤션 문서</a>는 433줄이더군요.</p>
    <p>Java로 작성한 메서드에 주석을 어떻게 달지는 지난번에 정해 놓은 걸 이번에도 <a href={bootstrapperStory.templates}>가져다 쓸 수 있습니다.</a></p>
    <p>그럼 생명체 한 마리를 몇 명이서 키울 거냐.</p>
    <p>이건 저희 네 명이 모여서 얘기를 해 봐야지요. 그날 오후 5시 36분에 올린 문서의 58번째 줄에 저희가 정한 인원수가 적혀 있습니다.</p>
    <p>9월 10일에는 다음 팀에서 처음부터 같은 순서로 다시 시작할 생각이라고 적어 놨습니다. 사실 순서는 크게 달라지지 않았습니다.</p>
    <p>맨 처음에 여는 파일이 하나 바뀌었습니다.</p>
    <p><code>팀프로젝트-시작.vbs</code></p>
    <p><strong>더블클릭하시면 됩니다.</strong></p>
  </section>;
}

/** 매뉴얼과 자동화 개발기에 남긴 두 문장을 시작으로 도구를 만든 과정을 소개한다. */
export function BootstrapperDetail() {
  return <article className="boot-story">
    <header>
      <p className="boot-byline"><strong>{bootstrapper.title}</strong> <span>{bootstrapper.period}</span> <span>{bootstrapper.team}</span></p>
      <h1>기껏 매뉴얼까지 써 놓고</h1>
      <p>9월 10일에 제 블로그에 GitHub 협업 환경 구축 매뉴얼이라는 글을 하나 썼습니다.</p>
      <p>상당히 열심히 썼습니다. 팀원들에게 보낼 디스코드 메시지까지 미리 작성해 놨으니까요.</p>
      <p>글을 마무리하면서 이렇게 적었습니다.</p>
      <blockquote>다음 팀에서는 이 글을 열어 두고 처음부터 같은 순서로 다시 시작할 생각입니다.<cite>9월 10일 · GitHub 협업 환경 구축 매뉴얼</cite></blockquote>
      <p>그리고 17일 뒤, 제가 같은 블로그에 쓴 글입니다.</p>
      <blockquote>이거 그냥 저장소 이름만 입력하고 버튼 한 번 누르면 안 되나?<cite>9월 27일 · <a href={bootstrapperStory.firstPost}>반복 작업이 귀찮아서, 바이브 코딩으로 GitHub 팀 프로젝트 초기 설정을 자동화해봤다</a></cite></blockquote>
      <div className="boot-manual">
        <p>매뉴얼을 써 놓으면 다음에 뭘 해야 할지 일일이 기억할 필요가 없습니다.</p>
        <img className="practice-sketch" src={manual} width="2172" height="724"
          alt="한 손은 마우스에 얹고 다른 손으로는 책상 아래 바닥까지 길게 늘어진 매뉴얼을 들고 난감해하는 조장의 삽화" />
      </div>
      <p><strong>그런데 저기 적어 놓은 걸 제가 다 해야 한다는 사실에는 변함이 없더군요.</strong></p>
    </header>

    <SetupStory />
    <CodeReview />
    <FirstTeam />

    <footer>
      <details>
        <summary id="notes">팀 프로젝트 첫날에 할 일을 적어 둔 메모</summary>
        <Gallery items={bootstrapperNotes} kind="design" />
        <Link to="/productivity/execution-contract">팀의 설계에서 AI에 맡길 범위를 정하는 방법</Link>
      </details>
      <p className="meta">{bootstrapper.stack} · REST API · GraphQL</p>
      <EvidenceLinks items={bootstrapperProof}>
        <li><Link to="/projects">프로젝트 목록</Link></li>
      </EvidenceLinks>
    </footer>
  </article>;
}
