import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useMatch, useParams } from 'react-router-dom';
import { career, credentials, profile, projects, skills, type Case, type Evidence, type SkillExample } from './content';
import { dossiers, getProjectCases, teamSkills, type Capture } from './casebook';
import { yms, ymsCaptures, ymsCover, ymsDecisions, ymsDesignTrail, ymsHeadline, ymsRequirements, ymsOperations, ymsProcess, ymsResults, ymsSections, ymsSkills, ymsSync, ymsTeamEvidence, ymsWireframeIndex, ymsWireframes } from './yms';
import { experienceDiagrams, experiences } from './experiences';
import { DecisionDiagram, Gallery, GrowthFilm, mediaPath } from './exhibits';
import { StockFlowCaseDemo, StockFlowDemos } from './StockFlowDemos';
import { careerChapters, careerHighlights, careerStages, contentCareer } from './career-detail';
import { bootstrapper, bootstrapperArchitecture, bootstrapperDecisions, bootstrapperNotes, bootstrapperProof, bootstrapperReview, bootstrapperSteps } from './bootstrapper';
import { contractCaptures, contractExample, projectDesigns, workflowProof } from './design-evidence';
import { practiceHistory, practicePrinciples, productivityTopics, projectProcesses, protocols, reviewDiagram, setupCaptures, workChanges } from './practice';
import { CaseShortcuts, FieldRuleExample, RoleGuide } from './guides';
import './styles.css';
import './practice.css';

interface OutlineItem { url: string; label: ReactNode; children?: OutlineItem[] }

// 목차, 홈 카드, 프로젝트 목록, 인쇄본에서 대표작과 프로젝트 분류를 공유한다.
const flagshipProject = { ...yms, category: '개인 프로젝트', menuTitle: 'YMS', cover: ymsCover };
const teamProjects = projects.map((project) => ({
  ...project, category: '팀 프로젝트', menuTitle: project.title,
  cover: dossiers[project.id].cover, summary: dossiers[project.id].strap,
}));
const portfolioProjects = [
  flagshipProject,
  ...teamProjects,
  { ...bootstrapper, category: '개인 프로젝트', menuTitle: bootstrapper.title, cover: setupCaptures[0] },
];

