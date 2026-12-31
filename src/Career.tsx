import { Link } from 'react-router-dom';
import { career, credentials, trainingPeriod } from './content';
import { careerChapters, contentCareer } from './career-detail';
import { DataTable } from './exhibits';
import { stockflowPresentation } from './stockflow';
import classroom from './career-classroom.webp';
import './career-story.css';

/** 경력 페이지와 인쇄 요약에서 같은 기간과 직무를 보여 준다. */
export function CareerSummary() {
  return <div className="career-summary"><DataTable headings={['기간', '역할', '업무']} rows={career} /></div>;
}

/** 이야기에서 언급한 일을 펼치면 담당 범위와 그때 겪은 일을 함께 읽을 수 있다. */
function WorkDetails({ chapter }: { chapter: typeof careerChapters[number] }) {
  return <details>
    <summary>{chapter.title}</summary>
    <DataTable headings={['업무', '맡은 일']} rows={chapter.rows} />
    <ul className="links">{chapter.links.map(({ path, label }) =>
      <li key={path}><Link to={path}>{label}</Link></li>
    )}</ul>
  </details>;
}

/** 같은 건물로 돌아오기까지의 두 직업과 팀장이 되어 다시 쓰게 된 일일 리포트를 소개한다. */
export function Career() {
  const { repo } = stockflowPresentation;
  return <article className="career-story">
    <header>
      <div className="eyebrow">Career</div>
      <h1>개발 경력 6년 6개월</h1>
      <p>2014년에 국비지원 학원을 다닐 때는 팀 프로젝트를 해 보지 못했습니다.</p>
      <p><strong>그전에 취직을 해 버렸거든요.</strong></p>
      <p>일본에서 개발자로 6년 반을 일하고, 한국에 돌아와서는 5년 반 동안 유튜브 채널을 운영하면서 영상 편집 일을 했습니다. 그러고 나서 다시 개발자가 되겠다고 국비지원 학원에 갔습니다.</p>
      <figure className="career-classroom">
        <img className="practice-sketch" src={classroom} width="2172" height="724"
          alt="왼쪽에는 배낭을 멘 2014년의 제가, 오른쪽에는 노트북 가방을 멘 2026년의 제가 같은 건물을 올려다보고 있습니다." />
        <figcaption>학원은 달랐습니다. 그런데 12년 전 그 건물이더군요.</figcaption>
      </figure>
    </header>
    <CareerSummary />

    <section>
      <div className="eyebrow">일본에서 일하던 시절</div>
      <h2>회사를 옮기고도 같은 프로그램을 고쳤습니다</h2>
      <p>처음 취직한 곳은 일본 제조업체의 IT 자회사였습니다. 모기업에서 쓸 프로그램도 만들고, 운송·창고 회사들이 쓰고 있던 프로그램도 고쳤습니다.</p>
      <p>2017년 7월에 회사가 둘로 갈라졌습니다. 모기업 일을 하는 쪽에 남을지, 외부 고객사 일을 하는 쪽으로 따라갈지 저도 선택할 수 있었습니다.</p>
      <p>저는 새 회사로 따라갔습니다. 아무래도 여러 회사의 프로그램을 만져 봐야 좀 더 다양한 경험을 할 수 있을 것 같았습니다.</p>
      <p>그랬더니 제가 입사할 때부터 고치던 운송·창고 관리 프로그램도 그쪽으로 왔습니다.</p>
      <p>기존 버전을 고쳐 가면서 다음 버전도 만들었습니다. 처음에는 남이 만들어 놓은 등록 화면을 보고 비슷한 화면을 하나 더 만들었습니다. 나중에는 다른 개발자들이 등록 화면을 만들 때 가져다 쓸 공통 코어를 제가 설계하고 있었습니다.</p>
      <div className="career-work">
        {careerChapters.map((chapter) => <WorkDetails key={chapter.title} chapter={chapter} />)}
      </div>
      <p>일본에서 일할 때 퇴근하기 전에 꼭 써야 하는 게 하나 있었습니다. 일일 리포트입니다.</p>
      <p className="career-note">오늘 한 일. 내일 할 일. 느낀 점.</p>
      <p>처음에는 무척 귀찮았습니다. 오늘 한 일은 Redmine에 다 적어 놨는데, 퇴근하려는 사람한테 그걸 또 쓰라니요.</p>
      <p>그런데 막상 쓰다 보니 제가 오늘 뭘 하느라 이렇게 바빴는지, 내일은 뭘 먼저 해야 할지가 정리되더군요.</p>
    </section>

    <section>
      <div className="eyebrow">프리랜서 영상 편집과 채널 운영</div>
      <h2>이번에는 시킨 사람이 없었습니다</h2>
      <p>2020년 12월에 일본 생활을 정리하고 한국으로 돌아왔습니다. 제 유튜브 채널을 운영하면서 다른 채널의 영상 편집도 맡았습니다.</p>
      <p>저녁 8시쯤이면 편집하던 영상과 마감할 영상, 그동안 모아 둔 자료를 꺼내 놓고 일주일 단위로 일정을 다시 짰습니다. 오늘 뭘 끝냈고 다음에는 뭘 만들지, 혼자 일하면서도 매일 정리하고 있더군요.</p>
      <div className="career-work"><WorkDetails chapter={contentCareer} /></div>
    </section>

    <section>
      <div className="eyebrow">다시 개발자로</div>
      <h2>이번에는 팀 프로젝트를 세 번 했습니다</h2>
      <p>영상 편집을 하다 보니 가끔 일본에서 일하던 때가 생각났습니다. 제가 프로그램을 하나 만들어 놓으면 같이 일하는 분들이 매번 하던 일을 안 해도 됐습니다. 그게 꽤 재미있었거든요.</p>
      <p>예전에 힘들었던 기억이 없어져서가 아니었습니다. 오히려 어떤 일인지 알고 있는데도 다시 해 보고 싶었습니다.</p>
      <p>2026년 7월 21일, 국비지원 학원 맨 앞줄에 앉았습니다. 수업을 시작한 바로 다음 날 기획한 게 영상 편집할 때 제가 쓰고 싶었던 프로그램, <Link to="/projects/yms">YMS</Link>였습니다.</p>
      <p>그리고 드디어 12년 전에 못 해 봤던 학원 팀 프로젝트를 하게 됐습니다. 세 번 다 제가 조장을 맡았습니다.</p>
      <p><Link to="/projects/study-room#process">스터디룸 예약 관리 시스템</Link>을 거쳐 ‘<Link to="/projects/creature#process">다 같이 키우는 생명체</Link>’를 만들 때는 팀원들에게 하루 일과가 끝나면 그날 한 일을 적어 달라고 부탁했습니다. 마지막 프로젝트인 <Link to="/projects/stockflow#process">StockFlow</Link>에서는 아예 GitHub Actions로 매일 글을 하나씩 열어 놨습니다. 거기에 댓글만 달면 되도록요.</p>
      <p className="career-note">오늘 한 일. 다음에 할 일.</p>
      <p>점원 인증이 ‘진행 중’이라고만 적혀 있으면 이용권 담당자는 언제부터 점원 계정을 만들어 볼 수 있는지 모릅니다. <a href={repo + '/discussions/112#discussioncomment-20199559'}>12월 7일 댓글</a>에는 두 사람이 뭘 더 연결해야 하는지가, <a href={repo + '/discussions/126#discussioncomment-20227529'}>8일 댓글</a>에는 연결해 보니 어땠는지가 남아 있습니다.</p>
      <p>그러고 보니 제가 일본에서 그렇게 귀찮아하던 일일 리포트입니다.</p>
      <p><strong>이번에는 제가 쓰자고 했습니다.</strong></p>
    </section>

    <section className="career-records">
      <h2>학력·교육·자격</h2>
      <dl>
        <div><dt>2014년 졸업</dt><dd>동아대학교 컴퓨터공학과 학사</dd></div>
        <div><dt>{trainingPeriod}</dt><dd>코리아AI아카데미<br />공공데이터 융합 생성형 AI 활용 풀스택 개발자 양성과정</dd></div>
        <div><dt>자격·어학</dt><dd>{credentials.map((item) => <div key={item}>{item}</div>)}</dd></div>
      </dl>
    </section>
  </article>;
}
