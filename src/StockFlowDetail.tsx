import { Link } from 'react-router-dom';
import type { Project } from './content';
import { DecisionDiagram, Gallery } from './exhibits';
import { ProjectCaseList } from './guides';
import { stockflowDesign, stockflowDossier, stockflowPresentation } from './stockflow';
import { StockFlowDemos } from './StockFlowDemos';
import './stockflow-story.css';

const { deck, repo, docs, plan, choices, order, shift, mail, rollout } = stockflowPresentation;

/** 발표가 진행될수록 접시에서 쿠키가 하나씩 줄던 연출을 각 장의 제목에 옮긴다. */
function Chapter({ id, remaining, children }: { id: string; remaining: number; children: string }) {
  return <h2 id={id} tabIndex={-1}>
    <span className="sf-plate" aria-hidden="true">
      {Array.from({ length: remaining }, (_, index) => <i key={index} />)}
    </span>
    <span>{children}</span>
  </h2>;
}

/** 발표의 첫 일정표를 마지막 주에 다시 꺼내기까지, 직접 맡은 일과 동료의 작업을 함께 소개한다. */
export function StockFlowDetail({ project }: { project: Project }) {
  const [board, roadmap, reports] = stockflowDossier.records;
  return <article className="sf-story">
    <header>
      <p className="sf-byline"><strong>{project.title}</strong> <span>{project.period}</span> <span>{project.team}</span></p>
      <h1 id="purpose" tabIndex={-1}>4주짜리 프로젝트에서<br /> 마지막 일주일을 <span>떼어 놨습니다</span></h1>
      <p>금요일 오후입니다. 카페에 원두가 여섯 봉지 남았습니다. 월요일 아침에 여덟 봉지를 갖춰 놓으려면 오늘 몇 봉지를 주문해야 할까요?</p>
      <p>두 봉지요?</p>
      <p><strong>주말에도 커피는 팔립니다.</strong></p>
      <p>토요일, 일요일에 네 봉지를 쓰면 월요일 아침엔 두 봉지만 남습니다.</p>
      <p>주말에 네 봉지를 쓸 거라고 예상하는 게 <strong>수요 예측</strong>입니다. 그래서 오늘 여섯 봉지를 주문해야 한다고 계산하는 게 <strong>발주량 산정</strong>입니다. 저희 다섯 명은 이 계산까지 해 주는 재고 관리 및 발주 추천 서비스 StockFlow를 만들었습니다.</p>
      <p>이번에도 제가 조장을 맡았습니다. 공통 인증 기능과 <Link to="/projects/stockflow#process">발주 추세, 추천 이력 화면</Link>을 구현했습니다. 발표 때 쓸 <Link to="/projects/stockflow#decisions">AWS 서버를 준비하는 것</Link>도 제 일이었습니다.</p>
      <Gallery items={[plan]} kind="design-index" />
      <p>프로젝트를 시작하기 전에 제가 작성한 일정표입니다. 제가 제일 욕심을 부린 부분은 맨 오른쪽 보라색 칸입니다.</p>
      <p>다섯 명이 각자 개발하던 걸 내려놓고, 서로가 만든 기능을 직접 써 보고, 고치고, 다시 써 보는 데 일주일을 통째로 쓰고 싶었습니다.</p>
      <p>그럼 첫날부터 열심히 코딩을 했느냐.</p>
      <p><strong>저희는 사흘째까지 카페를 3D로 보여 줄까 말까 의논하고 있었습니다.</strong></p>
    </header>

    <section>
      <Chapter id="design" remaining={6}>사흘 동안 최종 결정을 세 번 했습니다</Chapter>
      <p>점주가 자기 매장을 고르는 화면에 Three.js를 한번 써 보자는 이야기가 나왔습니다.</p>
      <div className="sf-choices">
        <Gallery items={choices} kind="design" />
      </div>
      <p>설계하면서 토론한 내용과 결정한 이유를 <a href={docs + 'decision-log.md'}>설계 결정 기록</a>이라는 문서에 따로 남겨 뒀는데, 덕분에 저희가 말을 두 번 바꾼 기록도 고스란히 남았습니다.</p>
      <p>일단 꼭 필요한 기능부터 만들자고 뺐다가, 3D 화면이 뜨지 않아도 일반 카드로 매장을 고를 수 있게 하자는 조건으로 다시 넣었습니다.</p>
      <p>물론 사흘 내내 이 얘기만 한 건 아닙니다.</p>
      <p>다섯 명이 같은 화면을 띄워 놓고 요구사항부터 DB, 화면, API까지 같이 설계했습니다. 결정이 바뀔 때마다 미리 만들어 둔 절차에 따라 팀원들이 읽을 설계서와 AI에 건넬 구현 명세를 함께 고쳤습니다.</p>
      <p>자, 저희가 Three.js를 넣을까 말까 의논하던 게 사흘째까지였습니다.</p>
      <p>그런데 바로 다음 날, 네 명이 결제나 발주 추천, 3D 화면에 쓸 기술을 시험하는 동안 저는 그 명세를 가지고 React 화면과 Spring Boot 서버, MySQL을 연결했습니다.</p>
      <p>인증 메일을 받아 회원가입을 하고, 방금 만든 계정으로 로그인했다가 로그아웃까지 해 봤습니다. 이제 다섯 명이 여기에 각자 맡은 기능을 붙이면 됩니다.</p>
      <p>그렇게 공들여 작성한 설계서에 <Link to="/projects/stockflow/cases/pagination">같은 얘기를 열한 번 써 놓은 걸 발견한 건</Link> 그로부터 며칠 뒤의 일입니다.</p>
      <details>
        <summary id="inventory-design">사흘간 함께 본 설계서와 나흘째의 구현 기록</summary>
        <Gallery items={[stockflowDesign.index, ...stockflowDesign.documents]} kind="design" />
        <ul className="links">
          <li><a href={repo + '/pull/18'}>공동 설계 PR</a></li>
          <li><a href={repo + '/pull/20'}>공통 기반 구현 PR</a></li>
          <li><a href={repo + '/issues/19#issuecomment-7361681675'}>가입부터 로그아웃까지 실행 기록</a></li>
          <li><Link to="/productivity/protocols">Codex에 일을 맡긴 방법</Link></li>
        </ul>
      </details>
    </section>

    <section>
      <Chapter id="cookies" remaining={5}>테스트는 통과합니다. 쿠키는 여덟 개입니다</Chapter>
      <p>첫날 저희 다섯 명이 같이 읽은 <a href={deck + '#wiki'}>위키</a>에 이런 문구가 있습니다.</p>
      <blockquote>AI가 구현하고, 인간이 책임진다.</blockquote>
      <p>써 놓고 보니 제법 비장합니다. 무슨 책임을 어떻게 지겠다는 건지 버터 쿠키를 예로 들어 보겠습니다.</p>
      <p>매장에 쿠키가 여덟 개 있습니다. 점주가 스물네 개를 주문했습니다.</p>
      <div className="sf-order"><Gallery items={[order]} /></div>
      <p>이때 AI가 재고에 스물네 개를 더하는 코드를 짜고, 테스트에도 서른두 개가 되면 성공이라고 써 놨다고 가정해 보겠습니다.</p>
      <p>테스트는 통과합니다. 그런데 지금 손님이 쿠키 아홉 개를 달라고 하면 하나가 모자랍니다.</p>
      <p>주문만 했지 아직 안 왔거든요.</p>
      <p>그럼 실제로는 어떻게 처리했을까요? 발표 때 시연한 가상의 매장, 노을 본점에서 점원이 하루 동안 남긴 기록입니다.</p>
      <div className="sf-shift"><Gallery items={shift} /></div>
      <p>스물네 개 중에 열두 개가 먼저 와서 스무 개가 됐습니다. 세 개를 팔고 깨진 한 개를 버렸습니다. 열여섯 개가 있어야 하는데 마감 때 세어 보니 열다섯 개입니다.</p>
      <p>그럼 다음 발주량을 계산할 때 오늘 쿠키가 다섯 개 팔렸다고 봐야 할까요?</p>
      <p>깨진 쿠키하고 어디 갔는지 모를 쿠키까지 잘 팔리는 걸로 치면 곤란하겠죠. <strong>재고는 다섯 개 줄었지만 수요로 잡는 건 팔린 세 개입니다.</strong></p>
      <p>언제 재고를 늘릴지, 줄어든 재고 중에 어디까지를 판매로 볼지. 저희가 직접 정하고, 그렇게 동작하는지 확인할 게 이런 것들이었습니다.</p>
      <p>한 가지 더 있습니다. <Link to="/projects/stockflow/cases/stocktake">제가 재고를 세는 사이에 점원도 장부를 고치면 어떻게 해야 할까요?</Link></p>
      <details>
        <summary>그럼 실제 발주량은 누가 계산할까요?</summary>
        <p>발표 때는 판매 기록이 쌓인 모래 본점으로 매장을 바꿨습니다. 입고일부터 일주일 동안 팔릴 양에 안전재고를 더하고, 입고일 아침에 남아 있을 재고를 뺍니다. 쿠키는 낱개로 주문하니 소수점 이하는 올립니다.</p>
        <p>팀원이 구현한 발주 추천 기능에서 수량은 서버가 계산합니다. AI가 하는 일은 그 숫자가 어떻게 나왔는지 점주에게 설명하는 겁니다. 그럼 <Link to="/projects/stockflow/cases/ai-timeout">AI가 대답을 안 하면 어떻게 될까요?</Link></p>
        <p>아래는 매장에 쌓인 기록에 따라 계산 근거가 어떻게 달라지는지 원두로 시연한 화면입니다.</p>
        <Gallery items={stockflowPresentation.recommendations} kind="setup" />
      </details>
    </section>

    <section>
      <Chapter id="process" remaining={4}>발주 화면 두 개를 제가 넘겨받은 사정</Chapter>
      <p>저희는 GitHub에 누가 누구를 기다리고 있는지까지 기록했습니다.</p>
      <p>이슈를 만들 때 이 일을 하려면 어떤 일이 먼저 끝나야 하는지 <code>Blocked by</code>로 연결해 뒀습니다. 그런데 발주 추세와 추천 이력 화면 두 개가 늦어지면 그 뒤에 줄을 서 있는 일 네 건이 같이 밀릴 상황이었습니다.</p>
      <div className="sf-roadmap"><Gallery items={[roadmap]} kind="records" /></div>
      <p>지난번 팀 프로젝트에서 <Link to="/productivity/evolution">설계서를 다시 쓰고 나서</Link> 블로그에 이런 글을 남겼습니다.</p>
      <blockquote>다음부터는 설계 내용을 검토하는 것뿐 아니라, 담당 개발자가 그 문서만 보고 실제 구현을 시작할 수 있는지까지 확인해야겠다고 생각했습니다.</blockquote>
      <p>마침 제가 그 담당 개발자가 됐습니다.</p>
      <p>원래 담당하던 팀원과 <a href={repo + '/issues/57#issuecomment-7826236129'}>어디까지 구현하고 뭘 확인할지</a> 다시 짚어 봤습니다. 담당자가 바뀌어도 첫 주에 같이 정해 둔 조건은 그대로였습니다. 그날 두 화면을 구현하고 API를 연결했습니다. 리뷰를 거쳐 병합까지 마쳤습니다.</p>
      <p>그동안 다른 팀원들은 뭘 하고 있었을까요?</p>
      <p>뒤에 줄을 서 있던 네 건 중 하나가 공통 UI 개편이었습니다. 모든 화면에 새 디자인을 적용하려면 제가 만든 화면도 있어야 합니다. 그런데 <a href={deck + '#ui-design'}>어느 디자인이 나은지 고르는 데</a> 제 화면까지 필요하진 않더군요.</p>
      <p>팀원들은 그사이 판매 화면에서 직접 수량을 입력해 가며 시안을 비교했습니다.</p>
      <details>
        <summary>작업 보드에 ‘진행 중’이라고만 쓰면 알 수 없었던 것</summary>
        <p>점원 인증이 ‘진행 중’이라는 건 보드에 나옵니다. 그런데 <Link to="/projects/stockflow/cases/entitlement">점원이 로그인까지 했는데도 이슈를 닫지 않은 이유</Link>는 보드만 봐서는 알기 어렵습니다.</p>
        <p>제가 GitHub Actions로 매일 일일 리포트 글을 열어 두면, 다들 하루를 마치면서 오늘 한 일과 다음에 할 일을 댓글로 남겼습니다. <a href={repo + '/discussions/112#discussioncomment-20199559'}>12월 7일</a>에는 두 사람이 무엇을 더 연결해야 하는지, <a href={repo + '/discussions/126#discussioncomment-20227529'}>8일</a>에는 연결해 보니 어땠는지까지 남아 있습니다.</p>
        <Gallery items={[board, reports]} kind="records" />
        <a href="https://github.com/users/heebaek200/projects/13/views/5">GitHub Projects에서 보드 열기</a>
      </details>
    </section>

    <section>
      <Chapter id="team" remaining={3}>제가 리뷰했던 팀원에게 제 버그를 들켰습니다</Chapter>
      <p>지난번에 네 명이서 진행했던 팀 프로젝트를 마치고 블로그에 쓴 글의 제목이 ‘코딩은 병렬화했는데 제 머리는 하나였습니다’입니다. 이번에는 다섯 명입니다. 제 머리는 여전히 하나입니다.</p>
      <p>다행히 저희 팀에는 개발자가 다섯 명이고, 코드 리뷰어도 다섯 명이었습니다. 저하고 한 팀원이 서로의 코드를 읽고 남긴 글을 두 개만 보여 드리겠습니다.</p>
      <h3><a href={repo + '/pull/161#issuecomment-7685295869'}>실입고 PR #161</a> · 제가 리뷰했습니다</h3>
      <p>같은 품목을 2g씩 두 번 받았습니다. 한 번만 받고 응답이 없어서 저장 버튼을 두 번 누른 경우와 어떻게 구분할까요?</p>
      <p>두 번 받았으면 재고가 4g 늘어야 하고, 버튼만 두 번 눌렀으면 2g만 늘어야 합니다. 중복 등록을 막으려다가 멀쩡히 들어온 물건까지 누락될 수 있었습니다. 제가 이 부분을 짚었고, 팀원이 <Link to="/projects/stockflow/cases/receipt-retry">요청 번호로 두 경우를 구분하도록</Link> 고쳤습니다.</p>
      <h3><a href={repo + '/pull/211#issuecomment-7827367702'}>발주 추세 PR #211</a> · 이번에는 반대입니다</h3>
      <p>앞에서 제가 넘겨받았다고 한 화면입니다. 이번에는 그 팀원이 제 코드를 리뷰했습니다.</p>
      <p>어떤 원두를 이달부터 취급하지 않기로 했다고 지난달에 몇 봉지를 주문했는지까지 볼 수 없어서야 되겠습니까.</p>
      <p><strong>제가 그렇게 만들어 놨더군요.</strong></p>
      <p>기록은 DB에 잘 있었습니다. 제가 검색창에 지금 주문할 수 있는 품목만 가져오는 바람에 그 원두를 고를 방법이 없었습니다.</p>
      <p><Link to="/projects/stockflow/cases/order-history">새로 추천을 받을 때와 과거 기록을 조회할 때의 검색 조건</Link>을 나눴습니다. 삭제한 품목으로 지난달 발주량이 잘 나오는지 <a href={repo + '/pull/211#issuecomment-7827851787'}>다시 확인해 준 사람</a>도 그 팀원입니다.</p>
      <p>딱 두 개만 보여 드리겠다고 해 놓고 하나 더 소개하고 싶어졌습니다. <Link to="/projects/stockflow/cases/connection-pool">재고를 하나씩 조회하면 스무 개가 나오는데 한꺼번에 조회하면 두 개만 나왔던 이야기</Link>입니다.</p>
    </section>

    <section>
      <Chapter id="decisions" remaining={2}>저희 카페에서는 서버도 교대 근무를 합니다</Chapter>
      <p>로드 밸런싱, Redis, 무중단 배포.</p>
      <p>이 세 가지 기술은 처음부터 그냥 써 보고 싶어서 설계에 넣었습니다.</p>
      <p>제가 AWS에 시연 환경을 만들면서 같은 프로그램을 실행하는 서버를 두 대 준비했습니다. 로드 밸런서가 정상적으로 동작하는 서버에 요청을 나눠 줍니다.</p>
      <p>그런데 A에서 로그인하고 ‘내 계정’을 눌렀더니 B에서 다시 로그인하라고 하면 곤란하겠죠. 그래서 두 서버가 Redis에 저장한 로그인 정보를 같이 쓰도록 했습니다. 나중에는 <Link to="/projects/stockflow/cases/redis-timeout">둘이 같이 쓰는 Redis를 한번 꺼 봤습니다.</Link></p>
      <p>새 버전을 배포할 때는 A가 혼자 손님을 받는 동안 B를 업데이트합니다. B가 돌아와서 손님을 받을 수 있는 걸 확인하면 그때 A가 들어갑니다.</p>
      <Gallery items={[rollout]} kind="design" />
      <p>여기까지 자동화해 놓고 배포 버튼은 사람이 누르게 했습니다. 교대하는 동안에는 구버전과 신버전이 잠깐 같은 DB를 쓰거든요. 이번에 바꾼 내용으로 둘이 같이 동작할 수 있는지 확인한 다음에 딸깍.</p>
      <p>자, 여기까지는 교대하러 올 사람이 제시간에 출근했을 때 얘기입니다. <Link to="/projects/stockflow/cases/rollout">B가 끝내 돌아오지 않으면 A는 어떻게 될까요?</Link></p>
      <details>
        <summary>딸깍 한 번으로 해결되지 않는 날을 대비했습니다</summary>
        <DecisionDiagram diagram={stockflowDossier.architecture} />
        <p>GitHub Actions가 빌드와 테스트를 마치고 나면 담당자가 배포를 시작합니다. 그때 Docker 이미지를 만들어 두 서버에 차례로 적용합니다.</p>
        <p>시연 환경에 한 번 로그인해 두고 배포 전부터 끝날 때까지 대시보드 API를 반복해서 호출했습니다. 서버가 바뀌는 동안에도 다시 로그인할 필요가 없었습니다.</p>
        <p>다음에 배포를 맡은 팀원이 어느 단계부터 잘못됐는지 찾을 수 있도록, 처음 실행한 명령어와 기대한 결과, 실제로 나온 결과를 <a href={deck + '#deployment'}>하나씩 기록했습니다.</a></p>
        <ul className="links">
          <li><a href={docs + 'deployment/issue-86-alb-rolling-deployment.md#alb-rollout-test'}>서버 교체 시험</a></li>
          <li><a href={docs + 'deployment/issue-86-alb-rolling-deployment.md#alb-recovery-test'}>이전 버전 복구 시험</a></li>
        </ul>
      </details>
    </section>

    <section>
      <Chapter id="verification" remaining={1}>재고가 부족하답니다. 그래서 뭐가요?</Chapter>
      <p>저희가 첫 주에 그렇게 서두른 이유는 마지막 일주일에 있습니다.</p>
      <p>4주 차에 저희 다섯 명은 점주와 점원 계정으로 서로가 만든 기능을 직접 써 봤습니다. 앞에서 쿠키를 예로 들면서 테스트를 통과해도 틀릴 수 있다고 했는데, 실제로 비슷한 일이 있었습니다.</p>
      <p>재고가 부족하다는 메일이 왔습니다. 제 앞으로 잘 왔고 어느 매장인지도 잘 적혀 있었습니다. 자동 테스트도 통과했습니다.</p>
      <p>그런데 메일을 열어 보니 정작 뭐가 얼마나 부족한지 알 수가 없습니다. 그걸 알려면 다시 사이트에 들어가서 재고를 뒤져 봐야 합니다.</p>
      <p>기왕 메일을 보낼 거면 거기까지 좀 알려 주지.</p>
      <div className="sf-mail"><Gallery items={[mail]} kind="design" /></div>
      <p>팀에서 <a href={repo + '/pull/254'}>메일에 품목과 수량을 넣고</a> 발송을 기다리는 사이에 재고가 바뀌어도 알림이 생긴 시점의 수량이 찍히는지 확인했습니다.</p>
      <p>이제 메일만 열어도 12온스 종이컵이 한 개 부족하다는 걸 알 수 있습니다. 하는 김에 저도 알림 메일에 저희 서비스 디자인을 입혀 봤습니다.</p>
      <p>그렇게 서로 써 보고 고치고 다시 확인하면서, 팀에서 주고받은 <a href={deck + '#qa'}>피드백 27건 중 24건</a>을 반영했습니다.</p>
    </section>

    <section className="sf-finale">
      <Chapter id="closing" remaining={0}>다시, 첫날의 일정표입니다</Chapter>
      <p>최종 발표를 마칠 때 맨 처음에 보여 드린 <a href={deck + '#closing'}>일정표를 한 번 더 띄웠습니다.</a></p>
      <Gallery items={[plan]} kind="design-index" />
      <p>시작하기 전에야 저렇게 그려 놓는 게 뭐 어렵겠습니까.</p>
      <p>첫날 위키에는 ‘AI가 구현하고, 인간이 책임진다’고 거창하게 써 놨습니다. 막상 제가 마지막 주에 한 일 중 하나는 점주 앞으로 온 메일을 직접 열어서 읽어 보는 일이었습니다.</p>
      <p>그 메일을 읽고, 팀원한테 얘기하고, 고쳐서 다시 받아 볼 시간까지 남겨 두고 싶었습니다.</p>
      <p><strong>그리고 저희는 처음 계획했던 대로, 마지막 일주일을 지켜냈습니다.</strong></p>
    </section>

    <section className="sf-case-index">
      <h2 id="cases" tabIndex={-1}>발표 시간 관계상 생략했던 이야기들</h2>
      <p>다섯 명이 한 달 동안 무슨 일을 했는지 설명하다 보니 정작 제가 작성한 코드나 리뷰에 대해서는 길게 이야기할 시간이 없었습니다. 그때 못 한 얘기 아홉 편을 여기에 모았습니다.</p>
      <ProjectCaseList project={project.id} />
    </section>

    <section className="sf-appendix">
      <h2 id="screens" tabIndex={-1}>발표 자료와 시연 영상</h2>
      <p className="meta">{project.stack}</p>
      <ul className="links">
        <li><a href={deck}>최종 발표 처음부터 보기</a></li>
        <li><a href={repo}>StockFlow 저장소</a></li>
        <li><a href={docs + 'contributions/heebaek200.md'}>제가 맡은 작업과 리뷰</a></li>
      </ul>
      <StockFlowDemos />
      <Link to="/projects">프로젝트 목록</Link>
    </section>
  </article>;
}
