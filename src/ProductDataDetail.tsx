import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ymsPublicationTitle } from './yms';
import './product-data-story.css';

const titles = [
  { source: '포트폴리오', title: '콘텐츠 성과 부진 후 제작 우선순위 재조정' },
  { source: '블로그', title: '제가 얼마나 고생했는지는 조회수에 찍히지 않았습니다' },
];

/** 제목만 달리 붙였던 한 편의 이야기를 독자가 직접 골라 보게 한다. */
export function ProductDataIntro() {
  const [choice, setChoice] = useState<string>();

  return <>
    <h2 className="product-headline">지금 이 포트폴리오에도<br /> 어그로를 걸고 있습니다</h2>
    <p>둘 중에 글을 하나만 읽어 보신다면 어느 쪽을 누르시겠습니까?</p>
    <div className="product-titles" role="group" aria-label="읽어 볼 제목">
      {titles.map(({ source, title }) => <button key={source} type="button"
        aria-pressed={choice === source} aria-controls="editing-result" onClick={() => setChoice(source)}>
        {title}<span aria-hidden="true">{choice === source ? '✓' : '→'}</span>
      </button>)}
    </div>
    <div id="editing-result" aria-live="polite" aria-atomic="true">
      {choice && <div className="product-result">
        <small>{choice}에 썼던 제목입니다.</small>
        <p>작업 기간은 약 2주였습니다.<br />그리고 조회수는 망했습니다.</p>
        <Link to="/experiences?area=product-data#resource-allocation">영상 17개를 맞춰 두 편으로 만든 이야기</Link>
      </div>}
    </div>
    <p>사실 어느 쪽을 누르셔도 같은 얘기가 나옵니다. 위에 있는 건 이 포트폴리오에 처음 붙여 놨던 제목이고, 아래에 있는 건 제가 블로그에 쓴 글의 제목입니다.</p>
    <p>영상 제목 하나 붙이는 데 그렇게 신경을 쓰던 사람이 정작 자기 포트폴리오에는 저렇게 써 놨습니다. 지금 다시 읽어 봐도 뭘 만들다가 망했다는 건지 모르겠군요.</p>
  </>;
}

/** 제목과 썸네일을 비교하고 다음 영상의 소재를 찾던 하루를 따라간다. */
function ChannelDiscovery() {
  return <>
    <p>일본에서 개발자 일을 그만두고 한국에 돌아와서, 제 유튜브 채널을 운영하면서 다른 채널의 영상 편집도 맡았습니다.</p>
    <p>그때 제가 아침 6시에 일어나서 제일 먼저 한 일은 유튜브를 켜는 것이었습니다. 구독해 놓은 관련 채널이 약 200개였습니다. 물론 거기 올라오는 영상을 전부 보고 앉아 있으면 정작 제 영상은 언제 만들겠습니까.</p>
    <p>일단 새로 올라온 영상들의 썸네일을 쭉 훑어봅니다. 그러다 저도 모르게 마우스가 가는 영상이 있으면 그때부터 생각을 해 봅니다.</p>
    <p className="professional-quote">내가 이걸 왜 누르려고 했지?</p>
    <p>조회수도 봤습니다. 제가 궁금했던 건 평소에 이 정도 조회수가 나오던 채널이 아닌데 유독 이 영상만 왜 이렇게 많이 봤을까 하는 것이었습니다.</p>
    <p>비슷한 소재를 다른 채널에서도 다뤘는지 찾아보고, 제목을 어떻게 붙였는지, 어느 장면을 썸네일로 썼는지 비교했습니다. 그러고 나서 직접 영상을 봤습니다. 3~4배속으로요.</p>
    <p>재미있었던 부분이나 다음에 써먹어 볼 만한 게 있으면 따로 적어 놨다가 다음 영상을 기획할 때 다시 꺼내 봤습니다.</p>
    <p>그리고 밤 10시가 되면 아침 6시에 했던 일을 다시 시작했습니다.</p>
    <p>영상 일을 하면서 제가 제일 갖고 싶었던 것 중에 하나가 소위 말하는 ‘감’이었습니다.</p>
    <p><strong>감각을 키우는 방법을 배웠는데, 그 방법은 놀라울 정도로 감각적이지 않았습니다.</strong></p>
  </>;
}

/** 채팅 반응으로 찾은 구간을 영상에서 다시 살펴본 이유를 설명한다. */
function ProductionDiscovery() {
  return <>
    <p>4시간짜리 방송을 4배속으로 돌려 봐도 한 시간이 걸립니다. 아직 편집은 시작도 안 했는데 어디를 편집할지 찾아보는 데만 벌써 한 시간입니다.</p>
    <p>그런데 생각해 보니 방송을 보시던 분들이 어디가 재미있었는지 실시간으로 적어 주고 계셨습니다.</p>
    <p className="professional-quote">ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ</p>
    <p>유튜브 API를 이용하면 라이브 방송 채팅을 확인할 수 있지 않을까? 그럼 누군가 이미 만들어 놨겠지?</p>
    <p>GitHub에 들어가 보니 역시 있더군요. 거기 공개돼 있던 Python 프로그램으로 ‘ㅋㅋㅋ’ 같은 표현이 어느 시간대에 몰리는지 찾아서 그 부분부터 영상을 돌려 봤습니다.</p>
    <p>물론 ‘ㅋㅋㅋ’를 아무리 열심히 읽어 봐야 이 사람들이 왜 웃었는지는 알 수가 없습니다. 앞뒤로 돌려 보고 무슨 일이 있었는지 확인합니다. 이 장면을 쓸지, 쓴다면 어디서부터 보여 줘야 처음 보는 사람도 웃을 수 있을지는 제가 정해야 했습니다.</p>
    <p>매일 모으는 자료는 대부분 구글 스프레드시트에 정리했습니다. 그러다 여러 자료를 왔다 갔다 하면서 서로 어떤 관계가 있는지 따라가야 할 때는 SQLite에 테이블을 나눠서 넣고 JOIN을 걸어 봤습니다.</p>
    <p>개발자를 그만뒀다고 해서 모든 문제를 영상 편집 프로그램만으로 해결해야 하는 것은 아니었습니다.</p>
    <aside className="product-related">관련 글 · <Link to="/projects/bootstrapper#review">Codex가 만들어 준 프로그램을 제 계정으로 실행해 봤더니</Link></aside>
  </>;
}