const menus: OutlineItem[] = [
  { url: '/', label: 'Home' },
  { url: '/productivity', label: '설계와 AI 활용', children: productivityTopics.map(({ id, title }) => ({ url: '/productivity/' + id, label: title })) },
  { url: '/projects', label: 'Projects', children: portfolioProjects.map((project) => {
    const children = project.id === yms.id
      ? ymsDecisions.map(({ id, label }) => ({ url: '/projects/yms#' + id, label }))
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
    const title = pathname === '/projects/yms' ? 'YMS · ' + heading : heading;
    document.title = pathname === '/' || !title ? '이희백 · 개발자 포트폴리오' : title + ' · 이희백';
    const initial = first.current;
    first.current = false;
    // 같은 링크를 다시 눌러도 경로형 목차와 해시 링크가 한 번만 이동하도록 처리한다.
    const id = hash.slice(1) || topic;
    const section = id && document.getElementById(id);
    if (section && main.current?.contains(section)) {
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
            <Route path="/print" element={<Print />} />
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

/** 외부 근거는 해당 사례와 함께 탐색할 수 있게 표시한다. */
function EvidenceLinks({ items, children }: { items: Evidence[]; children?: ReactNode }) {
  return !!items.length && <ul className="links">
    {items.map((item) => <li key={item.url}><a href={item.url}>{item.label}</a></li>)}
    {children}
  </ul>;
}

/** 첫 문장과 인물만 상단에 두고 프로젝트와 경험은 본문에서 이어 간다. */
function Home() {
  return <>
    <header className="hero identity-hero">
      <p className="eyebrow">{profile.name} · {profile.role} <span>{profile.career}</span></p>
      <h1>{profile.headline.map((line, index) => <span key={line}>{index === 0 ? '' : ' '}{line}</span>)}</h1>
      <div className="identity-portrait">
        <img src="./profile/portrait.jpg" alt={profile.name + ' 증명사진'} width={413} height={531} decoding="async" />
      </div>
    </header>
    <div className="project-exhibits">
      <ProjectCard project={flagshipProject}>
        <p>약 6년간 영상을 편집하고 채널을 운영하며 마감표에 적은 일을 정산서에 또 적었습니다. <strong>YMS에서는 검수를 마친 작업 하나로 편집자의 정산과 운영자의 제작비를 함께 계산합니다.</strong></p>
        <p>그런데 혼자 쓰던 개발 방식을 팀에 옮기자 이번에는 제가 같은 설명을 반복하고 있었습니다.</p>
      </ProjectCard>
      <section className="identity-practice">
        <h2>동료들이 매일 하던 일부터 자동화했습니다</h2>
        <p>일본에서 업무 시스템을 개발할 때, 개발자는 화면마다 같은 검증 코드를 쓰고 주문 담당자는 매일 신청 수량을 집계했습니다. 지금은 팀을 꾸릴 때마다 되풀이하는 준비도 줄이고 있습니다.</p>
        <PracticePrinciples />
      </section>
      {teamProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
    </div>
    <RoleGuide />
    <section className="section">
      <h2>일하는 방식을 바꾼 질문들</h2>
      <ol className="practice-history">{practiceHistory.map((item) => <li key={item.label}>
        <p className="eyebrow">{item.label}</p><h3><Link to={item.path}>{item.heading}</Link></h3><p>{item.detail}</p>
      </li>)}</ol>
      <p className="home-closing">같은 코드를 다시 쓰는 것보다, 다시 쓸 일이 없게 만드는 과정이 더 재미있습니다.</p>
    </section>
  </>;
}

/** 화면에서는 자동화 사례로 바로 이동하고, 인쇄본에서는 하단의 대표 사례 링크를 사용한다. */
function PracticePrinciples({ linked = true }: { linked?: boolean }) {
  return <dl className="practice-principles">{practicePrinciples.map((item) => <div key={item.title}>
    <dt>{linked ? <Link to={item.path}>{item.title}</Link> : item.title}</dt><dd>{item.description}</dd>
  </div>)}</dl>;
}

/** 목록 카드에서 기능 화면의 주요 영역을 제품별 초점에 맞춰 표시한다. */
function ProjectCover({ capture, priority }: { capture: Capture; priority: boolean }) {
  return <div className="project-cover">
    <img loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" src={mediaPath(capture.key, capture.extension)} alt={capture.label} />
  </div>;
}

/** 홈에서는 제작 경험으로, 프로젝트 목록에서는 설계 범위로 대표작을 소개한다. */
function ProjectCard({ project, children }: { project: typeof portfolioProjects[number]; children?: ReactNode }) {
  const flagship = project.id === yms.id;
  return <article className={'project-teaser project-' + project.id}>
    <div className="teaser-copy">
      <p className="eyebrow">{flagship ? '대표작 · 개인 프로젝트 · 유튜브 제작 관리' : project.team}</p>
      <h2><Link to={'/projects/' + project.id}>{flagship ? 'YMS · ' + ymsHeadline : project.title}</Link></h2>
      {children ?? <p>{project.summary}</p>}
      {flagship
        ? <Link className="teaser-design" to="/projects/yms#design">실무에서 쓰려면 왜 설계부터 다시 해야 했을까?</Link>
        : <p className="teaser-stack">{project.stack}</p>}
    </div>
    <ProjectCover capture={project.cover} priority={flagship} />
  </article>;
}

type TableValue = string | Evidence | { label: string; evidence: Evidence[] };
type TableRow = TableValue[];

/** 연결할 근거가 있는 표 항목만 링크로 만든다. */
function tableCell(value: TableValue) {
  if (typeof value === 'string') return value;
  if ('evidence' in value) return <>{value.label}<EvidenceLinks items={value.evidence} /></>;
  return <a href={value.url}>{value.label}</a>;
}

/** 인쇄본에서는 첫 열의 제목을 통해 해당 프로젝트나 사례로 이동할 수 있다. */
function DataTable({ headings, rows }: { headings: string[]; rows: TableRow[] }) {
  return <div className="table-scroll"><table>
    <thead><tr>{headings.map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...rest]) => <tr key={typeof first === 'string' ? first : first.label}>
      <th scope="row">{tableCell(first)}</th>
      {rest.map((cell, index) => <td key={headings[index + 1]}>{tableCell(cell)}</td>)}
    </tr>)}</tbody>
  </table></div>;
}

/** 경력 페이지와 인쇄 요약에서 같은 기간과 직무를 보여준다. */
function CareerSummary() {
  return <div className="career-summary"><DataTable headings={['기간', '역할', '업무']} rows={career} /></div>;
}

/** 업무 흐름과 교육·자격을 경력 페이지에 제공한다. */
function Career() {
  return <Page title="개발 경력 6년 6개월" lead="일본에서 업무 시스템을 유지보수하며 여러 개발자가 함께 쓰는 기반을 만들었습니다. 이후 약 6년간 영상 편집과 채널 운영을 병행했습니다. 편집자의 정산과 운영자의 제작비 계산에 같은 기록을 두 번 쓰던 일을 줄이려고 개발로 돌아왔습니다.">
    <CareerSummary />
    <section className="section">
      <h2>일본 IT 기업 · 시스템 엔지니어</h2>
      <ol className="career-growth">{careerStages.map(([stage, description]) =>
        <li key={stage}><h3>{stage}</h3><p>{description}</p></li>
      )}</ol>
      <ul className="links">
        <li><Link to="/experiences/metadata-core">메타테이블 설계와 협력사 도구</Link></li>
        <li><Link to="/experiences/tenant-boundary">고객사별 조회 조건</Link></li>
        <li><Link to="/experiences/lunch-order">주문 집계와 발송 자동화</Link></li>
      </ul>
      {careerChapters.map(({ title, rows }) => <div className="career-chapter" key={title}>
        <h3>{title}</h3><DataTable headings={['업무', '수행 내용']} rows={rows} />
      </div>)}
      <p><Link to="/experiences?area=professional">현업 문제 해결 사례</Link></p>
    </section>
    <section className="section">
      <h2>프리랜서 영상 편집·채널 운영</h2>
      <p>콘텐츠 기획, 편집, 데이터 분석, 제작 일정 관리를 하나의 작업으로 운영했습니다.</p>
      <DataTable headings={['업무', '수행 내용']} rows={contentCareer} />
      <p><Link to="/experiences?area=product-data">제품·데이터 경험 사례</Link></p>
    </section>
    <section className="section">
      <h2>영상 제작 6년을 개발로 이어 간 과정</h2>
      <p>11월에 검수를 마치고 12월에 편집비를 받으면, 운영자는 11월 제작비에, 편집자는 12월 입금 내역에 같은 작업을 기록합니다. 두 역할을 모두 맡아 본 경험이 YMS에서 완료일과 지급일을 나눈 이유입니다.</p>
      <p>YMS를 여러 제작팀이 함께 쓰는 서비스로 확장할 때는 일본에서 <Link to="/experiences/tenant-boundary">고객사별로 데이터를 구분했던 경험</Link>을 살렸습니다. 한 사람이 여러 팀에서 일해도 각 팀의 장부와 권한을 분리했습니다.</p>
      <p><Link to="/projects/yms">YMS에서 두 팀으로 이어진 개발 방식 보기</Link></p>
    </section>
    <section className="section"><h2>학력·교육·자격</h2><p>동아대학교 컴퓨터공학과 학사 · 2014년 졸업</p>
      <p>코리아AI아카데미 · 공공데이터 융합 생성형 AI 활용 풀스택 개발자 양성과정 · 2026.07–2027.01</p>
      <p>스터디룸 예약 관리 시스템, 다 같이 키우는 생명체, <Link to="/projects/stockflow#process">StockFlow</Link>까지 세 프로젝트에서 팀장을 맡았습니다. StockFlow에서는 다섯 명이 함께 설계하고, 각자 만든 기능을 연결해 시험할 조건을 정했습니다.</p>
      <ul>{credentials.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  </Page>;
}

/** 같은 행에서 기술을 적용한 사례와 이를 확인할 코드와 검증 기록을 연결한다. */
function SkillTable({ rows }: { rows: SkillExample[] }) {
  return <DataTable headings={['기술', '적용한 작업과 검증 자료']}
    rows={rows.map(([name, label, evidence]) => [name, { label, evidence }])} />;
}

/** 활용 맥락별 기술을 표시한다. */
function Skills() {
  return <article className="skills-detail"><Page title="기술과 활용 범위" lead="제가 직접 구현한 범위와 AI에 구현을 맡기고 설계·검증을 담당한 범위를 구분했습니다.">
    <h2>직접 구현한 세 가지 사례</h2>
    <ul className="implementation-examples">
      <li><Link to="/experiences/metadata-core">PHP · FuelPHP</Link>필드 정의 하나로 입력 화면과 서버 검증을 구성하는 공통 코어를 만들었습니다.</li>
      <li><Link to="/experiences/tenant-boundary">Laravel</Link>차세대 제품의 공통 코어를 다시 구현하고, 팀과 함께 고객사별 조회 조건을 공통화했습니다.</li>
      <li><Link to="/projects/study-room/cases/reservation">Java · JDBC</Link>방을 잠근 뒤 예약 시간의 겹침을 검사하고 저장하는 로직을 직접 구현했습니다. 자동 테스트 작성은 AI에 맡겼습니다.</li>
    </ul>
    <h2>업무별 기술과 역할</h2>
    <DataTable headings={['맡은 일', '적용 경험과 기술']} rows={skills} />
    <ul className="links">
      <li><Link to="/experiences/metadata-core">협력사도 직접 쓰는 설정 도구</Link></li>
      <li><Link to="/productivity/execution-contract">팀이 함께 쓴 공통 코드와 연동 예제</Link></li>
      <li><Link to="/projects/bootstrapper#setup">협업 환경을 자동화한 범위</Link></li>
    </ul>
    <section className="section">
      <h2>대표작 YMS · 개인 프로젝트</h2>
      <SkillTable rows={ymsSkills} />
      <ul className="links">
        <li><Link to="/projects/yms#review">YMS의 AI 구현 검토와 회귀 테스트</Link></li>
        <li><Link to="/projects/yms#verification">YMS 배포와 환경별 검증 기록 보기</Link></li>
      </ul>
    <h2>현업과 팀 프로젝트, 개발 도구의 구현 사례</h2>
    <p><Link to="/projects/stockflow/cases/connection-pool">Spring · 동시 조회에서 DB 연결이 부족했던 이유</Link></p>
    <p><Link to="/projects/creature/cases/photo-retention">Spring · 사진 정리와 재시도</Link></p>
    <SkillTable rows={[...teamSkills, ['PowerShell · GitHub CLI', 'GitHub Project Bootstrapper의 설정 순서를 설계하고 Codex가 작성한 코드를 실제 GitHub 프로젝트에서 검증했습니다.', bootstrapperReview]]} />
    <p><Link to="/projects/bootstrapper#review">PowerShell로 GitHub 설정을 자동화한 방법</Link></p>
    </section>
  </Page></article>;
}

/** 설계를 팀과 맞추고 AI의 구현을 검토하는 과정을 실제 문서와 연결한다. */
function Productivity() {
  const { topic } = useParams();
  const selected = productivityTopics.find((item) => item.id === topic);
  if (topic && !selected) return <NotFound recovery="/productivity" label="설계와 AI 활용으로" />;

  const [planning, foundation, implementation] = protocols;
  return <article className="design-practice">
    <header className="page-heading">
      <h1>설계와 AI 활용</h1>
      <p className="lead"><strong>{profile.design}</strong> 같은 업무 규칙을 화면 담당자와 서버 담당자에게 매번 따로 설명하면, 규칙이 바뀔 때마다 다시 모여서 서로의 작업을 맞춰야 합니다.</p>
      <p>그래서 한 화면을 놓고 사용자의 일을 끝까지 따라갑니다. 함께 정한 규칙이 어느 화면과 데이터, API에 영향을 주는지 연결해 둡니다. 그 기준으로 AI에 구현을 맡기고, 제가 직접 동작을 검증합니다.</p>
    </header>
    <section className="section practice-evolution">
      <h2 id="evolution" tabIndex={-1}>프로젝트가 바뀔 때마다 무엇을 가져갔나</h2>
      <ol className="work-changes">{workChanges.map(([label, problem, action, path]) =>
        <li key={path}><Link to={path}>{label}</Link><span>{problem} <strong>{action}</strong></span></li>
      )}</ol>
    </section>
    <section className="section">
      <h2>구현 전에 어디까지 정할까?</h2>
      <p>화면을 써 봐야 알 수 있는 일은 먼저 작게 만들어 봅니다. 여러 사람이 나눠 구현하거나 한 번 저장하면 되돌리기 어려운 일은 시작 전에 기준을 맞춥니다.</p>
      <DataTable headings={['개발 상황', '먼저 정한 범위와 이유']} rows={[
        ['스터디룸 · 3인 팀', '예약과 환불을 나눠 맡아도 결과가 이어져야 했습니다. 권한과 상태 변화, 화면 흐름을 중심으로 Wiki를 정리하고 이슈마다 완료 조건을 적었습니다.'],
        ['YMS · 화면 탐색', '편집자가 어느 단계에서 막힐지 보려고 모의 응답으로 화면부터 연결했습니다. 빠진 절차를 발견할 때마다 이슈로 다뤘습니다.'],
        ['YMS · 서버 구현', '탈퇴와 멤버 제외가 같은 소유권 규칙을 지켜야 했습니다. 두 요청에서 언제 다시 확인하고 어디까지 함께 저장할지 명세에 먼저 적었습니다.'],
      ]} />
    </section>
    <section className="section workflow-overview">
      <h2>팀이 함께 설계하고 각자 구현하는 방법</h2>
      <p>두 팀을 거치며 매번 설명하던 작업 순서를 세 단계로 정리했습니다. 각 단계에서 팀이 함께 결정할 일과 AI에 맡길 일을 구분했습니다.</p>
      <nav className="workflow-map" aria-label="세 가지 개발 프로토콜">
        {protocols.map(({ id, title, goal }) => <Link key={id} to={'/productivity/' + id} aria-current={topic === id ? 'location' : undefined}>
          <strong>{title}</strong><span>{goal}</span>
        </Link>)}
      </nav>
    </section>
    <section className="section design-trace">
      <h2 id="design" tabIndex={-1}>YMS를 여러 제작팀이 함께 쓰려면 무엇부터 바꿔야 할까?</h2>
      <p><strong>제작팀 중심으로 권한과 데이터 구조를 설계했습니다.</strong> 팀을 떠나는 멤버가 맡던 프로젝트 하나를 따라가면, 같은 규칙이 화면에서 데이터베이스까지 어떻게 이어지는지 볼 수 있습니다.</p>
      <p>유튜브 제작 관리 업무를 <a href={ymsRequirements}>요구사항 66개 항목</a>으로 정리하고 <Link to="/projects/yms#wireframes">화면 13종</Link>을 설계했습니다. 각 역할에 허용한 동작이 화면과 서버에서 일치하도록 <Link to="/projects/yms#design">API와 검증 기준까지 연결했습니다.</Link></p>
      <h3>팀원이 떠나도 진행 중인 작업은 이어져야 합니다</h3>
      <p>탈퇴 확인창을 연 사이에 새로 맡은 프로젝트가 생길 수 있습니다. 서버가 탈퇴를 처리하기 직전에 소유권을 다시 확인하도록 했습니다.</p>
      <ol className="design-trail">
        {ymsDesignTrail.map(({ label, url, decision }) => <li key={url}>
          <a href={url}>{label}</a><span>{decision}</span>
        </li>)}
      </ol>
      <p className="design-feedback">교육 과정에서 강사님이 가장 놀라워한 점은 설계의 범위였습니다. 사용자가 실제로 일하는 방식에서 출발해 화면과 서버가 같은 규칙을 따르는지 검증하는 과정까지 설계했습니다.</p>
      <p><Link to="/projects/yms#approach">YMS에서 화면과 서버의 개발 방식을 달리한 이유</Link></p>
    </section>
    <section className="section review-example">
      <h2 id="review-bottleneck" tabIndex={-1}>AI에 구현을 맡기기 전에 검토 기준부터 정합니다</h2>
      <p>영상을 편집할 때는 <Link to="/experiences/production-discovery">시청자 반응이 몰린 구간을 찾는 일</Link>을 도구에 맡겼습니다. 어떤 장면을 쓸지는 앞뒤 맥락을 보고 제가 결정했습니다.</p>
      <p>지금은 구현을 AI에 맡겨도 <strong>어디까지 바꿔도 되는지는 제가 정합니다.</strong> 작업이 중간에 멈춘다면 어떤 데이터가 남아야 할지 먼저 정하고, 그 상황을 재현해 AI가 작성한 코드가 기준을 지키는지 확인합니다.</p>
      <h3>자동화가 실패해도 팀은 계속 일할 수 있어야 합니다</h3>
      <p>팀의 GitHub 작업 보드를 자동으로 설정하려고 AI에 구현을 맡겼습니다. 실행해 보니 기존 보기를 지우는 요청이 실패했습니다. AI가 실제 API 응답에 없는 <code>deletedViewId</code>를 사용했습니다.</p>
      <p><strong>필드만 고치면 다음번엔 삭제가 성공합니다. 그다음 새 보기 생성이 실패하면 어떨까요?</strong> 팀이 쓰던 보기는 이미 사라진 뒤입니다.</p>
      <p>그래서 순서를 바꿨습니다. 새 보기 세 개를 모두 만들고 GitHub에서 실제로 조회한 뒤에만 기존 보기를 지우도록 했습니다.</p>
      <Link to="/projects/bootstrapper#review">수정한 코드와 GitHub에서 확인한 결과</Link>
    </section>
    <section className="section">
      <h2 id={planning.id} tabIndex={-1}>{planning.title}</h2>
      <h3>같은 화면을 보며 팀이 함께 설계했습니다</h3>
      <p>공동 육성 팀에서 제가 먼저 맞추고 싶었던 건 각자 떠올린 서비스의 모습이었습니다. 한 화면을 놓고 누가 어떤 버튼을 누를 수 있는지, 성공하면 어디로 가는지, 실패하면 어떤 상태로 남는지를 함께 정했습니다.</p>
      <p>첫날 제가 놓친 건 각 규칙을 어디에 남길지였습니다. 같은 규칙이 여러 문서에 흩어져 있어 한 곳만 고치면 팀원마다 다른 기준으로 구현할 수 있었습니다. 기능 번호를 유지한 채 요구사항에는 목표를, 업무 규칙에는 허용 조건을, API 문서에는 요청과 응답을 남겼습니다.</p>
      <p><Link to="/projects/creature/cases/contract">설계 문서를 정리하고도 이슈마다 같은 내용을 고치게 된 이유</Link></p>
      <Gallery items={[projectDesigns.creature.index]} kind="design-index" />
      <p>처음 프론트엔드를 맡은 팀원이 설계 문서를 어떻게 활용했는지는 <Link to="/projects/creature#process">공동 육성 팀의 워크숍 피드백</Link>에 담았습니다.</p>
      <EvidenceLinks items={workflowProof.design}>
        <li><Link to="/projects/stockflow#design">StockFlow의 실사 화면과 저장 조건을 나눈 과정</Link></li>
        <li><Link to="/projects/creature#design">공동 육성의 설계서와 그룹 생성 사례</Link></li>
        <li><Link to="/projects/study-room#design">스터디룸의 권한표와 데이터 설계</Link></li>
      </EvidenceLinks>
    </section>
    <section className="section">
      <h2 id={foundation.id} tabIndex={-1}>{foundation.title}</h2>
      <h3>팀원이 맡은 기능부터 시작할 수 있게 공통 기반을 준비했습니다</h3>
      <p>같은 인증과 오류 처리를 각자 만들면 나중에 다시 맞춰야 합니다. 공동 육성에서는 팀이 함께 쓸 부분을 먼저 정했습니다. 공통 API 호출 코드, 모의 응답과 실제 서버 연동 예제를 제공해 화면과 서버를 동시에 개발할 수 있게 했습니다.</p>
      <p>팀이 합의한 설계 중 이번에 구현할 범위만 골라 AI에 전달했습니다. 예를 들어 개발 환경과 테스트 환경 모두 MySQL을 쓰기로 했다면, 테스트용 데이터베이스를 따로 쓰는지까지 확인할 수 있어야 했습니다.</p>
      <DataTable headings={['문서', '무엇을 정하고 확인하는가']} rows={[
        ['팀 설계서', '기능과 권한, 화면 흐름, 데이터 구조, API와 코드 규칙을 팀이 함께 결정합니다.'],
        ['결정 기록', '선택한 이유를 남기고 변경할 때 영향을 받는 문서를 찾습니다.'],
        ['AI 구현 명세', '이번에 맡길 공통 코드와 선행 작업, 완료 조건을 설계 결정에 연결합니다.'],
        ['진행 기록', '작업을 다시 시작하기 전에 이슈와 PR에서 어디까지 반영했는지 대조합니다.'],
      ]} />
      <figure className="contract-example">
        <figcaption>공동 육성에서 AI에 전달한 명세 일부 · MySQL 환경 구성</figcaption>
        <pre><code>{contractExample}</code></pre>
      </figure>
      <Gallery items={[contractCaptures.team]} kind="design" />
      <EvidenceLinks items={workflowProof.foundation} />
    </section>
    <section className="section">
      <h2 id={implementation.id} tabIndex={-1}>{implementation.title}</h2>
      <h3>구현과 리뷰에 같은 완료 조건을 씁니다</h3>
      <p>공동 육성 프로젝트를 마친 뒤 이슈 단위로 구현과 리뷰를 이어 가는 절차를 정리했습니다. 작업 도중 결정이 바뀌면 처음 쓴 이슈만 보고 구현을 계속하기 어렵기 때문입니다.</p>
      <ol className="process-steps">
        <li><h3>구현 전</h3><p>이슈 본문과 이후 논의, 최신 설계와 실제 코드를 대조합니다. 이미 끝난 작업을 빼고 바꿀 동작과 유지할 동작을 정합니다.</p></li>
        <li><h3>구현과 검토</h3><p>AI에는 해당 이슈의 범위를 맡깁니다. 저는 변경된 코드를 읽고, 예외가 발생하는 시점과 그때 남아야 할 데이터를 명세와 비교합니다.</p></li>
        <li><h3>수정과 재검증</h3><p>규칙이 바뀌었다면 먼저 설계를 고칩니다. 수정한 코드로 문제가 생겼던 조건을 다시 만들고 기존 동작까지 확인한 뒤 병합합니다.</p></li>
      </ol>
      <details className="protocol-notes">
        <summary>세 프로토콜의 파일 목록과 초기 설계·기반 구현 문서 발췌 보기</summary>
        <Gallery items={[contractCaptures.files, contractCaptures.design, contractCaptures.foundation]} kind="design" />
      </details>
    </section>
    <section className="section">
      <h2 id="team-review" tabIndex={-1}>병렬로 개발하니 이번에는 리뷰가 밀렸습니다</h2>
      <p>공통 기반을 먼저 준비하니 여러 기능을 동시에 개발할 수 있었습니다. 그런데 검토 요청도 한꺼번에 왔습니다. 제가 맡은 구현을 계속하면 팀원들이 저를 기다려야 했습니다.</p>
      <p><strong>팀원의 다음 작업을 막는 변경부터 검토했습니다.</strong> 제 작업은 멈춘 지점과 남은 확인 사항을 적어 두고 다시 시작했습니다. <Link to="/projects/creature/cases/season-header">시즌 타이머 오류를 발견해 수정을 요청하고 다시 리뷰한 과정</Link></p>
      <DecisionDiagram diagram={reviewDiagram} />
      <Gallery items={[dossiers.creature.records[0]]} kind="records" />
      <EvidenceLinks items={workflowProof.review} />
    </section>
    <section className="section">
      <h2 id="bootstrapper" tabIndex={-1}>협업 환경 자동화</h2>
      <p>스터디룸 팀에서 작업 순서를 Wiki에 남겼습니다. 다음 팀을 꾸리면서 같은 환경을 또 준비해야 해서 저장소와 보호 규칙, Wiki와 작업 보드를 두 단계로 설정하는 도구를 설계했습니다.</p>
      <Link to="/projects/bootstrapper">GitHub Project Bootstrapper 개인 프로젝트 보기</Link>
    </section>
  </article>;
}

/** 직무별 바로가기와 대표작을 같은 프로젝트 목록에 제공한다. */
function Projects() {
  return <Page title="프로젝트" lead="YMS에서 시작한 설계 방식을 팀 프로젝트에 적용했습니다. StockFlow에서는 다섯 명이 정한 매장 업무 규칙을 화면과 서버로 나눠 구현하고 함께 시험했습니다.">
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

/** 채널을 운영하고 외주 편집을 하며 겪은 문제에 당시의 설계 결정과 시연 화면을 연결한다. */
function YmsProductionStory() {
  return <>
    <section className="section yms-scenario">
      <h2 id="screens" tabIndex={-1}>다음 편에도 2주를 쓸 만할까?</h2>
      <p>18명이 함께한 방송을 편집한 적이 있습니다. 각자 녹화한 원본 17개, 약 68시간 분량을 대조해 20분짜리 영상 두 편을 만들었습니다. 약 2주를 들였는데 조회수는 기대에 못 미쳤습니다.</p>
      <p>다음에는 시청자 반응이 좋았던 장면부터 골라 10분짜리 하이라이트를 만들었습니다. 일주일 만에 조회수가 수십만 회에 이르렀습니다.</p>
      <p><strong>어떤 장면을 살릴지는 알겠는데, 편집에 얼마까지 써도 될지는 여전히 몰랐습니다.</strong> 처음에는 조회수에 단가를 곱해 예상 수익을 보여 주려 했습니다. 그런데 이 계산에는 협찬으로 받은 돈도, 편집에 쓴 돈도 빠져 있었습니다.</p>
      <p>YMS에서는 소재를 고를 때 게시물별 조회수·좋아요·댓글을 봅니다. 예산을 잡을 때는 장부에 기록한 수익에서 직접 비용과 검수한 작업비를 뺀 손익을 확인합니다.</p>
      <p><Link to="/projects/yms/cases/budget">협찬 한 건으로 여러 편을 만들 때 손익 계산하기</Link></p>
      <p className="meta">아래는 가상 제작팀 ‘모먼트’의 ‘연남동 독립서점’ 편을 사용한 로컬 시연입니다. YouTube 지표는 모의 응답입니다.</p>
      <Gallery items={ymsCaptures.budget} />
      <h3>첫 설계대로라면 두 번째 영상을 어디에 넣을까?</h3>
      <p>한 번 촬영해 본편과 쇼츠를 만들기도 하고, 여러 날 찍은 장면을 한 편으로 엮기도 합니다. 작업과 비용은 촬영한 프로젝트에 한 번만 기록하고, 그 촬영분을 쓴 완성본을 모두 연결했습니다.</p>
      <p><Link to="/projects/yms/cases/publication">촬영분과 본편·쇼츠, 재업로드를 구분한 설계</Link></p>
    </section>
    <section className="section">
      <h2>오늘 마감인 편집본, 지금 누구 차례일까?</h2>
      <p>편집본을 넘기면 저는 검수를 기다리고 운영자는 영상을 확인해야 합니다. 이때 편집자가 검수를 요청한 기록이 곧바로 운영자의 검수 목록과 두 사람이 보는 일정에 반영되도록 했습니다. 편집자는 같은 달력에서 자기 작업만 추려 볼 수 있습니다.</p>
      <p><Link to="/projects/yms/cases/schedule">달력에 보여도 오늘 마감에서는 빼야 하는 작업</Link></p>
      <Gallery items={ymsCaptures.schedule} />
    </section>
    <section className="section">
      <h2>편집자에게는 22만 원, 운영자에게는 얼마일까?</h2>
      <p>외주 편집을 맡으면 검수를 마친 작업 중 어디까지 이번 정산에 들어갔는지 궁금했습니다. 제 채널에서 다음 영상을 기획할 때는 아직 송금하지 않은 편집비까지 알아야 했습니다.</p>
      <p>‘연남동 독립서점’ 편에서 책 제목이 보이는 장면을 2초 늘리고 검수를 통과하면 편집비 22만 원이 정산 대상이 됩니다. 운영자는 같은 작업을 포함해 한 편에 모두 40만 원을 썼다는 걸 바로 알 수 있습니다.</p>
      <figure className="yms-cost">
        <figcaption>검수를 마친 작업비와 장부에 입력한 직접 비용</figcaption>
        <dl>
          <div><dt>영상 편집</dt><dd>22만 원</dd></div>
          <div><dt>썸네일</dt><dd>8만 원</dd></div>
          <div><dt>장비·음원·교통</dt><dd>10만 원</dd></div>
          <div><dt>총 제작비</dt><dd>40만 원</dd></div>
        </dl>
      </figure>
      <p>송금이 다음 달로 넘어가도 제작비는 검수를 마친 달에 한 번만 잡습니다. 외부에서 송금을 마치면 YMS에는 지급 사실을 기록합니다.</p>
      <p><Link to="/projects/yms/cases/settlement">11월에 끝낸 편집비를 12월에 보낼 때 중복을 막는 방법</Link></p>
      <Gallery items={ymsCaptures.payment} />
    </section>
  </>;
}

/** 첫 팀에서 받은 질문으로 시작해 세 가지 설계 판단과 다음 팀에서의 변화를 연결한다. */
function YmsOpening() {
  return <>
    <header className="page-heading yms-opening">
      <p className="eyebrow">대표작 YMS · 개인 프로젝트 · 유튜브 제작 관리</p>
      <h1 id="process" tabIndex={-1}>{ymsHeadline}</h1>
      <p className="lead"><strong>“첫 이슈를 어디서 맡나요?”</strong> 제가 이슈를 쓰고 직접 구현할 때는 한 번도 나오지 않았던 질문입니다. 채팅에 쓴 답은 금방 묻혔습니다.</p>
    </header>
    <nav className="yms-decisions" aria-label="YMS 개발 과정">
      {ymsDecisions.map(({ id, label, answer }) =>
        <Link key={id} to={'#' + id}>
          <strong>{label}<span aria-hidden="true"> ↘</span></strong>
          <span>{answer}</span>
        </Link>)}
    </nav>
    <section className="section yms-transfer">
      <h2>제가 옆에서 설명하지 않아도 다음 일을 시작할 수 있을까?</h2>
      <p>8월부터 YMS에서 팀에 제안할 작업 방식을 먼저 써 봤습니다. 혼자서도 이슈에 완료 조건을 적고, 제 코드를 병합하기 전에 그 조건을 다시 확인했습니다. 예를 들어 편집본을 반려할 수 있어도 수정본을 다시 검수할 수 없다면 그 이슈는 끝난 게 아닙니다.</p>
      <ol className="process-steps">
        <li><h3>9월 · 스터디룸 팀에서 작업을 고르는 법부터 공유했습니다</h3>
          <p>첫 질문에 답하려고 YMS 보드에서 이슈 선택부터 PR 제출까지 시연하고, 순서를 팀 Wiki에 남겼습니다. <strong>팀원들이 보드에서 다음 작업을 직접 고르기 시작했습니다.</strong></p>
          <Link to="/projects/study-room#process">스터디룸에서 역할을 나누고 교차 테스트한 과정</Link></li>
        <li><h3>11월 · 공동 육성 팀에서 “서버가 완성될 때까지 무엇을 하면 되나요?”</h3>
          <p>다음 팀에서도 같은 준비가 필요해 <Link to="/projects/bootstrapper">저장소와 Wiki, 작업 보드 설정을 자동화하는 도구</Link>를 설계하고 팀에 적용했습니다. 이번에는 일을 맡고도 앞 작업을 기다리는 문제가 남았습니다.</p>
          <p>YMS에서 화면을 먼저 시험할 때 썼던 공통 API 클라이언트와 모의 응답(Mock)을 팀에 공유했습니다. 실제 서버 연동 예제도 함께 제공했습니다. <strong>팀원들은 서버가 완성되기 전에 화면 개발을 시작했습니다.</strong></p>
          <Link to="/projects/creature#process">공동 육성에서 병렬로 개발하고 밀린 리뷰를 처리한 과정</Link></li>
        <li><h3 id="contract" tabIndex={-1}>12월 · 다시 YMS로 돌아와서 바꾼 것</h3>
          <p>공동 육성 팀에서 제가 이슈마다 복사한 API 명세가 새 일거리가 됐습니다. 응답 필드가 바뀔 때마다 복사본을 찾아다니며 고쳐야 했습니다.</p>
          <p>YMS 백엔드에서는 요청과 응답을 REST 문서 한 곳에 정의했습니다. 정산 검증표에는 정산 API를 다룬 13장을 연결하고, 확정 요청이 들어왔을 때 어떤 조건에서 처리를 멈출지는 13.5절에 정리했습니다.</p></li>
      </ol>
      <EvidenceLinks items={ymsTeamEvidence} />
      <Gallery items={[dossiers['study-room'].records[0], { ...dossiers.creature.records[0], label: '공동 육성 팀 작업 칸반' }]} kind="records" />
    </section>
  </>;
}

/** 같은 인계 문제를 화면에서 발견하고 서버의 공통 규칙으로 확정한 과정을 비교한다. */
function YmsApproach() {
  return <section className="section">
    <h2 id="approach" tabIndex={-1}>프론트엔드와 백엔드를 다르게 개발한 이유</h2>
    <p><strong>프로젝트 소유자가 팀을 떠나면 누가 이어받을까?</strong> 멤버 목록과 프로젝트 상세 화면을 연결하다 이 질문에 대한 답이 빠져 있음을 발견했습니다.</p>
    <h3>프론트엔드 · 이슈 주도 개발(Issue-driven)</h3>
    <p>사용자가 어디서 막힐지 알아야 했습니다. 화면별 이슈를 열고 모의 응답으로 탈퇴 과정을 따라갔습니다. 멤버 목록에서 본인이 맡은 프로젝트를 찾아 다른 편집 권한자에게 넘긴 뒤 탈퇴하도록 정했습니다. 보관한 프로젝트도 다시 열 수 있어서 인계 대상에 넣었습니다.</p>
    <p>화면에서 결정한 내용이 바뀌면 다른 화면과 API 명세도 함께 수정했습니다. <Link to="/projects/yms/cases/ownership">인계 조건과 화면 흐름 보기</Link></p>
    <h3>백엔드 · 명세 주도 개발(Spec-driven)</h3>
    <p>본인이 탈퇴하든 관리자가 멤버를 제외하든 프로젝트에는 소유자가 남아야 합니다. 확인창을 연 사이에 누군가 소유권을 넘길 수도 있습니다. 두 요청 모두 참여를 끝내기 직전에 프로젝트를 잠그고 소유권을 다시 확인하도록 명세에 적었습니다.</p>
    <p>규칙이 한 번 빠지면 여러 기능에서 같은 문제가 생깁니다. 그래서 권한과 예외, 트랜잭션 범위까지 먼저 정하고 같은 명세로 AI에 백엔드 구현을 맡겼습니다. 다섯 묶음의 구현이 끝난 뒤 병합 전까지 리뷰와 수정, 테스트 보강을 다섯 차례 요청했습니다.</p>
    <p><Link to="/productivity/design">요구사항에서 화면·API·데이터·테스트까지 인계 규칙 따라가기</Link></p>
    <EvidenceLinks items={ymsProcess} />
    <div className="yms-review">
      <h3 id="review" tabIndex={-1}>AI 코드 리뷰 · YouTube 조회 도중 권한이 바뀐다면?</h3>
      <p>같은 게시물의 지표를 두 사람이 요청하면 YouTube 조회는 한 번이면 충분합니다. 그런데 첫 요청자가 권한을 잃었다고 조회 결과까지 버리면, 여전히 권한이 있는 두 번째 요청자도 작업을 마칠 수 없습니다.</p>
      <p>저는 두 사람이 조회 결과만 공유하고, 저장 직전에 각자의 권한을 다시 확인하도록 기준을 정했습니다. 이 기준으로 AI에 구현 보완과 테스트 추가를 요청했습니다.</p>
      <p>서버 회귀 테스트에서 첫 요청자의 권한을 회수했습니다. 외부 조회는 한 번이었고, 뒤늦게 합류한 두 번째 요청자가 결과를 저장했습니다. 요청자가 한 명뿐일 때는 권한을 잃으면 아무것도 저장되지 않았습니다.</p>
      <EvidenceLinks items={ymsSync} />
    </div>
  </section>;
}

/** 팀 개발 경험과 개발 방식을 먼저 소개하고 설계 자료와 시연을 연결한다. */
function YmsDetail() {
  return <article className="yms-detail">
    <YmsOpening />
    <section className="section">
      <h2 id="motivation" tabIndex={-1}>영상 제작 6년의 경험에서 요구사항을 뽑았습니다</h2>
      <p>약 6년간 제 채널을 운영하면서 다른 채널의 외주 편집도 맡았습니다. 다시 개발을 시작했을 때 가장 먼저 떠올린 건 매일 저녁 펼치던 작업 기록이었습니다.</p>
      <p>저녁마다 진행 중인 편집과 마감일을 모아 한 주의 일정을 다시 썼습니다. 편집자로서는 검수를 통과한 작업 중 얼마를 받을지, 운영자로서는 그 영상에 얼마를 썼는지 따로 계산했습니다.</p>
      <p><strong>마감표와 정산서, 제작비 장부에 같은 작업을 세 번 쓸 필요가 있을까요?</strong> 마감일을 정하면 일정표에 표시하고, 검수를 마치면 같은 편집비를 작업자의 정산 대상과 운영자의 제작비에 반영했습니다. 제가 두 역할로 일하며 따로 관리하던 기록이 YMS의 출발점입니다.</p>
      <Link to="#screens">당시 작업 방식과 설계에 반영한 사례</Link>
    </section>
    <section className="section">
      <h2 id="design" tabIndex={-1}>실무형 서비스로 확장하려고 설계를 다시 짰습니다</h2>
      <p>처음에는 새 기술을 익히는 게 목표였습니다. 혼자 쓸 때는 채널과 수익 설정을 개인 프로필에 두면 충분했습니다. 강사의 조언으로 실제 배포를 목표로 바꾸고 나니 이 설계로는 제가 일했던 방식조차 담기 어려웠습니다. <strong>제 채널을 운영하는 제가 편집만 맡은 다른 팀의 장부까지 볼 수 있어야 할까요?</strong></p>
      <p>일본에서 운송·창고 시스템을 개발할 때는 <Link to="/experiences/tenant-boundary">여러 고객사가 함께 쓰는 데이터에서 각 회사의 기록을 구분</Link>했습니다. 영상 제작에서는 같은 사람도 팀에 따라 운영자와 편집자를 오갑니다. 이번에는 어느 팀의 일인지, 그 팀에서 어떤 권한을 맡았는지까지 구분해야 했습니다.</p>
      <p>블로그에 썼던 초기 설계를 저장소로 옮기면서 요구사항과 화면 설계, 데이터베이스와 API 명세를 다시 작성했습니다. 채널과 장부는 제작팀에 귀속시키고 직무는 담당자 검색에만 썼습니다.</p>
      <EvidenceLinks items={yms.evidence}>
        <li><Link to="#wireframes">화면 와이어프레임</Link></li>
      </EvidenceLinks>
      <DataTable headings={['구분', '내 채널을 운영할 때', '다른 팀의 편집을 맡을 때']} rows={[
        ['직무', '영상 편집자 · 담당자 검색에 사용', '같은 프로필로 작업에 참여'],
        ['제작팀', '소유자로서 팀 장부와 정산 관리', '일반 멤버로서 본인 정산 조회'],
        ['프로젝트', '참여한 프로젝트에서 채팅', '참여 권한에 따라 편집(EDIT) 또는 조회(VIEW)'],
      ]} />
      <p>팀을 바꾸면 이전 팀의 화면 상태를 지우고 뒤늦게 도착한 응답도 버립니다. 혼자 한 편을 제작할 때는 바로 시작하고, 여러 편이 협찬 한 건이나 음원 비용을 나눠 쓸 때만 프로젝트 그룹으로 묶도록 했습니다.</p>
    </section>
    <YmsApproach />
    <section className="section">
      <h2>유튜브 제작 관리 서비스 YMS</h2>
      <ul className="project-facts"><li>{yms.team}</li><li>{yms.period}</li><li>{yms.stack}</li></ul>
      <ProjectSections sections={ymsSections} />
      <CaseShortcuts project={yms.id} />
    </section>
    <YmsWireframes />
    <YmsProductionStory />
    <section className="section">
      <h2>내 장부와 다른 팀에서 받은 편집비는 어떻게 보일까?</h2>
      <p>같은 사람이 외주 편집을 맡은 팀에서는 자신의 지급 내역을, 운영하는 팀에서는 시리즈 전체의 손익을 확인합니다.</p>
      <Gallery items={ymsCaptures.access} />
    </section>
    <section className="section">
      <h2 id="decisions" tabIndex={-1}>업무 규칙별 설계와 테스트</h2>
      <CaseList items={getProjectCases(yms.id)} href={(item) => casePath(yms.id, item.id)} />
    </section>
    <section className="section yms-verification">
      <h2 id="verification" tabIndex={-1}>배포와 검증</h2>
      <p>검토한 내역과 다른 금액을 확정하지 않도록 Spring Boot에서 대상 작업을 잠그고 금액 대조와 정산 확정을 하나의 MySQL 트랜잭션으로 묶었습니다.</p>
      <p>편집자가 다시 접속했을 때 그사이 들어온 수정 요청이 빠지면 잘못된 편집본을 넘길 수 있습니다. 실시간 대화는 WebSocket으로 전달하고, 재접속하면 STOMP 구독이 준비된 뒤 REST로 이력을 다시 읽어 빠진 메시지를 채웁니다.</p>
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
      <p>운영 비용을 고려해 웹과 API, DB를 EC2 한 대에 배치했습니다. GitHub Actions로 웹과 API를 함께 배포하고, DB 변경 이력이 같을 때만 이전 이미지로 자동 복구하도록 구성했습니다.</p>
      <EvidenceLinks items={ymsOperations} />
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

/** Bootstrapper의 자동화 범위와 제품 설계·검증의 실제 근거를 소개한다. */
function BootstrapperDetail() {
  return <Page title={bootstrapper.title} lead={bootstrapper.summary}>
    <ul className="project-facts"><li>{bootstrapper.team}</li><li>{bootstrapper.period}</li><li>{bootstrapper.stack}</li></ul>
    <CaseShortcuts project={bootstrapper.id} />
    <section className="section">
      <h2>협업의 출발점을 도구로 만들다</h2>
      <p>팀 프로젝트를 시작할 때마다 저장소, 보호 규칙, Wiki, Projects와 팀원 권한을 따로 설정했습니다. 터미널에 익숙하지 않은 팀원도 같은 환경에서 출발할 수 있도록 반복 설정을 두 단계의 Windows GUI에 담았습니다.</p>
      <p>자동화할 범위와 실행 순서를 정하고, Codex에 코드 작성을 위임했습니다. 실제 GitHub 환경에서 결과를 확인하며 오류 원인과 수정 방향을 검토했습니다. 이후 Spring Boot 초기화와 협업 템플릿을 확장해 공동 육성 프로젝트의 환경 준비에 사용했습니다.</p>
      <Gallery items={setupCaptures} kind="setup" />
    </section>
    <section className="section">
      <h2 id="setup" tabIndex={-1}>두 번의 실행과 사람이 맡는 설정</h2>
      <DataTable headings={['순서', '자동화 범위와 사용자 작업']} rows={bootstrapperSteps} />
      <DecisionDiagram diagram={bootstrapperArchitecture} />
      <p className="process-lesson">개인 계정의 새 프로젝트를 준비하는 도구입니다. 같은 대상을 다시 구성하면 Wiki 문서, 라벨, Project 보기·상태·연결 저장소가 교체될 수 있고 대상 저장소의 공개 여부가 Public으로 바뀔 수 있습니다.</p>
    </section>
    <section className="section">
      <h2 id="review" tabIndex={-1}>Codex가 작성한 코드에서 보기 교체 순서를 바꾼 이유</h2>
      <p>실제 GitHub에서 도구를 실행했을 때 기본 보기를 지우는 GraphQL 요청이 실패했습니다. Codex가 작성한 요청에 있던 <code>deletedViewId</code>가 당시 스키마에 없었습니다. 반환 형식을 확인하고 <code>projectV2View</code>에서 ID를 읽도록 수정을 요청했습니다.</p>
      <p>기존 보기를 먼저 지우면 새 보기 생성에 실패했을 때 팀이 쓰던 보드도 사라집니다. 그래서 작업 보드·작업 목록·프로젝트 일정을 임시 이름으로 만든 뒤 세 개가 모두 조회될 때만 기존 보기를 지우도록 순서를 정했습니다. 수정 후 실제 GitHub에서 삭제 결과를 확인했습니다.</p>
      <EvidenceLinks items={bootstrapperReview} />
      <h3>Windows에서 실행할 때 고려한 점</h3>
      <DataTable headings={['기술 판단', '확인한 문제와 대응']} rows={bootstrapperDecisions} />
      <EvidenceLinks items={bootstrapperProof} />
    </section>
    <section className="section">
      <h2>도구에서 팀 개발 절차로</h2>
      <p>환경을 준비하는 도구를 만든 뒤, 팀이 함께 설계하고 공통 기반을 마련해 일을 나누는 방식도 문서로 정리했습니다. 아래는 그 팀 개발 절차를 구상할 때 남긴 자료입니다.</p>
      <Gallery items={bootstrapperNotes} kind="design" />
      <p><Link to="/productivity/execution-contract">팀의 설계에서 AI에 맡길 범위를 정하는 방법</Link></p>
    </section>
    <Link to="/projects">프로젝트 목록</Link>
  </Page>;
}

const projectSections = [
  ['design', '설계 문서'],
  ['process', '추진 절차'],
  ['team', '역할과 팀 성과'],
  ['purpose', '기획과 서비스'],
  ['screens', '실제 기능 화면'],
  ['decisions', '기술적 판단'],
  ['verification', '테스트 결과'],
];

/** 동일한 본문 안에서 각 섹션을 스크롤하고 키보드 포커스를 옮긴다. */
function ProjectSections({ sections = projectSections }: { sections?: string[][] }) {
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
  if (!project) return <NotFound recovery="/projects" label="프로젝트 목록" />;
  const dossier = dossiers[project.id];
  const design = projectDesigns[project.id];
  const process = projectProcesses[project.id];
  const projectCases = getProjectCases(project.id);
  const featured = projectCases.find((item) => item.id === dossier.featuredCase);
  const screensTitle = project.id === 'stockflow' ? '시연 영상과 기능 화면' : '실제 기능 화면';
  return <Page title={project.title} lead={project.summary}>
    <ul className="project-facts"><li>{project.period}</li><li>{project.team}</li><li>{project.stack}</li></ul>
    <CaseShortcuts project={project.id} />
    <ProjectSections sections={projectSections.map(([id, label]) => [id, id === 'screens' ? screensTitle : label])} />
    <section className="section">
      <h2 id="design" tabIndex={-1}>설계 문서에서 시작한 개발</h2>
      <p>{design.intro}</p>
      <Gallery items={[design.index]} kind="design-index" />
      {project.id === 'stockflow' && <>
        <h3>다섯 명이 함께 결정할 범위를 어떻게 정했을까?</h3>
        <p>첫 리뷰에서 품목 유형을 바꾸는 조건까지 논의가 넓어졌습니다. 저는 결정을 미루면 여러 담당자가 코드를 다시 써야 하는지부터 따졌습니다. 가입과 인증, 결제 승인 중 취소와 환불 순서, 환경별 DB 제약을 먼저 정리하고 개별 기능에서 판단할 일곱 가지는 해당 작업으로 나눴습니다.</p>
        <p>재고 실사도 화면과 서버가 함께 결정할 일이었습니다. 두 이슈에 같은 기능 번호 INV-004를 붙이고, 저장을 거절했을 때 화면에 남길 입력값과 DB에 남기지 않아야 할 기록을 구분했습니다.</p>
      </>}
      <h3>대표 문서와 구현 기준</h3>
      <Gallery items={design.documents} kind="design" />
      <DecisionDiagram diagram={design.trace} />
      <EvidenceLinks items={design.links} />
      {project.id === 'stockflow' && <p><Link to="/projects/stockflow/cases/stocktake">실사 중 출고를 재현해 3g 차이에서 1g만 조정한 과정</Link></p>}
    </section>
    <section className="section project-process">
      <h2 id="process" tabIndex={-1}>프로젝트 추진 절차</h2>
      <p>{process.lead}</p>
      <Gallery items={dossier.records} kind="records" />
      <ol className="process-steps">{process.steps.map(([phase, description]) => <li key={phase}>
        <h3>{phase}</h3><p>{description}</p>
      </li>)}</ol>
      <p className="process-lesson">{process.learning}</p>
      {project.id === 'stockflow' && <p><Link to="/projects/stockflow/cases/entitlement">점원 계정 이슈의 병합 순서와 종료 조건</Link></p>}
      {project.id === 'creature' && <>
        <h3>처음 맡은 업무에서 무엇이 도움이 됐을까?</h3>
        <p>팀 워크숍에서 <strong>설계 문서 덕분에 처음 맡은 프론트엔드 업무의 기준을 파악할 수 있었다는 의견이 나왔습니다.</strong> 팀원들은 일일 리포트로 다음 작업을 정리하고, 코드 리뷰에서 작성자가 놓친 문제를 발견한 경험도 공유했습니다.</p>
      </>}
      <EvidenceLinks items={process.evidence} />
      <p><Link to="/productivity">팀 설계와 AI 활용 원칙 보기</Link></p>
    </section>
    <section className="section">
      <h2 id="team" tabIndex={-1}>역할과 팀 성과</h2>
      <DataTable headings={['구분', '기여와 결과']} rows={dossier.roles} />
      <h3>담당한 백엔드·화면 개발과 검증</h3>
      <EvidenceLinks items={process.implementation} />
      <EvidenceLinks items={project.evidence} />
    </section>
    <section className="section">
      <h2 id="purpose" tabIndex={-1}>기획과 서비스</h2>
      {dossier.background.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <DecisionDiagram diagram={{ title: '사용자가 기능을 이용하는 흐름', kind: 'timeline', columns: dossier.flow.map((label, index) => ({ label: String(index + 1), steps: [label] })) }} />
      <DataTable headings={['기능', '서비스에서의 역할']} rows={dossier.features} />
      <DecisionDiagram diagram={dossier.architecture} />
      {project.id === 'creature' && <section className="case-expansion">
        <h3>프로젝트 종료 후 팀 워크숍</h3>
        <p>함께 키우는 재미를 설명하려면 성장 과정과 역할별 권한 차이를 더 분명히 보여 줘야 한다는 의견이 나왔습니다. 다른 서비스가 참여를 유도하는 방식도 비교했습니다.</p>
        <DataTable headings={['살펴본 서비스', '팀이 논의한 관점']} rows={[
          ['산사', '같은 공간을 쓰는 사람들과의 느슨한 관계'],
          ['투두메이트', '작은 행동을 반복하며 실천하는 흐름'],
          ['Pikmin Bloom', '일상 행동과 공동 활동을 보상으로 연결하는 방식'],
        ]} />
        <p>크리처가 완전히 성장한 뒤에도 다시 찾아올 이유와, 일부 구성원에게 과제가 몰리지 않으면서 순위 경쟁을 즐길 방법을 논의했습니다.</p>
        <EvidenceLinks items={[{ label: '프로젝트 포트폴리오 워크숍 회의록', url: 'https://github.com/heebaek200/shared-creature-game/wiki/프로젝트-포트폴리오-워크숍-회의록' }]} />
      </section>}
    </section>
    <section className="section">
      <h2 id="screens" tabIndex={-1}>{screensTitle}</h2>
      {project.id === 'stockflow' ? <>
        <StockFlowDemos />
        <h3>매장별 추천 근거와 점원의 입력 화면</h3>
        <p>본점의 원두 추천량은 영상에서 7,800g, 아래 화면에서 7,400g입니다. 두 시연에서 7일간 예상한 소모량이 각각 약 8,855g과 8,468g으로 달랐습니다.</p>
      </> : <p className="meta">테스트 환경의 실제 UI입니다. 시연에는 테스트 계정과 예시 데이터가 사용됐습니다.</p>}
      <Gallery items={dossier.captures} />
      {project.id === 'creature' && <GrowthFilm />}
    </section>
    <section className="section">
      <h2 id="decisions" tabIndex={-1}>기술적 판단과 트러블슈팅</h2>
      <CaseList items={projectCases} href={(item) => casePath(project.id, item.id)} />
      {featured && <article className="featured-decision">
        <h3><Link to={casePath(project.id, featured.id)}>{featured.title}</Link></h3>
        <p>{featured.problem}</p>
        <DecisionDiagram diagram={featured.diagram} />
        <p>{featured.verification}</p>
      </article>}
    </section>
    <section className="section">
      <h2 id="verification" tabIndex={-1}>테스트 결과</h2>
      <DataTable headings={['테스트 영역', '확인한 동작', project.id === 'stockflow' ? '시험 환경' : project.id === 'study-room' ? '결과' : '원본']} rows={dossier.qa} />
      <EvidenceLinks items={dossier.qaLinks} />
      <p>{dossier.reflection}</p>
    </section>
    <Link to="/projects">프로젝트 목록</Link>
  </Page>;
}

/** 사례의 전체 제목을 표시하고 해당 영역 아래의 상세 주소로 이동한다. */
function CaseList({ items, href }: { items: Case[]; href: (item: Case) => string }) {
  return <ul className="case-list">{items.map((item) => <li key={item.id}>
    <Link to={href(item)}>{item.title}</Link><p>{item.summary}</p>
  </li>)}</ul>;
}

/** 현업 개발과 제품·데이터 경험을 프로젝트와 별도로 탐색한다. */
function ExperienceIndex() {
  const { search } = useLocation();
  const activeArea = new URLSearchParams(search).get('area');
  if (activeArea === 'productivity') return <Navigate replace to="/productivity" />;
  const selected = experiences.find((area) => area.id === activeArea);
  return <Page title={selected ? selected.title : '경험 사례집'} lead={selected?.summary}>
    <nav className="section-jump" aria-label="경험 분류">
      <Link to="/experiences" aria-current={!selected ? 'page' : undefined}>전체</Link>
      {experiences.map((area) => <Link key={area.id} to={'/experiences?area=' + area.id} aria-current={selected === area ? 'page' : undefined}>{area.title}</Link>)}
    </nav>
    {(selected ? [selected] : experiences).map((area) => <section className="section" key={area.id}>
      {!selected && <><h2>{area.title}</h2><p>{area.summary}</p></>}
      <CaseList items={area.items} href={(item) => '/experiences/' + item.id} />
      {area.id === 'product-data' && <p><Link to="/projects/yms/cases/publication">YMS에서 여러 촬영분과 본편·쇼츠의 게시 이력을 연결한 방법</Link></p>}
    </section>)}
  </Page>;
}

/** 사례의 문제, 선택, 검증 범위를 읽는 순서대로 정리한다. */
function CaseNarrative({ item }: { item: Case }) {
  return <dl className="case-detail">{[['문제', item.problem], ['판단', item.decision], ['적용과 결과', item.verification]].map(([label, value]) => <div key={label}>
    <dt>{label}</dt><dd>{value}</dd>
  </div>)}</dl>;
}

/** 사례 상세에 각 판단의 근거와 검증 조건을 덧붙인다. */
function CaseDepth({ item }: { item: Case }) {
  return item.details?.map(({ heading, paragraphs, link }) => <section className="case-expansion" key={heading}>
    <h2>{heading}</h2>
    {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    {link && <Link to={link.path}>{link.label}</Link>}
  </section>);
}

/** 프로젝트 소속을 주소와 상단 탐색에서 보존하는 트러블슈팅 상세. */
function ProjectCaseDetail() {
  const { projectId, caseId } = useParams();
  const project = portfolioProjects.find((item) => item.id === projectId);
  const item = project && getProjectCases(project.id).find((candidate) => candidate.id === caseId);
  if (!project || !item) return <NotFound recovery="/projects" label="프로젝트 목록" />;
  return <article className={'case-' + project.id}>
    <p className="breadcrumb"><Link to={'/projects/' + project.id}>{project.title}</Link> / {project.id === yms.id ? '기술적 판단' : '트러블슈팅'}</p>
    <Page title={item.title} lead={item.summary}>
      {item.review ? <dl className="case-review">
        <div><dt>제가 정한 규칙</dt><dd>{item.role}</dd></div>
        <div><dt>AI에 맡긴 구현</dt><dd>{item.review.delegation}</dd></div>
        <div><dt>직접 검토한 조건</dt><dd>{item.review.check}</dd></div>
      </dl> : <p className="meta">{item.role}</p>}
      <DecisionDiagram diagram={item.diagram} />
      <CaseNarrative item={item} />
      <CaseDepth item={item} />
      <EvidenceLinks items={item.evidence} />
      {project.id === 'stockflow' && <StockFlowCaseDemo caseId={item.id} />}
      <Link className="case-return" to={'/projects/' + project.id + '#decisions'}>프로젝트의 기술 사례 목록</Link>
    </Page>
  </article>;
}

/** 프로젝트와 별개로 쌓은 작업 경험의 상세. */
function ExperienceDetail() {
  const { caseId } = useParams();
  if (productivityTopics.some(({ id }) => id === caseId)) return <Navigate replace to={'/productivity/' + caseId} />;
  const area = experiences.find((group) => group.items.some((item) => item.id === caseId));
  const item = area?.items.find((candidate) => candidate.id === caseId);
  if (!area || !item) return <NotFound recovery="/experiences" label="경험 목록" />;
  return <Page title={item.title} lead={item.summary}>
    <p className="breadcrumb"><Link to={'/experiences?area=' + area.id}>{area.title} 사례 목록</Link></p>
    {item.id === 'metadata-core' && <FieldRuleExample />}
    {item.id === 'legacy' && <figure className="runtime-chart">
      <figcaption>약 1만 건의 CSV 처리 시간 비교</figcaption>
      <div><span>기존 · 약 30초</span><meter min="0" max="30" value="30" aria-label="기존 약 30초" /></div>
      <div><span>재구현 · 약 3초</span><meter min="0" max="30" value="3" aria-label="재구현 약 3초" /></div>
    </figure>}
    <DecisionDiagram diagram={experienceDiagrams[item.id]} />
    <CaseNarrative item={item} /><CaseDepth item={item} /><EvidenceLinks items={item.evidence} />
  </Page>;
}

/** 이전 Engineering 주소를 사례의 현재 소속으로 연결한다. */
function LegacyCase() {
  const { caseId } = useParams();
  if (productivityTopics.some(({ id }) => id === caseId)) return <Navigate replace to={'/productivity/' + caseId} />;
  const project = projects.find(({ id }) => getProjectCases(id).some((item) => item.id === caseId));
  if (project && caseId) return <Navigate replace to={casePath(project.id, caseId)} />;
  if (experiences.some((area) => area.items.some((item) => item.id === caseId))) return <Navigate replace to={'/experiences/' + caseId} />;
  return <NotFound recovery="/experiences" label="경험 목록" />;
}

/** 화면과 같은 콘텐츠 데이터로 인쇄 가능한 요약을 제공한다. */
function Print() {
  // Chrome이 같은 문서의 해시를 PDF 내부 이동으로 처리하므로 다른 진입 주소로 연결한다.
  const entry = window.location.pathname.endsWith('/index.html') ? '' : 'index.html';
  const link = (label: string, path: string): Evidence => ({ label, url: profile.portfolio + entry + '#' + path });
  const examples: TableRow[] = [
    ...getProjectCases(yms.id).filter((item) => item.id === 'ownership').map((item): TableRow =>
      [link(item.title, casePath(yms.id, item.id)), item.summary]),
    ...projects.flatMap((project) => getProjectCases(project.id).slice(0, 1).map((item): TableRow =>
      [link(item.title, casePath(project.id, item.id)), item.summary])),
    ...experiences.map(({ items: [item] }): TableRow =>
      [link(item.title, '/experiences/' + item.id), item.summary]),
  ];
  return <article className="print-summary">
    <header className="page-heading">
      <p className="eyebrow">{profile.name} · {profile.role} · {profile.career}</p>
      <h1>{profile.headline.join(' ')}</h1>
    </header>
    <button className="quiet-button print-action" onClick={() => window.print()}>인쇄 또는 PDF 저장</button>
    <section className="section"><h2>설계와 AI 활용</h2>
      <p>영상 제작과 정산에 같은 일을 두 번 적는 수고를 줄이려고 개발로 돌아왔습니다. YMS에서 제작부터 정산까지 설계하고 AI가 구현한 결과를 직접 검증했습니다.</p>
    </section>
    <section className="section"><h2>반복 업무를 줄인 범위</h2><PracticePrinciples linked={false} /></section>
    <section className="section"><h2>경력·자격</h2><CareerSummary /><DataTable headings={['경험', '주요 업무']} rows={careerHighlights} /><p>{credentials.join(' / ')}</p></section>
    <section className="section"><h2>주요 역량</h2><DataTable headings={['맡은 일', '적용 경험과 기술']} rows={skills} /></section>
    <section className="section print-projects">
      <h2>프로젝트</h2>
      <DataTable headings={['프로젝트', '역할', '기여와 결과']} rows={portfolioProjects.map((project): TableRow =>
        [link(project.title, '/projects/' + project.id), project.team, project.contribution])} />
      <h3>대표작 YMS · {ymsHeadline}</h3>
      <p>공동 육성 팀에서 동료가 이슈만 읽고도 일을 시작할 수 있게 명세를 복사했다가, 변경 때마다 복사본을 찾아 고쳤습니다. YMS로 돌아와서는 구현에 쓰는 API 명세를 한 곳에 두고 검증표에서 해당 장을 연결했습니다.</p>
      <DataTable headings={['개발 과정에서 던진 질문', '제가 내린 판단']} rows={ymsDecisions.map(({ question, answer }) => [question, answer])} />
    </section>
    <section className="section"><h2>대표 사례</h2><DataTable headings={['사례', '요약']} rows={examples} /></section>
    <dl className="print-links">
      <div><dt>포트폴리오</dt><dd><a href={profile.portfolio}>{profile.portfolio}</a></dd></div>
      <div><dt>기술 블로그</dt><dd><a href={profile.blog}>{profile.blog}</a></dd></div>
      <div><dt>GitHub</dt><dd><a href={profile.github}>{profile.github}</a></dd></div>
    </dl>
  </article>;
}

/** 주소로 접근할 수 없는 페이지에서 관련 목록으로 돌아갈 경로를 제공한다. */
function NotFound({ recovery = '/', label = '홈으로' }: { recovery?: string; label?: string }) {
  return <Page title="페이지를 찾을 수 없습니다"><Link to={recovery}>{label}</Link></Page>;
}

createRoot(document.getElementById('root')!).render(<HashRouter><Layout /></HashRouter>);
