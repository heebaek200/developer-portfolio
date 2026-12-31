import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useMatch, useParams } from 'react-router-dom';
import { profile, projects, type Case } from './content';
import { dossiers, getProjectCases, type Capture } from './casebook';
import { yms, ymsCaptures, ymsCollaborationEvidence, ymsContractEvidence, ymsCover, ymsDecisions, ymsDesignTrail, ymsHeadline, ymsRequirements, ymsOperations, ymsProcess, ymsResults, ymsSections, ymsSync, ymsTeamEvidence, ymsWireframeIndex, ymsWireframes } from './yms';
import { experiences } from './experiences';
import { DataTable, DecisionDiagram, EvidenceLinks, Gallery, mediaPath } from './exhibits';
import { YmsCaseStory } from './YmsCaseStory';
import { CreatureCaseStory } from './CreatureCaseStory';
import { CreatureDetail } from './CreatureDetail';
import { StudyRoomDetail } from './StudyRoomDetail';
import { StudyCaseStory } from './StudyCaseStory';
import { StockFlowCaseStory } from './StockFlowCaseStory';
import { StockFlowDetail } from './StockFlowDetail';
import { stockflowChapters } from './stockflow';
import { Career } from './Career';
import { PrintSummary, printHeadline } from './PrintSummary';
import { Skills } from './Skills';
import { bootstrapper, bootstrapperChapters } from './bootstrapper';
import { BootstrapperDetail } from './BootstrapperDetail';
import { contractCaptures, contractExample, projectDesigns, workflowProof } from './design-evidence';
import { isProductivityTopic, practiceHistory, productivityTopics, creatureChapters, studyChapters, protocols, reviewDiagram, setupCaptures } from './practice';
import designMorning from './design-morning.webp';
import ymsSoloReview from './yms-solo-review.webp';
import { CaseShortcuts, ProjectCaseList, RoleGuide } from './guides';
import { ExperienceArticle, ExperienceCollection } from './ExperienceStories';
import './styles.css';
import './practice.css';

interface OutlineItem { url: string; label: ReactNode; children?: OutlineItem[] }

// 목차, 홈 카드와 프로젝트 목록에서 대표작과 프로젝트 분류를 공유한다.
const flagshipProject = { ...yms, category: '개인 프로젝트･유튜브 제작 관리', menuTitle: 'YMS', cover: ymsCover };
const teamProjects = projects.map((project) => ({
  ...project, menuTitle: project.title,
  cover: dossiers[project.id].cover, summary: dossiers[project.id].strap,
}));
const portfolioProjects = [
  flagshipProject,
  ...teamProjects,
  { ...bootstrapper, category: '개인 프로젝트･GitHub 설정 자동화', menuTitle: bootstrapper.title, cover: setupCaptures[0] },
];

const menus: OutlineItem[] = [
  { url: '/', label: 'Home' },
  { url: '/productivity', label: '설계와 AI 활용', children: productivityTopics.map(({ id, title }) => ({ url: '/productivity/' + id, label: title })) },
  { url: '/projects', label: 'Projects', children: portfolioProjects.map((project) => {
    const chapters = project.id === yms.id ? ymsDecisions
      : project.id === 'stockflow' ? stockflowChapters
      : project.id === 'creature' ? creatureChapters
      : project.id === 'study-room' ? studyChapters
      : project.id === bootstrapper.id ? bootstrapperChapters : undefined;
    const children = chapters
      ? chapters.map(({ id, label }) => ({ url: '/projects/' + project.id + '#' + id, label }))
      : getProjectCases(project.id).map((item) => ({ url: casePath(project.id, item.id), label: item.outlineTitle }));
    return {
      url: '/projects/' + project.id, label: <>{project.menuTitle} <span className="project-category">{project.category}</span></>,
      children: children.length ? children : undefined,
    };
  }) },
  { url: '/experiences', label: 'Experiences', children: experiences.map(({ id, title }) => ({ url: '/experiences?area=' + id, label: title })) },
  { url: '/career', label: 'Career' },
  { url: '/skills', label: 'Skills' },
];

/** 사례의 소속과 안정적인 상세 주소를 함께 결정한다. */
function casePath(projectId: string, caseId: string) {
  return '/projects/' + projectId + '/cases/' + caseId;
}

/** 프로젝트 카드와 사례 본문은 해당 프로젝트에서 사용하던 목록 주소로 돌아간다. */
function caseIndexPath(projectId: string) {
  return '/projects/' + projectId + (projectId === 'stockflow' ? '#cases' : '#decisions');
}

