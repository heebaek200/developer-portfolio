import type { ReactNode } from 'react';
import { career, credentials, profile } from './content';
import portfolioQr from './portfolio-qr.svg';
import './print-summary.css';

export const printHeadline = profile.headline.join(' ');

/** Chrome에서 해시가 PDF 내부 이동으로 바뀌지 않도록 같은 사이트의 다른 진입 주소를 쓴다. */
function detailUrl(path: string) {
  const entry = window.location.pathname.endsWith('/index.html') ? '' : 'index.html';
  return profile.portfolio + entry + '#' + path;
}

/** 각 장의 아래쪽에 종이로도 읽을 수 있는 주소와 쪽 번호를 표시한다. */
function SheetFooter({ page }: { page: 1 | 2 }) {
  return <footer>
    <a href={profile.portfolio}>{profile.portfolio.replace('https://', '')}</a>
    {page === 1 ? <>
      <a href={profile.blog}>{new URL(profile.blog).host}</a>
      <a href={profile.github}>{profile.github.replace('https://', '')}</a>
    </> : <span>{profile.name}　·　개발자 포트폴리오</span>}
    <span className="print-counter">{page} / 2</span>
  </footer>;
}

/** 경력 페이지의 기간과 역할에 인쇄용으로 줄인 경험담을 붙인다. */
function CareerLine({ entry: [period, role], children }: { entry: typeof career[number]; children: ReactNode }) {
  return <div className="print-career-line">
    <span>{period.replace('–', ' - ')}</span>
    <div>
      <h3>{role}</h3>
      <p>{children}</p>
    </div>
  </div>;
}

/** 첫 장에서 두 번의 직업 선택과 경력, 사용 기술을 한 흐름으로 읽게 한다. */
function CareerSheet() {
  const [engineering, video, training] = career;
  return <section className="print-sheet">
    <header className="print-masthead">
      <div>
        <div className="print-name"><h1>{profile.name}</h1><span>{profile.role}</span></div>
        <div>일본 업무 시스템 개발 <b>6년 6개월</b></div>
      </div>
      <a className="print-qr" href={profile.portfolio}>
        <span>포트폴리오 <br />전체 보기</span>
        <img src={portfolioQr} width="82" height="82" alt="포트폴리오 QR 코드" />
      </a>
    </header>
    <section className="print-intro">
      <h2>{printHeadline}</h2>
      <p>첫 번째는 2014년, 컴퓨터공학과를 갓 졸업했을 때였습니다. 그때는 개발자가 무슨 일을 하는지도 잘 몰랐습니다.</p>
      <p>두 번째는 2026년입니다. 일본에서 개발자로 6년 반, 한국에서 영상 편집자로 5년 반을 일해 본 뒤였습니다.</p>
      <p>영상 편집을 하다 보니 일본에서 프로그램을 만들던 때가 종종 생각났습니다. 제가 프로그램 하나를 만들어 놓으면 그다음부터는 같이 일하는 분들이 매번 하던 일을 안 해도 됐습니다. 저는 그게 꽤 재미있었습니다.</p>
      <p>예전에 힘들었던 기억이 없어져서가 아니었습니다. <strong>오히려 어떤 일인지 알고 있는데도 다시 해 보고 싶었습니다.</strong></p>
    </section>
    <section>
      <h2>경력과 교육</h2>
      <CareerLine entry={engineering}>
        제조업 사내 시스템과 운송·창고 SaaS를 개발했습니다. FuelPHP로 만든 공통 코어를 Laravel로 다시 설계하고 고객사별 조회 조건은 팀과 함께 공통화했습니다. 협력사에서도 SQL 없이 입력 규칙을 바꿀 수 있게 <a href={detailUrl('/experiences/metadata-core')}>설정 화면을 하나 더 만들었습니다.</a>
      </CareerLine>
      <CareerLine entry={video}>
        제 채널을 운영하면서 다른 채널의 영상 편집도 맡았습니다. <a href={detailUrl('/experiences/channel-discovery')}>아침 6시부터 남의 유튜브를 보면서</a> ‘내가 이걸 왜 누르려고 했지?’ 싶으면 제목과 썸네일을 비교해 다음 기획에 써먹었습니다.
      </CareerLine>
      <CareerLine entry={training}>
        개발 공부를 다시 시작한 이튿날, 영상 편집할 때 제가 쓰고 싶었던 YMS를 기획했습니다. 학원에서 진행한 팀 프로젝트 세 번 모두 조장을 맡았습니다.
      </CareerLine>
    </section>
    <section>
      <h2>주로 쓰는 기술</h2>
      <dl className="print-skills">
        <div><dt>언어와 화면 개발</dt>
          <dd>요즘 주로 쓰는 언어는 Java, JavaScript, SQL입니다. <b>제일 자신 있는 건 <a href={detailUrl('/skills')}>CSS</a>입니다.</b> Flexbox와 Grid로 화면을 잡고 React와 TypeScript는 문서를 참고해 가며 씁니다.</dd>
        </div>
        <div><dt>서버와 데이터</dt>
          <dd>일본에서는 PHP와 PostgreSQL을 썼습니다. 스터디룸 예약은 Java와 JDBC로 구현했습니다. YMS에서는 Spring Boot와 JPA로 구현한 정산 기능을 검토했습니다.</dd>
        </div>
        <div><dt>협업과 배포</dt>
          <dd>GitHub Projects로 일을 나누고 동료가 기다리는 PR부터 검토했습니다. GitHub Actions와 Docker로 AWS EC2에 배포하고 MySQL 백업을 별도 DB에 복원했습니다.</dd>
        </div>
        <div><dt>영상과 자료 관리</dt>
          <dd>Premiere Pro와 After Effects로 영상을 만들고 Google Sheets에 자료를 모았습니다. 자료 사이의 관계를 따라갈 때는 SQLite에서 JOIN을 걸었습니다.</dd>
        </div>
      </dl>
    </section>
    <section className="print-education">
      <h2>학력·자격·어학</h2>
      <p>동아대학교 컴퓨터공학과 학사 · 2014년 졸업</p>
      <p>{credentials.join('　 /　 ')}</p>
    </section>
    <SheetFooter page={1} />
  </section>;
}