/** 편집에 공을 들인 두 영상이 서로 다른 반응을 얻었던 경험을 담는다. */
function ResourceAllocation() {
  return <>
    <p>여러 명이 같이 방송한 걸 각자 녹화해 놓은 영상이 17개였습니다. 같은 장면도 누구 화면으로 보여 주느냐에 따라 재미가 달라집니다. 이쪽 사람 화면에서 사고가 났는데 정작 재미있는 건 저쪽 사람 반응일 수도 있으니까요.</p>
    <p>그걸 일일이 맞춰 가며 2주 정도 작업해서 20분짜리 영상 두 편을 만들었습니다. 영상 자체에는 꽤 자신이 있었습니다.</p>
    <p>그런데 이번만큼은 썸네일을 조금 감성적으로 만들어 보고 싶었습니다.</p>
    <p>그리고 조회수는 망했습니다.</p>
    <p>왜 그렇게 안 됐을까 생각해 봤는데, 저는 그때 고른 썸네일이 계속 마음에 걸렸습니다. 제가 아무리 열심히 이쪽 사람 화면과 저쪽 사람 화면을 바꿔 가며 편집해 놨어도, 시청자가 맨 처음 보는 건 제가 마지막에 만들어 놓은 썸네일 한 장입니다.</p>
    <p>게다가 저는 그 한 장을 보고 남의 영상을 볼지 말지 결정하는 일을 하루에 두 번씩 하고 있었습니다.</p>
    <h2>이번 건 잘되겠다 싶었습니다</h2>
    <p>그 뒤에 예전 영상에서 비슷한 콘셉트의 하이라이트를 모아 10분 정도 되는 영상을 한 편 만들었습니다. 그동안 올렸던 영상의 조회수와 시청자 반응을 계속 보고 있었으니 어떤 장면을 한데 모으면 사람들이 좋아할지 어느 정도 감이 왔습니다.</p>
    <p>이미 편집해 놓은 영상들이니 필요한 부분만 뚝뚝 잘라다 이어 붙여도 됐습니다. 그런데 잘될 것 같은데 대충 만들 이유가 없지 않습니까. After Effects로 효과도 직접 만들고 장면이 넘어갈 때 쓸 트랜지션도 따로 만들었습니다.</p>
    <p>썸네일에도 힘을 빡 줬습니다.</p>
    <p>이번에는 이 장면이 왜 재미있는지를 어떻게 하면 한눈에 알아볼 수 있을까부터 생각했습니다. 영상은 제가 생각했던 것보다도 훨씬 잘됐습니다.</p>
    <p>돌이켜 보면 편집에 공을 들인 건 두 번 다 마찬가지였습니다. 두 번째에는 어디에 공을 들일지를 먼저 정해 놨습니다.</p>
    <aside className="product-related">관련 글 · <Link to="/projects/yms/cases/publication">{ymsPublicationTitle}</Link></aside>
  </>;
}

export const productBodies = {
  'channel-discovery': ChannelDiscovery,
  'production-discovery': ProductionDiscovery,
  'resource-allocation': ResourceAllocation,
};

/** 제목으로 한 약속을 첫 장면에서 지킨 예를 실제 스터디룸 글로 연결한다. */
export function ProductDataClosing() {
  return <section className="professional-copy">
    <h2>어그로를 끌었으면 책임을 져야 합니다</h2>
    <p>이 포트폴리오에 「<Link to="/projects/study-room">2099년 1월 1일에 쓸 방을 예약했습니다</Link>」라는 글이 있습니다.</p>
    <p>이렇게 써 놨으면 글을 열자마자 2099년 얘기가 나와야 합니다. 스터디룸 예약 관리 시스템을 개발하는 데 무슨 기술을 썼는지 한참 설명하고 있으면 곤란합니다.</p>
    <p>그래서 당시 테스트 결과에서 예약 날짜부터 꺼내 놨습니다. 2099년 1월 1일 오전 10시부터 11시까지, 1번 방입니다.</p>
    <p>영상 편집을 그만두고 개발자로 돌아왔는데, 아직도 제목을 정해 놓고 첫 장면을 고르고 있습니다.</p>
    <p>그런데 그렇게 제목이 중요하다는 사람이 이 페이지 메뉴에는 왜 ‘제품·데이터’라고 적어 놨느냐고요?</p>
    <p>메뉴에까지 어그로를 걸어 놓으면 어디를 눌러야 할지 모르지 않겠습니까.</p>
  </section>;
}