/** 저장이 제한된 브라우저에서는 시스템 테마를 초기값으로 사용한다. */
function readTheme() {
  try {
    const stored = localStorage.getItem('portfolio-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* 현재 화면은 저장 권한 없이도 동작한다. */ }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 콘텐츠 데이터에서 탐색 계층을 만들고 현재 페이지의 경로를 강조한다. */
function SiteOutline({ pathname }: { pathname: string }) {
  const [expanded, setExpanded] = useState(false);
  const { search, hash } = useLocation();
  const toggle = useRef<HTMLButtonElement>(null);

  function close(event: MouseEvent<HTMLAnchorElement>, target: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setExpanded(false);
    if (target.split('?')[0] === pathname && toggle.current?.offsetWidth) toggle.current.focus();
  }

  function renderOutline(items: OutlineItem[], depth = 0): ReactNode {
    return <ul>{items.map(({ url, label, children }) => {
      const sectionLink = url.includes('#');
      const queryLink = url.includes('?');
      const active = sectionLink ? pathname + hash === url
        : queryLink ? pathname + search === url : pathname === url || pathname.startsWith(url + '/');
      const currentSection = url === pathname && children?.some((child) => child.url === pathname + hash);
      return <li key={url} data-current-branch={active}>
        {sectionLink || queryLink || currentSection || (url === '/experiences' && search)
          ? <Link to={url} aria-current={active && !currentSection ? (sectionLink ? 'location' : 'page') : undefined} onClick={(event) => close(event, url)}>{label}</Link>
          : <NavLink to={url} end onClick={(event) => close(event, url)}>{label}</NavLink>}
        {children && (depth === 0 || active) && renderOutline(children, depth + 1)}
      </li>;
    })}</ul>;
  }
  return <aside className="site-outline">
    <p className="outline-heading">포트폴리오 구성</p>
    <button ref={toggle} type="button" className="outline-toggle" aria-expanded={expanded} aria-controls="portfolio-outline" onClick={() => setExpanded(!expanded)}>
      포트폴리오 구성 <span aria-hidden="true">{expanded ? '−' : '+'}</span>
    </button>
    <nav id="portfolio-outline" aria-label="포트폴리오 구성" data-expanded={expanded}>
      {renderOutline(menus)}
    </nav>
  </aside>;
}

/** 공통 탐색과 페이지 이동 시 문서 제목 및 본문 포커스를 관리한다. */
function Layout() {
  const [theme, setTheme] = useState(readTheme);
  const { pathname, search, hash, key } = useLocation();
  const topic = useMatch('/productivity/:topic')?.params.topic;
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const heading = main.current?.querySelector('h1')?.textContent;
    const title = pathname === '/print' ? printHeadline
      : pathname === '/projects/yms' ? 'YMS · ' + heading
      : pathname === '/projects/stockflow' ? 'StockFlow · ' + heading
      : pathname === '/projects/creature' ? '다 같이 키우는 생명체 · ' + heading
      : pathname === '/projects/study-room' ? '스터디룸 예약 관리 시스템 · ' + heading
      : pathname === '/projects/bootstrapper' ? bootstrapper.title + ' · ' + heading : heading;
    document.title = pathname === '/' || !title ? '이희백 · 개발자 포트폴리오' : title + ' · 이희백';
    const initial = first.current;
    first.current = false;
    // 같은 링크를 다시 눌러도 경로형 목차와 해시 링크가 한 번만 이동하도록 처리한다.
    const id = hash.slice(1) || topic;
    const section = id && document.getElementById(id);
    if (section && main.current?.contains(section)) {
      // 세부 주소로 들어오면 접어 둔 프로토콜을 먼저 펼쳐 제목 위치로 이동한다.
      const disclosure = section.closest('details');
      if (disclosure) disclosure.open = true;
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
      return;
    }
    if (initial) return;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, search, hash, topic, key]);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('portfolio-theme', next); } catch { /* 세션 상태는 이미 갱신했다. */ }
  }

  return <>
    <a className="skip" href="#main-content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>본문으로 건너뛰기</a>
    <div className="site-layout">
      <SiteOutline pathname={pathname} />
      <main id="main-content" ref={main} tabIndex={-1}>
        <div key={pathname}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/productivity" element={<Productivity />} />
            <Route path="/productivity/:topic" element={<Productivity />} />
            <Route path="/career" element={<Career />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/bootstrapper" element={<BootstrapperDetail />} />
            <Route path="/projects/yms" element={<YmsDetail />} />
            <Route path="/projects/:projectId" element={<ProjectDetail />} />
            <Route path="/projects/:projectId/cases/:caseId" element={<ProjectCaseDetail />} />
            <Route path="/experiences" element={<ExperienceIndex />} />
            <Route path="/experiences/:caseId" element={<ExperienceDetail />} />
            <Route path="/engineering" element={<Navigate replace to="/experiences" />} />
            <Route path="/engineering/:caseId" element={<LegacyCase />} />
            <Route path="/about" element={<Navigate replace to="/" />} />
            <Route path="/print" element={<PrintSummary />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
    </div>
    <footer className="site-footer">
      <span>이희백</span>
      <Link to="/print">인쇄용 요약</Link>
      <a href={profile.github}>GitHub</a>
      <a href={profile.blog}>기술 블로그</a>
      <button type="button" className="quiet-button theme-toggle" onClick={toggleTheme}>{theme === 'dark' ? '라이트 모드' : '다크 모드'}</button>
    </footer>
  </>;
}

/** 페이지 제목과 내용을 공통 여백 안에 배치한다. */
function Page({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return <><header className="page-heading"><h1>{title}</h1>{lead && <p className="lead">{lead}</p>}</header>{children}</>;
}

/** 두 번의 진로 선택을 대표작, 세 번의 팀 프로젝트와 다시 개발하고 싶었던 이유로 잇는다. */
function Home() {
  const [subject, count, choice] = profile.headline;
  return <>
    <header className="hero identity-hero">
      <p className="eyebrow">{profile.name} · {profile.role} <span>{profile.career}</span></p>
      <h1>{subject} <em>{count}</em> {choice}</h1>
      <div className="identity-copy">
        <p>2014년에는 개발자가 무슨 일을 하는지도 잘 몰랐습니다.</p>
        <p>일본에서 개발자로 6년 반, 한국에서 영상 편집자로 5년 반을 일하고 <br />2026년에 다시 개발자가 되겠다고 국비지원 학원에 갔습니다.</p>
        <p><strong>이번에는 무슨 일을 하는지 알고도 말입니다.</strong></p>
      </div>
      <div className="identity-portrait">
        <img src="./profile/portrait.jpg" alt={profile.name + ' 증명사진'} width={413} height={531} decoding="async" />
      </div>
      <nav className="identity-links" aria-label="지원자 정보">
        <Link to="/career">경력과 교육</Link>
        <Link to="/skills">사용한 기술</Link>
        <Link to="/print">A4 두 장으로 보기</Link>
      </nav>
    </header>
    <RoleGuide />
    <div className="project-exhibits home-projects">
      <ProjectCard project={flagshipProject} heading={<>YMS · 편집비는 <br />몇 월 장부에 적을까요?</>}>
        <p>11월에 검수가 끝난 영상의 편집비를 12월에 받았습니다. 제가 받으면 <strong>12월 수입</strong>, 제 채널이면 <strong>11월 제작비</strong>입니다.</p>
        <p>양쪽 다 해 봤더니 날짜를 하나만 적게 해서는 곤란하겠더군요.</p>
        <Link className="teaser-design" to="/projects/yms/cases/settlement">검수일과 지급일을 나눠 정산한 방법</Link>
      </ProjectCard>
      <section className="home-teams">
        <h2>12년 전에 못 해 본 팀 프로젝트를 세 번 했습니다.</h2>
        <p>2014년에는 팀 프로젝트를 시작하기도 전에 취직을 해 버렸거든요.<br />이번에는 세 번 다 제가 조장을 맡았습니다.</p>
      </section>
      {teamProjects.map((project) => <ProjectCard key={project.id} project={project}
        byline={<>{project.category.replace('･', ' · ')} <span>{project.members}인 · 팀장 겸 개발자</span></>}>
        <p>{project.home.opening}</p>
        <p>{project.home.followUp}</p>
        <Link className="teaser-design" to={'/projects/' + project.id + '#' + project.home.chapter}>{project.home.link}</Link>
      </ProjectCard>)}
    </div>
    <section className="home-closing">
      <h2>제가 이 일을 다시 하고 싶었던 이유입니다.</h2>
      <p>제가 프로그램 하나를 만들어 놓으면 그다음부터는 같이 일하는 분들이 매번 하던 일을 안 해도 됐습니다.<br />저는 그게 꽤 재미있었습니다.</p>
      <ul className="practice-history">{practiceHistory.map((item) => <li key={item.path}>
        <span>{item.label}</span>
        <div><h3><Link to={item.path}>{item.heading}</Link></h3><p>{item.detail}</p></div>
      </li>)}</ul>
    </section>
  </>;
}

/** 목록 카드에서 기능 화면의 주요 영역을 제품별 초점에 맞춰 표시한다. */
function ProjectCover({ capture, priority }: { capture: Capture; priority: boolean }) {
  return <div className="project-cover">
    <img loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" src={mediaPath(capture.key, capture.extension)} alt={capture.label} />
  </div>;
}

/** 홈에서 일화와 바로가기를 지정해도 프로젝트 목록에는 서비스 개요와 설계 자료를 유지한다. */
function ProjectCard({ project, heading, byline, children }: {
  project: typeof portfolioProjects[number]; heading?: ReactNode; byline?: ReactNode; children?: ReactNode;
}) {
  const flagship = project.id === yms.id;
  const count = getProjectCases(project.id).length;
  return <article className={'project-teaser project-' + project.id}>
    <div className="teaser-copy">
      <p className="eyebrow">{byline ?? (flagship ? '대표작 · 개인 프로젝트 · 유튜브 제작 관리' : project.team)}</p>
      <h2><Link to={'/projects/' + project.id}>{heading ?? project.title}</Link></h2>
      {children ?? <p>{project.summary}</p>}
      {(!flagship || !children) && <p className="teaser-stack">{project.stack}</p>}
      {!children && count > 0 && <div className="teaser-actions">
        {flagship && <Link className="teaser-design" to="/projects/yms#design">제작팀별 장부와 권한</Link>}
        <Link className="teaser-design" to={caseIndexPath(project.id)}>기술 사례 {count}편</Link>
      </div>}
    </div>
    <ProjectCover capture={project.cover} priority={flagship} />
  </article>;
}

/** 팀에서 설계서를 다시 쓴 날부터 검토 방식이 바뀐 과정까지 본인의 경험 순서로 보여 준다. */
function Productivity() {
  const { topic } = useParams();
  if (topic && !isProductivityTopic(topic)) {
    return <NotFound recovery="/productivity" label="설계와 AI 활용으로" />;
  }

  return <article className="design-practice">
    <h1>설계와 AI 활용</h1>
    <section className="practice-opening">
      <h2 id="evolution" tabIndex={-1}>“내일부터 각자 이슈를 맡아서 구현해 봅시다.”</h2>
      <p>공동 육성 게임을 설계한 첫날, 제가 퇴근 전에 팀원들에게 한 말입니다. 그날 저희 네 명은 한 화면을 보면서 하루 종일 Codex의 질문에 답했습니다.</p>
      <img className="practice-sketch" src={designMorning} width={2172} height={724}
        alt="모니터 앞에서 설계를 마친 네 사람과 다음 날 혼자 여러 문서를 뒤지는 제 모습을 그린 삽화" />
      <p>그런데 다음 날 아침, <strong>설계서를 열고 한참을 헤맨 건 저였습니다.</strong></p>
      <p>어제 얘기한 내용은 거의 다 적혀 있었습니다. 정작 API 하나에 어떤 값을 보내고 어떤 응답을 받는지 알려면 문서를 몇 개씩 뒤져야 했습니다.</p>
      <p>저부터도 이렇게 헤매는데 다른 분들은 오죽하겠습니까. 그래서 API 설계서부터 다시 썼습니다. 그룹을 만드는 화면을 맡았다면 그룹 생성 항목 하나만 펴 놓고도 요청에 넣을 값과 성공했을 때 받을 응답, 오류 조건을 볼 수 있게 했습니다. Codex의 문서 작성 지침에도 이 형식을 넣었습니다.</p>
      <details>
        <summary>그룹 생성 기능을 문서별로 나눠 쓴 예</summary>
        <DataTable headings={['설계 문서', '그룹 생성 · REQ-GRP-001']} rows={[
          ['업무 규칙', '이미 다른 그룹에서 활동 중인 회원이 새 그룹을 만들 수 있는지 정합니다.'],
          ['화면 설계서', '그룹 선택 화면에서 입력할 항목과 생성 후 이동할 화면을 정합니다.'],
          ['API 설계서', 'createGroup의 요청 필드와 성공 응답, 오류 조건을 모읍니다.'],
          ['DB 설계서', '그룹과 회원의 소속 정보를 저장할 때 지켜야 할 제약 조건을 적습니다.'],
        ]} />
        <Gallery items={[projectDesigns.creature.index]} kind="design-index" />
        <EvidenceLinks items={workflowProof.design}>
          <li><Link to="/projects/creature#design">그룹 생성 화면과 설계서</Link></li>
          <li><Link to="/projects/creature#process">처음 프론트엔드를 맡은 팀원의 이야기</Link></li>
        </EvidenceLinks>
      </details>
    </section>
    <section>
      <h2 id="design" tabIndex={-1}>팀에서 나가는 데 설계서가 몇 장이나 필요할까요?</h2>
      <p>YMS에서는 제가 맡은 프로젝트를 전부 다른 분께 넘겨야 제작팀을 나갈 수 있습니다. 그럼 화면에 제가 맡은 일이 하나도 없을 때만 탈퇴 버튼을 누를 수 있게 하면 되겠군요.</p>
      <p>그런데 제가 탈퇴 확인창을 띄워 놓고 커피라도 한 잔 마시고 오는 사이에 누가 저한테 프로젝트를 하나 넘기면요?</p>
      <p>화면 설계서에는 인계할 프로젝트를 어디서 보고 누구한테 넘기는지 적었습니다. API 명세에는 서버가 탈퇴를 처리하기 직전에 소유자를 한 번 더 확인하도록 적었고요. 서버 통합 테스트에서는 멤버를 내보내는 요청과 그 사람에게 프로젝트를 넘기는 요청을 동시에 보내 봤습니다.</p>
      <p>공동 육성 때 <Link to="/projects/creature/cases/contract">이슈마다 API 명세를 복사해 뒀다가 고생한 적</Link>이 있어서 이번에는 <Link to="/projects/yms#contract">구현할 때도 테스트할 때도 같은 명세를 보게 했습니다.</Link></p>
      <details open={topic === 'design'}>
        <summary>YMS에서 탈퇴 조건을 정하고 시험한 기록</summary>
        <p>강사님이 가장 놀라워하신 부분이 설계의 범위였습니다. <a href={ymsRequirements}>요구사항 66개</a>와 <Link to="/projects/yms#wireframes">화면 13종</Link> 중에서 멤버 한 명이 팀을 나가는 경우만 따라가 봐도 이렇습니다.</p>
        <ol className="design-trail">{ymsDesignTrail.map(({ label, url, decision }) =>
          <li key={url}><a href={url}>{label}</a><span>{decision}</span></li>
        )}</ol>
        <Link to="/projects/yms#approach">YMS에서 화면과 서버의 개발 방식을 달리한 이유</Link>
      </details>
    </section>
    <section>
      <h2 id="bootstrapper" tabIndex={-1}>제가 쓴 매뉴얼대로 짜 달라고 했습니다</h2>
      <p><Link to="/projects/study-room#process">스터디룸 팀에서 준비했던 작업 환경</Link>을 다음 팀에서도 쓰려고 Codex에 설정을 자동화해 달라고 했습니다. 그렇게 만든 게 <Link to="/projects/bootstrapper">GitHub Project Bootstrapper</Link>입니다.</p>
      <h3 id="review-bottleneck" tabIndex={-1}>그런데 매뉴얼에는 두 번째 실행에 관한 얘기가 없었습니다</h3>
      <p>작업 보드와 목록까지 만들고 일정을 만드는 데서 오류가 났다고 해 보겠습니다. 제가 직접 하던 때야 일정만 마저 만들면 됩니다. 프로그램을 다시 실행하면 어디서부터 시작해야 할까요?</p>
      <p>그래서 리뷰할 때는 중간에 멈췄을 때 기존 보드가 남아 있는지, 다시 실행하면 만들다 만 보드는 어떻게 되는지부터 봤습니다. <Link to="/projects/bootstrapper#review">기존 보기를 지우는 순서를 바꾼 이유입니다.</Link></p>
    </section>
    <section>
      <h2 id="team-review" tabIndex={-1}>구현은 병렬화했는데 제 머리는 하나였습니다</h2>
      <p>공동 육성 팀에서는 서버가 완성될 때까지 화면 담당자가 기다릴 필요가 없도록, API 호출 코드와 모의 응답, 실제 서버에 연결하는 예제를 미리 만들어 공유했습니다. 저도 Git Worktree로 작업 폴더를 나눠서 제가 맡은 일과 Codex에 맡긴 일을 동시에 진행했습니다.</p>
      <p>제 코드를 고치고 있으면 Codex가 작업을 끝냈다고 합니다. 하던 일을 멈추고 그 코드를 보고 있으면 이번에는 팀원에게서 리뷰 요청이 들어옵니다.</p>
      <p>제가 늦게 봐도 Codex는 별말이 없습니다만, 팀원은 그동안 다음 일을 못 합니다. 그래서 팀원의 다음 작업이 제 리뷰에 달려 있으면 그쪽부터 보기로 했습니다.</p>
      <details>
        <summary>당시 작업 보드와 팀원 코드 리뷰 기록</summary>
        <DecisionDiagram diagram={reviewDiagram} />
        <Gallery items={[dossiers.creature.records[0]]} kind="records" />
        <EvidenceLinks items={workflowProof.review}>
          <li><Link to="/projects/creature/cases/season-header">시즌 타이머 오류를 발견하고 다시 리뷰한 과정</Link></li>
        </EvidenceLinks>
      </details>
    </section>
    <PracticeProtocols />
  </article>;
}

/** 각 프로토콜의 실제 명세와 작업 기록을 해당 단계에서만 펼쳐 읽도록 한다. */
function PracticeProtocols() {
  const [planning, foundation, implementation] = protocols;
  return <section className="practice-protocols">
    <h2 id="protocols" tabIndex={-1}>지금은 Codex에 무슨 일을 어떻게 맡기나</h2>
    <p>처음에는 그냥 긴 프롬프트 하나를 만들어 두면 되지 않을까 생각했습니다.</p>
    <p>그런데 실제 설계는 한 번에 끝나지 않습니다. 어제 정한 내용이 오늘 바뀌기도 하니까요. 그래서 Codex와 얘기하면서 결정한 사항을 설계서에 그때그때 반영하고, 구현과 리뷰를 맡길 때도 그 설계서를 읽도록 했습니다.</p>
    <ProtocolNotes protocol={planning}>
      <p>팀원들과 한 화면을 보면서 누가 어떤 버튼을 누를 수 있는지, 성공하면 어디로 가는지, 실패하면 무엇이 남는지 정합니다. 화면을 직접 써 봐야 알 수 있는 부분은 먼저 작게 만들어 봅니다.</p>
      <DataTable headings={['개발 상황', '구현 전에 정한 범위']} rows={[
        ['스터디룸', '예약과 환불을 나눠 맡은 세 명이 권한과 예약 상태, 화면 흐름을 Wiki에 정리했습니다.'],
        ['YMS · 화면 탐색', '모의 응답으로 화면을 연결해 보고 빠진 절차를 발견할 때마다 이슈를 열었습니다.'],
        ['YMS · 서버 구현', '탈퇴와 멤버 제외 양쪽에서 소유권을 다시 확인할 시점과 한 번에 저장할 범위를 정했습니다.'],
      ]} />
      <ul className="links">
        <li><Link to="/projects/yms#process">YMS에서 먼저 연습한 작업 방식</Link></li>
        <li><Link to="/projects/study-room#design">스터디룸의 권한표와 데이터 설계</Link></li>
        <li><Link to="/projects/stockflow#design">StockFlow에서 사흘간 함께 설계하고 나흘째 만든 공통 기반</Link></li>
      </ul>
    </ProtocolNotes>
    <ProtocolNotes protocol={foundation}>
      <p>공동 육성 팀에서 개발과 테스트에 모두 MySQL을 쓰기로 했습니다. 이 말만 듣고 개발 중인 DB에 테스트를 돌려 버리면 곤란합니다. 그래서 테스트용 DB를 따로 쓰는지까지 확인할 수 있게 명세에 적었습니다.</p>
      <DataTable headings={['문서', '어디까지 적어 두나']} rows={[
        ['팀 설계서', '팀이 함께 정한 기능, 권한, 화면 흐름, 데이터 구조와 API를 적습니다.'],
        ['결정 기록', '왜 그렇게 정했는지, 결정을 바꾸면 어느 문서가 달라지는지 남깁니다.'],
        ['AI 구현 명세', '이번에 맡길 공통 코드와 선행 작업, 완료 조건을 설계 결정에 연결합니다.'],
        ['진행 기록', '다시 시작할 때 지난번 작업이 어디까지 반영됐는지 이슈와 PR에서 대조합니다.'],
      ]} />
      <figure className="contract-example">
        <figcaption>공동 육성에서 AI에 전달한 명세 일부 · MySQL 환경 구성</figcaption>
        <pre><code>{contractExample}</code></pre>
      </figure>
      <Gallery items={[contractCaptures.team]} kind="design" />
      <EvidenceLinks items={workflowProof.foundation} />
    </ProtocolNotes>
    <ProtocolNotes protocol={implementation}>
      <p>공동 육성 프로젝트를 마친 뒤에 추가한 절차입니다. 이슈를 처음 썼을 때와 실제로 구현할 때의 얘기가 달라지기도 하니까요.</p>
      <ol className="process-steps">
        <li><h4>구현 전</h4><p>이슈 본문과 이후 논의, 최신 설계와 실제 코드를 대조합니다. 이미 끝난 작업을 빼고 바꿀 동작과 유지할 동작을 정합니다.</p></li>
        <li><h4>구현과 검토</h4><p>AI에는 해당 이슈의 구현을 맡깁니다. 저는 변경된 코드를 읽고, 예외가 발생하는 시점과 그때 남아야 할 데이터를 명세와 비교합니다.</p></li>
        <li><h4>수정과 재검증</h4><p>규칙이 바뀌었다면 먼저 설계를 고칩니다. 문제가 생겼던 조건을 다시 만들고 기존 동작까지 확인한 뒤 병합합니다.</p></li>
      </ol>
    </ProtocolNotes>
    <details className="protocol-notes">
      <summary>세 프로토콜의 파일 목록과 설계·구현 지침 발췌</summary>
      <Gallery items={[contractCaptures.files, contractCaptures.design, contractCaptures.foundation]} kind="design" />
    </details>
  </section>;
}

/** 바로가기로 들어온 독자도 제목에서 내용을 열고 닫을 수 있게 한다. */
function ProtocolNotes({ protocol, children }: { protocol: typeof protocols[number]; children: ReactNode }) {
  return <details className="practice-protocol">
    <summary><h3 id={protocol.id} tabIndex={-1}>{protocol.title}</h3><span>{protocol.goal}</span></summary>
    {children}
  </details>;
}

/** 직무별 바로가기와 대표작을 같은 프로젝트 목록에 제공한다. */
function Projects() {
  return <Page title="프로젝트">
    <RoleGuide />
    <div className="project-exhibits">
      {portfolioProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
    </div>
  </Page>;
}

/** HTML 설계 원본에서 캡처한 화면을 선택해 실제 기능 화면과 비교한다. */
function YmsWireframes() {
  const [selected, setSelected] = useState('yms-wireframes/scr-08-project-detail');
  const current = ymsWireframes.find((screen) => screen.key === selected) ?? ymsWireframes[0];
  return <section className="section yms-wireframes">
    <h2 id="wireframes" tabIndex={-1}>화면 와이어프레임</h2>
    <p>사용자의 권한과 작업 상태에 따라 어떤 동작을 허용할지 화면 13종으로 설계했습니다. 제작팀 정산과 내 정산은 한 파일에 담아 와이어프레임은 총 12장입니다.</p>
    <div className="wireframe-select">
      <label>설계 화면
        <select value={current.key} onChange={(event) => setSelected(event.target.value)}>
          {ymsWireframes.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <a href={ymsWireframeIndex}>전체 설계 목록 HTML 소스</a>
    </div>
    <Gallery items={[current]} kind="design" />
  </section>;
}

/** 영상 제작 현장의 두 역할에서 출발해 설계와 구현, 검증을 구분한다. */
function YmsOpening() {
  return <>
    <header className="page-heading yms-opening">
      <p className="eyebrow">대표작 YMS · 개인 프로젝트 · 유튜브 제작 관리</p>
      <h1>{ymsHeadline}</h1>
      <p className="lead">5년 반 동안 제 유튜브 채널을 운영하면서 다른 분의 채널에 올라갈 영상도 편집했습니다. 한쪽에서는 이번 달에 제작비로 얼마를 썼는지 궁금하고, 다른 한쪽에서는 그래서 제 편집비는 언제 들어오는지가 궁금했습니다.</p>
      <p>개발 공부를 다시 시작한 바로 다음 날, 편집을 맡기고 검수하고 편집비를 정산할 때 쓸 프로그램을 만들기로 했습니다.</p>
      <p>제가 정한 건 <strong>어떤 작업을 언제, 누구 장부에 올릴지</strong>입니다. 정산과 지급 기록 코드는 AI에 맡겼습니다. 지급 완료를 두 번 요청해 보고 MySQL에 내역이 한 건만 남았는지 확인했습니다.</p>
    </header>
    <div className="yms-guide">
      <ul className="project-facts">
        <li>{yms.period}</li><li>{yms.stack}</li>
      </ul>
      <CaseShortcuts project={yms.id} />
      <ProjectSections sections={ymsSections} />
    </div>
  </>;
}

/** 개인 프로젝트에서 연습한 개발 절차가 팀에서 어떻게 바뀌었는지 소개한다. */
function YmsTeamPractice() {
  return <section className="section yms-transfer">
    <h2 id="process" tabIndex={-1}>혼자 쓰던 개발 방식을 팀에 가져갔더니</h2>
    <p>이렇게 남의 일정을 관리하는 프로그램을 만드는 저는 정작 제 할 일을 메모장이나 스프레드시트에 적어 두고 있었습니다. 그래서 GitHub Projects를 써 봤습니다. 로그인 화면 하나에 이슈를 네 개 등록했습니다.</p>
    <p><strong>물론 네 개 다 제가 할 일이었습니다.</strong></p>
    <img className="practice-sketch" src={ymsSoloReview} width={2172} height={724} alt="이슈 네 개에 전부 제 얼굴이 떠 있고, 제가 검토를 마친 화면에 엄지를 들어 보이는 삽화" />
    <p>제가 이슈를 만들고, 제가 작업하고, 제가 리뷰해서 병합합니다. 국비 과정에서 팀 프로젝트를 하면 아무래도 제가 조장을 맡게 될 것 같았거든요. 조원들에게 이걸 쓰자고 하려면 적어도 저부터 익숙해져야겠다 싶었습니다.</p>
    <p>막상 팀 프로젝트를 시작하자 이런 질문을 받았습니다.</p>
    <blockquote>“제가 맡을 이슈는 어디에서 보면 되나요?”</blockquote>
    <p>생각해 보니 혼자서는 한 번도 나올 일이 없는 질문이었습니다. 처음에는 보드를 열고 같이 찾았습니다. 프로젝트가 끝나갈 때쯤에는 제가 일을 나눠 드리기도 전에 조원들이 다음에 맡을 일을 찾아왔습니다.</p>
    <p>다음 팀 프로젝트 때는 그동안 받았던 질문들을 떠올려 가며 미리 Wiki에 답을 적어 뒀습니다.</p>
    <details>
      <summary>로그인 화면 하나를 어떻게 네 개로 나눴나</summary>
      <p>첫 번째 이슈는 로그인이 안 돼도 끝낼 수 있었습니다. 일단 화면을 제대로 그리는 데까지만 하기로 했으니까요.</p>
      <DataTable headings={['이슈', '완료 조건의 예']} rows={[
        ['화면 배치', '창 크기가 달라져도 입력란과 버튼이 겹치지 않는다.'],
        ['입력값 검증', '필수 항목이 비어 있으면 로그인 요청을 보내지 않는다.'],
        ['API 호출', '응답을 기다리는 동안 같은 요청을 다시 보내지 않는다.'],
        ['실패 안내', '아이디와 비밀번호 중 어느 쪽이 틀렸는지 구분해서 보여 주지 않는다.'],
      ]} />
    </details>
    <details>
      <summary>스터디룸과 공동 육성 팀에서 쓴 작업 보드</summary>
      <p><Link to="/projects/study-room#process">스터디룸 예약 프로젝트</Link>에서는 이슈를 고르는 것부터 작업을 마치고 PR을 올리는 것까지, 여러 번 설명하게 되는 내용을 팀 Wiki에 남겼습니다.</p>
      <p><Link to="/projects/creature#process">공동 육성 게임</Link>에서는 <Link to="/projects/bootstrapper">저장소와 Wiki를 한 번에 만드는 도구</Link>까지 만들어 썼습니다. 그런데 이번엔 이슈를 골라도 서버가 완성될 때까지 기다려야 했습니다.</p>
      <p>YMS에서 먼저 써 본 공통 API 클라이언트와 모의 응답(Mock), 실제 서버에 연결하는 예제를 공유했습니다. 덕분에 화면을 맡은 조원들이 바로 작업을 시작할 수 있었습니다.</p>
      <Gallery items={[dossiers['study-room'].records[0], { ...dossiers.creature.records[0], label: '공동 육성 팀 작업 칸반' }]} kind="records" />
      <EvidenceLinks items={ymsTeamEvidence} />
    </details>
  </section>;
}

/** 채널을 운영하고 외주 편집을 하며 겪은 문제에 당시의 설계 결정과 시연 화면을 연결한다. */
function YmsProductionStory() {
  return <>
    <section className="section yms-scenario">
      <h2 id="motivation" tabIndex={-1}>저녁 8시쯤이면 하던 일을 다시 정리했습니다</h2>
      <p>그동안 모아 둔 자료와 편집 중인 영상, 마감일이 다가오는 작업을 일주일 단위로 정리했습니다. 이때 목록에서 지우기가 좀 애매한 녀석들이 있었습니다. 편집은 다 했는데 아직 답장이 안 온 영상들입니다.</p>
      <h3 id="screens" tabIndex={-1}>‘연남동 독립서점’ 편집본을 보내 봤습니다</h3>
      <p className="meta">가상 제작팀 ‘모먼트’의 예시 데이터를 사용한 YMS 로컬 시연입니다.</p>
      <p>제가 검수를 요청하면 운영자의 일정표에 확인할 작업이 뜹니다.</p>
      <Gallery items={ymsCaptures.schedule} />
      <p>편집본을 보내고 나면 이런 답이 오기도 합니다.</p>
      <blockquote>“좋아요. 2분 15초에 나오는 책 제목만 조금 더 길게 보여 주세요.”</blockquote>
      <p>이러면 다시 제 차례입니다. 책 표지가 나오는 장면을 2초 늘려서 검수를 요청했습니다.</p>
      <p>그래서 편집본을 보내고 검수를 기다리는 동안에도 이 작업을 오늘 마감 목록에 그대로 뒀습니다. 검수가 끝나야 목록에서 빠집니다. 나중에 제가 그날 무슨 일을 했는지 돌아볼 수 있게 달력에는 남겨 뒀고요.</p>
      <p><Link to="/projects/yms/cases/schedule">달력에는 보이는데 오늘 마감 목록에는 없는 작업</Link></p>
      <details>
        <summary>수정 요청이 왔을 때 채팅 연결이 끊겨 있었다면</summary>
        <p>접속이 끊긴 사이에 온 메시지를 못 보면 저는 책 표지가 그대로인 영상을 또 보내게 됩니다. 다시 연결되면 먼저 새 메시지를 받을 준비를 하고, 그동안 놓친 대화를 불러오도록 했습니다.</p>
        <p>WebSocket으로 연결한 뒤 STOMP 구독이 준비되면 REST API로 대화 이력을 다시 읽습니다. 두 브라우저에서 이전 대화가 복구되고 새 메시지도 들어오는지 확인했습니다.</p>
        <EvidenceLinks items={ymsCollaborationEvidence} />
      </details>
    </section>
    <section className="section">
      <h2>제가 받을 편집비가 그쪽에서 쓴 제작비입니다</h2>
      <p>‘연남동 독립서점’ 편을 맡길 때 이미 편집비를 <strong>22만 원</strong>으로 정해 뒀습니다. 검수가 끝나면 이 금액을 그대로 편집자의 정산 대상에 올리면 됩니다.</p>
      <Gallery items={ymsCaptures.payment} />
      <p>운영자 화면으로 가 보면 이 22만 원이 이미 제작비에 들어가 있습니다.</p>
      <figure className="yms-cost">
        <figcaption>‘연남동 독립서점’ 한 편에 들어간 돈</figcaption>
        <dl>
          <div><dt>영상 편집</dt><dd>22만 원</dd></div>
          <div><dt>썸네일</dt><dd>8만 원</dd></div>
          <div><dt>장비·음원·교통</dt><dd>10만 원</dd></div>
          <div><dt>총 제작비</dt><dd>40만 원</dd></div>
        </dl>
      </figure>
      <Gallery items={ymsCaptures.totals} />
      <p>이제 저한테 편집비를 보내시면 됩니다. 송금은 따로 하고 YMS에는 지급한 날짜를 적습니다. 검수가 끝난 날 이미 제작비에 22만 원이 들어갔으니까 오늘 돈을 보냈다고 또 22만 원을 더하면 곤란합니다.</p>
      <p><Link to="/projects/yms/cases/settlement">같은 작업이 두 번 정산되지 않도록 한 방법</Link></p>
      <details>
        <summary id="contract">정산을 확정하기 직전에 편집비가 바뀌면</summary>
        <p>제가 확인한 건 분명히 22만 원인데, 확정 버튼을 누르는 사이에 누가 금액을 바꿔 버리면 어떻게 될까요?</p>
        <p>서버에서 정산할 작업을 잠그고 초안과 최신 금액을 대조합니다. 금액이 달라졌으면 정산을 멈추고 다시 계산하라는 응답(409)을 보냅니다. Spring Boot에서 금액을 대조하고 확정하는 과정까지 하나의 MySQL 트랜잭션으로 묶었습니다.</p>
        <p>정산을 멈출 조건은 REST API 명세 13.5절에 적었습니다. <Link to="/productivity/design">명세가 바뀌면 한 곳에서만 고칠 수 있게</Link> 검증표에서는 정산 API를 다룬 13장으로 연결했습니다.</p>
        <EvidenceLinks items={ymsContractEvidence} />
      </details>
    </section>
    <section className="section">
      <h2>제가 얼마나 고생했는지는 조회수에 찍히지 않았습니다</h2>
      <p>예전에 <Link to="/experiences/resource-allocation">원본 17개를 맞춰 가며 영상 두 편을 만든 적</Link>이 있습니다. 꼬박 2주가 걸렸습니다만 조회수는 영 신통치 않았습니다.</p>
      <p>YMS를 처음 설계할 때는 조회수에 단가를 곱해서 예상 수익을 보여 주려고 했습니다. 그런데 이렇게 계산하면 협찬으로 받은 돈은 어디로 가고, 제가 편집에 쓴 돈은 어디로 갈까요?</p>
      <p>다음 영상의 소재를 고를 때는 YouTube에서 가져온 영상별 조회수와 좋아요 수, 댓글 수를 봅니다. 이번에도 그만큼 돈을 들여도 될지 궁금할 때는 장부에 적은 수익에서 제작비를 뺀 손익을 봅니다.</p>
      <Gallery items={ymsCaptures.budget} />
      <p>시연 장부에서 ‘연남동 독립서점’ 한 편만 보면 수익 80만 원에서 제작비를 빼고 40만 원이 남습니다. 그런데 협찬 한 건을 받고 세 편을 만들었다면 세 편을 다 합쳐 봐야 합니다. 그래서 여러 편이 비용이나 수익을 공유할 때만 <Link to="/projects/yms/cases/budget">프로젝트 그룹으로 묶었습니다.</Link></p>
      <h3>그런데 아까 만든 두 편 중 한 편은 어디에 넣죠?</h3>
      <p>처음에는 프로젝트 하나에 영상 주소를 하나만 넣을 수 있게 했습니다. 제가 직접 두 편으로 나눠 편집해 놓고도 말이죠.</p>
      <p>반대로 여러 날 촬영한 걸 모아서 한 편만 만들기도 합니다. 그래서 작업과 비용은 촬영한 프로젝트에 남기고 <Link to="/projects/yms/cases/publication">촬영분과 완성본, 유튜브에 올린 기록을 따로 관리했습니다.</Link></p>
    </section>
  </>;
}

/** 운영자와 편집자를 겸한 경험에서 제작팀별 권한과 데이터 분리를 설명한다. */
function YmsRedesign() {
  return <section className="section">
    <h2 id="design" tabIndex={-1}>막상 제가 쓰려고 보니 제 얘기부터 빠져 있었습니다</h2>
    <p>처음에는 새 기술을 공부할 겸 시작했습니다. 개인 프로필에 유튜브 채널과 수익 정보를 넣어 두면 제가 운영하는 채널을 관리하는 데는 별문제가 없었습니다.</p>
    <p>그러다 강사님이 실제로 배포까지 해 보면 어떻겠냐고 하셔서, 제가 일하던 방식대로 한번 써 보려고 했습니다.</p>
    <p><strong>그런데 저는 제 채널을 운영하면서 다른 채널 영상도 편집했습니다.</strong></p>
    <p>제가 편집을 맡은 팀에서 이번 달에 저한테 얼마를 줬는지는 알아야 합니다. 그렇다고 그 채널이 협찬을 얼마에 받았는지까지 제가 알아야 할 이유는 없습니다.</p>
    <p>일본에서 운송·창고 시스템을 개발할 때도 <Link to="/experiences/tenant-boundary">고객사마다 볼 수 있는 데이터</Link>를 구분했습니다. 이번에는 로그인한 사람은 저 하나인데, 어느 팀에 들어갔느냐에 따라 제가 할 수 있는 일이 달라집니다.</p>
    <p>그래서 채널과 장부를 개인 프로필에서 떼어 제작팀에 뒀습니다. 프로필에 적은 ‘영상 편집자’는 일감을 맡길 사람을 검색할 때만 씁니다.</p>
    <DataTable headings={['구분', '제 채널을 운영할 때', '다른 팀의 편집을 맡을 때']} rows={[
      ['직무', '영상 편집자', '같은 프로필로 참여'],
      ['제작팀', '소유자로서 장부와 정산 관리', '일반 멤버로서 제 정산만 조회'],
      ['프로젝트', '참여한 프로젝트에서 채팅', '참여 권한에 따라 편집(EDIT) 또는 조회(VIEW)'],
    ]} />
    <p>제가 제 채널의 장부를 열자마자 다른 팀으로 넘어가면 어떻게 될까요? 앞에서 요청한 장부가 뒤늦게 도착할 수 있습니다. 팀을 바꾸면 이전 화면을 비우고, 뒤늦게 온 응답도 버리도록 했습니다.</p>
    <p>블로그에 써 뒀던 설계를 저장소로 옮기면서 요구사항부터 <Link to="#wireframes">화면 와이어프레임</Link>, 데이터베이스와 API 명세까지 다시 작성했습니다.</p>
    <EvidenceLinks items={yms.evidence} />
  </section>;
}

/** 화면을 만들며 발견한 인계 조건과 명세에 따라 구현한 서버의 동작을 연결한다. */
function YmsApproach() {
  return <section className="section">
    <h2 id="approach" tabIndex={-1}>이미 끝난 영상까지 넘겨주고 나가야 할까?</h2>
    <p>서버를 만들기 전에 임시 데이터로 멤버 목록과 프로젝트 상세 화면을 연결해 봤습니다. 그리고 팀에서 나가 보려고 했습니다.</p>
    <p>그제야 제가 맡은 프로젝트를 누구한테 어떻게 넘겨줄지 정해 놓지 않았다는 걸 알았습니다.</p>
    <p>진행 중인 프로젝트야 당연히 넘겨줘야 합니다. 그런데 이미 보관함에 넣어 둔 건요?</p>
    <p>다 만든 영상도 나중에 수정 요청이 오면 누군가는 다시 열어 봐야 합니다. 그래서 <Link to="/projects/yms/cases/ownership">보관한 프로젝트도 인계 대상에 넣었습니다.</Link></p>
    <p>멤버 목록에서 제가 맡은 프로젝트를 찾아 다른 편집 권한자에게 넘긴 뒤에야 탈퇴할 수 있게 했습니다. 프론트엔드에서는 이렇게 직접 화면을 써 보다가 빠진 게 보이면 이슈를 하나씩 등록했습니다.</p>
    <h3>그런데 관리자가 저를 내보내면요?</h3>
    <p>제 화면에서 탈퇴 버튼만 막아 봐야 관리자가 쓰는 화면에는 아무 영향이 없습니다. 하필 그때 다른 사람이 저한테 프로젝트를 넘기면 팀을 떠난 제가 프로젝트 소유자로 남을 수도 있습니다.</p>
    <p>서버 쪽은 순서를 바꿨습니다. 탈퇴와 멤버 제외 양쪽에서 참여를 끝내기 직전에 프로젝트를 잠그고 소유권을 다시 확인하도록 명세부터 썼습니다. 권한과 예외, 어디까지 한 트랜잭션으로 처리할지도 정했습니다.</p>
    <p>이 명세로 AI에 백엔드 구현을 맡겼습니다. 다섯 묶음의 구현이 끝난 뒤 병합하기까지 리뷰와 수정, 테스트 보강을 다섯 차례 요청했습니다.</p>
    <p>서버 통합 테스트에서는 멤버를 제외하는 요청과 그 사람에게 프로젝트를 넘기는 요청을 동시에 보냈습니다. 팀을 떠난 사람이 프로젝트 소유자로 남는 일은 없었습니다.</p>
    <details>
      <summary>화면에서 발견한 문제부터 서버 테스트까지</summary>
      <EvidenceLinks items={ymsProcess}>
        <li><Link to="/productivity/design">요구사항부터 테스트까지 같은 인계 규칙을 따라간 기록</Link></li>
      </EvidenceLinks>
    </details>
    <details>
      <summary id="review">AI 코드 리뷰 중에 다시 확인한 YouTube 조회 권한</summary>
      <p>같은 영상의 조회수를 두 사람이 동시에 확인하면 YouTube에는 한 번만 물어보면 됩니다. 그런데 답이 오는 사이에 먼저 요청한 사람이 팀을 나가 버리면 어떻게 될까요?</p>
      <p>그 사람에게 저장할 권한이 없다고 조회 결과까지 버리면, 두 번째 사람은 멀쩡히 팀에 남아 있는데도 조회수를 갱신하지 못합니다.</p>
      <p>AI가 작성한 코드를 검토하면서 두 사람이 조회 결과만 공유하고, 저장 직전에 각자 권한을 다시 확인하도록 수정과 테스트 추가를 요청했습니다.</p>
      <p>서버 회귀 테스트에서 첫 요청자의 권한을 회수했습니다. 외부 조회는 한 번이었고 두 번째 요청자가 결과를 저장했습니다. 요청자가 한 명뿐일 때는 권한을 잃으면 아무것도 저장되지 않았습니다.</p>
      <EvidenceLinks items={ymsSync} />
    </details>
    <h3 id="decisions" tabIndex={-1}>기술 사례 5편</h3>
    <ProjectCaseList project={yms.id} />
  </section>;
}

/** 본문은 제작 경험 순서로 읽고 시연 자료와 배포 환경의 검증을 구분한다. */
function YmsDetail() {
  return <article className="yms-detail">
    <YmsOpening />
    <YmsProductionStory />
    <YmsTeamPractice />
    <YmsRedesign />
    <YmsWireframes />
    <YmsApproach />
    <section className="section yms-verification">
      <h2 id="verification" tabIndex={-1}>직접 배포하고 두 계정으로 써 봤습니다</h2>
      <p>처음엔 혼자서 이슈를 네 개 만들었는데, 이번에는 혼자서 계정을 두 개 만들었습니다.</p>
      <p>AWS EC2에 배포한 뒤 한쪽에서 제작팀 초대를 보내고 다른 쪽에서 수락했습니다. 제가 저한테 일을 맡기고, 다시 계정을 바꿔서 그 일이 들어왔는지 확인했습니다.</p>
      <p>앞에서 보여 드린 시연 화면에는 예시 데이터를 썼습니다. 배포한 서비스에서는 실제 공개 영상으로 YouTube 연동까지 시험해 봤습니다.</p>
      <p>개인 프로젝트라 운영 비용을 생각해 웹과 API, DB를 EC2 한 대에 뒀습니다. GitHub Actions로 웹과 API를 함께 배포하고, DB 변경 이력이 같을 때만 이전 이미지로 자동 복구하도록 했습니다.</p>
      <figure className="system-map">
        <figcaption>YMS 요청이 화면에서 저장소까지 가는 길</figcaption>
        <div className="system-node"><strong>브라우저</strong>React · TypeScript</div>
        <div className="system-connection">↕ Caddy를 통한 HTTPS · WebSocket 통신</div>
        <div className="system-host">
          <strong>AWS EC2 한 대 · Docker Compose</strong>
          <div className="system-path">
            <div className="system-node"><strong>Caddy</strong>화면 제공 · 요청 전달</div>
            <span>REST · STOMP</span>
            <div className="system-node"><strong>Spring Boot</strong>권한 확인 · 업무 처리</div>
            <span>JPA</span>
            <div className="system-node"><strong>MySQL</strong>작업 · 정산 · 대화</div>
          </div>
        </div>
        <div className="system-connection">↕ Spring Boot 외부 연동</div>
        <div className="system-apis">
          <div className="system-node"><strong>Google OIDC</strong>로그인 · 계정 연결</div>
          <div className="system-node"><strong>YouTube Data API</strong>공개 영상 지표 조회</div>
        </div>
      </figure>
      <EvidenceLinks items={ymsOperations} />
      <h3>로컬과 EC2에서 각각 확인한 내용</h3>
      <div className="table-scroll"><table>
        <thead><tr><th>환경과 기록</th><th>확인한 동작</th></tr></thead>
        <tbody>{ymsResults.map(({ environment, release, result, evidence }) => <tr key={environment}>
          <th scope="row">{environment}
            {release && <a href={release.url}>{release.action} <code>{release.label}</code></a>}
            <a href={evidence.url}>{evidence.label}</a>
          </th>
          <td>{result}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <Link to="/projects">프로젝트 목록</Link>
  </article>;
}

/** 동일한 본문 안에서 각 섹션을 스크롤하고 키보드 포커스를 옮긴다. */
function ProjectSections({ sections }: { sections: string[][] }) {
  return <nav className="section-jump" aria-label="프로젝트 페이지 목차">
    {sections.map(([id, label]) => <button type="button" key={id} onClick={() => {
      const heading = document.getElementById(id);
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    }}>{label}</button>)}
  </nav>;
}

/** 프로젝트 서사 속에 기능 화면, 기여, 기술 도식, 검증을 배치한다. */
function ProjectDetail() {
  const { projectId } = useParams();
  const project = projects.find((item) => item.id === projectId);
  if (project?.id === 'stockflow') return <StockFlowDetail project={project} />;
  if (project?.id === 'creature') return <CreatureDetail project={project} />;
  if (project?.id === 'study-room') return <StudyRoomDetail project={project} />;
  return <NotFound recovery="/projects" label="프로젝트 목록" />;
}

/** 사례의 전체 제목을 표시하고 해당 영역 아래의 상세 주소로 이동한다. */
function CaseList({ items }: { items: readonly Pick<Case, 'id' | 'title' | 'summary'>[] }) {
  return <ul className="case-list">{items.map((item) => <li key={item.id}>
    <Link to={'/experiences/' + item.id}>{item.title}</Link><p>{item.summary}</p>
  </li>)}</ul>;
}

/** 현업 개발과 제품·데이터 경험을 프로젝트와 별도로 탐색한다. */
function ExperienceIndex() {
  const { search } = useLocation();
  const activeArea = new URLSearchParams(search).get('area');
  if (activeArea === 'productivity') return <Navigate replace to="/productivity" />;
  const selected = experiences.find((area) => area.id === activeArea);
  const filters = <nav className="section-jump" aria-label="경험 분류">
    <Link to="/experiences" aria-current={!selected ? 'page' : undefined}>전체</Link>
    {experiences.map((area) => <Link key={area.id} to={'/experiences?area=' + area.id} aria-current={selected === area ? 'page' : undefined}>{area.title}</Link>)}
  </nav>;
  if (selected) return <ExperienceCollection key={selected.id} area={selected}>{filters}</ExperienceCollection>;
  return <Page title="경험 사례집">
    {filters}
    {experiences.map((area) => <section className="section" key={area.id}>
      <h2>{area.title}</h2><p>{area.summary}</p>
      <CaseList items={area.items} />
      {area.id === 'product-data' && <p><Link to="/projects/yms/cases/publication">YMS에서 여러 촬영분과 본편·쇼츠의 게시 이력을 연결한 방법</Link></p>}
    </section>)}
  </Page>;
}

/** 각 프로젝트의 기술 사례와 그 글을 찾을 수 있는 목차를 연결한다. */
function ProjectCaseDetail() {
  const { projectId, caseId } = useParams();
  const project = portfolioProjects.find((item) => item.id === projectId);
  const item = project && getProjectCases(project.id).find((candidate) => candidate.id === caseId);
  if (!project || !item) return <NotFound recovery="/projects" label="프로젝트 목록" />;
  return <article className={'case-' + project.id} data-case={item.id}>
    <p className="breadcrumb"><Link to={'/projects/' + project.id}>{project.title}</Link> / 기술 사례 · {item.topic}</p>
    <Page title={item.title}>
      {!('project' in item) ? <YmsCaseStory item={item} />
        : item.project === 'stockflow' ? <StockFlowCaseStory item={item} />
          : item.project === 'study-room' ? <StudyCaseStory item={item} />
            : <CreatureCaseStory item={item} />}
      <EvidenceLinks items={item.evidence} />
      <Link className="case-return" to={caseIndexPath(project.id)}>프로젝트의 기술 사례 목록</Link>
    </Page>
  </article>;
}

/** 프로젝트와 별개로 쌓은 작업 경험의 상세. */
function ExperienceDetail() {
  const { caseId } = useParams();
  if (isProductivityTopic(caseId)) return <Navigate replace to={'/productivity/' + caseId} />;
  const area = experiences.find((group) => group.items.some((item) => item.id === caseId));
  const item = area?.items.find((candidate) => candidate.id === caseId);
  if (!area || !item) return <NotFound recovery="/experiences" label="경험 목록" />;
  return <ExperienceArticle area={area} story={item} />;
}

/** 이전 Engineering 주소를 사례의 현재 소속으로 연결한다. */
function LegacyCase() {
  const { caseId } = useParams();
  if (isProductivityTopic(caseId)) return <Navigate replace to={'/productivity/' + caseId} />;
  const project = projects.find(({ id }) => getProjectCases(id).some((item) => item.id === caseId));
  if (project && caseId) return <Navigate replace to={casePath(project.id, caseId)} />;
  if (experiences.some((area) => area.items.some((item) => item.id === caseId))) return <Navigate replace to={'/experiences/' + caseId} />;
  return <NotFound recovery="/experiences" label="경험 목록" />;
}

/** 주소로 접근할 수 없는 페이지에서 관련 목록으로 돌아갈 경로를 제공한다. */
function NotFound({ recovery = '/', label = '홈으로' }: { recovery?: string; label?: string }) {
  return <Page title="페이지를 찾을 수 없습니다"><Link to={recovery}>{label}</Link></Page>;
}

createRoot(document.getElementById('root')!).render(<HashRouter><Layout /></HashRouter>);