/** 둘째 장은 프로젝트마다 팀의 일과 직접 맡은 일을 함께 적고 원문으로 연결한다. */
function ProjectSheet() {
  return <section className="print-sheet print-projects">
    <header className="print-masthead">
      <h2>프로젝트</h2>
      <span>{profile.name}　/　{profile.role}</span>
    </header>
    <section className="print-project print-flagship">
      <div className="print-project-heading">
        <h3><a href={detailUrl('/projects/yms')}>YMS</a> · 유튜브 제작 관리</h3>
        <span>개인 프로젝트　·　2026.07 기획 / 12월 배포</span>
      </div>
      <p className="print-question">11월에 검수가 끝난 영상의 편집비를 12월에 받았습니다. 몇 월 장부에 적어야 할까요?</p>
      <p>제 채널이면 11월 제작비입니다. 제가 편집을 맡았으면 12월에 받은 돈이고요. 두 일을 다 해 봤더니 날짜를 하나만 적을 수 있게 만들어서는 곤란하겠더군요.</p>
      <p>검수 완료일로 제작비를 계산하고 지급일로 받은 돈을 조회하게 했습니다. 정산과 지급 기록 코드는 AI에 맡겼습니다. 저는 지급 완료를 두 번 요청해도 편집자 계정에 내역이 한 건만 남는지 확인했습니다.</p>
      <p>제가 정한 조건은 <a href={detailUrl('/productivity#design')}>API 명세</a> 한 곳에 적고 구현할 때도 테스트할 때도 같은 항목을 보도록 했습니다.</p>
      <div className="print-evidence">
        <a href={detailUrl('/projects/yms/cases/settlement')}>제작비와 지급일</a>
        <a href={detailUrl('/projects/yms#contract')}>API 명세를 한 곳에 둔 이유</a>
        <a href={detailUrl('/projects/yms/cases/ownership')}>팀을 떠나는 소유자의 작업 인계</a>
      </div>
    </section>

    <section className="print-project">
      <div className="print-project-heading">
        <h3><a href={detailUrl('/projects/stockflow')}>StockFlow</a> · ERP(재고 관리)</h3>
        <span>팀 프로젝트　·　5인 · 팀장 겸 개발자　·　2026.11 - 12</span>
      </div>
      <p>다섯 명이 사흘간 함께 설계한 뒤 저는 공통 인증과 발주 추세·추천 이력 화면을 구현했습니다. 제가 준비한 AWS 시연 서버 두 대를 한 대씩 교체하는 동안에도 로그인은 풀리지 않았습니다.</p>
      <p><b>4주짜리 프로젝트에서 마지막 일주일을 떼어 놨습니다.</b> 서로 만든 기능을 점주와 점원 입장에서 써 보려고요. 재고가 부족하다는 메일은 잘 왔습니다. 그런데 뭐가 얼마나 부족한지가 안 적혀 있었습니다.</p>
      <p>이제 메일만 봐도 12온스 종이컵이 한 개 부족한 걸 압니다. 팀에서 피드백 27건 중 24건을 반영했습니다.</p>
      <div className="print-evidence">
        <a href={detailUrl('/projects/stockflow#verification')}>마지막 일주일의 기록</a>
        <a href={detailUrl('/projects/stockflow#decisions')}>두 서버에서 로그인 상태 공유하기</a>
      </div>
    </section>

    <section className="print-project">
      <div className="print-project-heading">
        <h3><a href={detailUrl('/projects/creature')}>다 같이 키우는 생명체</a></h3>
        <span>팀 프로젝트 · 소셜 게이미피케이션　·　4인 · 팀장 겸 개발자　·　2026.10 - 11</span>
      </div>
      <p>그룹에서 사진을 올리거나 기상 체크인을 하면 생명체가 자랍니다. 저는 시즌이 바뀔 때 서버에서 처리할 일을 설계하고, 팀원들 코드를 리뷰했습니다.</p>
      <p>제 일을 멈출 때마다 어디까지 했는지 <b>포스트잇에 적어 뒀습니다.</b> 그렇게 리뷰를 하다가 화면을 켜 둔 채 시즌이 바뀌면 타이머가 지난 시즌의 종료 시각을 쓰는 걸 발견했습니다. 팀원이 시즌 정보를 다시 읽어 오도록 고쳤습니다.</p>
      <div className="print-evidence">
        <a href={detailUrl('/projects/creature#review')}>팀원과 주고받은 코드 리뷰</a>
        <a href={detailUrl('/projects/creature/cases/scheduler')}>제가 설계한 서버 재시작 후 시즌 처리</a>
      </div>
    </section>

    <section className="print-project">
      <div className="print-project-heading">
        <h3><a href={detailUrl('/projects/study-room')}>스터디룸 예약 관리 시스템</a></h3>
        <span>미니 팀 프로젝트 · 공간 예약　·　3인 · 팀장 겸 개발자　·　2026.09</span>
      </div>
      <p>같은 방, 같은 시간으로 예약을 여덟 건 신청했습니다. 한꺼번에요. <b>다행히 일곱 건이 실패했습니다.</b></p>
      <p>첫 예약이라 잠글 예약은 없어도 방은 있습니다. JDBC로 <a href={detailUrl('/projects/study-room/cases/reservation')}>방부터 잠그고</a> 예약 시간이 겹치는지 확인한 뒤 저장하는 코드는 제가 직접 작성했습니다. 자동 테스트 작성은 AI에 맡겼습니다.</p>
    </section>

    <section className="print-project">
      <div className="print-project-heading">
        <h3><a href={detailUrl('/projects/bootstrapper')}>GitHub Project Bootstrapper</a></h3>
        <span>개인 프로젝트 · GitHub 설정 자동화　·　2026.09 초기 버전</span>
      </div>
      <p>팀을 꾸릴 때마다 하던 GitHub 설정을 자동화했습니다. 제가 순서를 정하고 PowerShell 코드는 Codex에 맡겼습니다. 새 보드를 만들다 오류가 나도 쓰던 보드는 남도록 <a href={detailUrl('/projects/bootstrapper#review')}>기존 보기를 지우는 순서</a>를 바꾸고 실제 GitHub에서 확인했습니다.</p>
    </section>
    <SheetFooter page={2} />
  </section>;
}

/** 화면에서 읽은 두 장을 그대로 브라우저 인쇄 대화상자로 보낸다. */
export function PrintSummary() {
  return <article className="print-summary">
    <div className="print-action">
      <span>인쇄용 요약 · A4 2쪽</span>
      <button type="button" onClick={() => window.print()}>인쇄 또는 PDF 저장</button>
    </div>
    <CareerSheet />
    <ProjectSheet />
  </article>;
}
