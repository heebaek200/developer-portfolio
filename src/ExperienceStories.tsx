import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ExperienceGroup, ExperienceStory } from './experiences';
import { ProfessionalIntro, professionalBodies } from './ProfessionalDetail';
import { ProductDataIntro, ProductDataClosing, productBodies } from './ProductDataDetail';
import './professional-story.css';

const stories = { ...professionalBodies, ...productBodies };

/** 접힌 글도 개별 주소에서 같은 본문과 예시를 사용한다. */
function StoryBody({ story }: { story: ExperienceStory }) {
  const Body = stories[story.id];
  return <div className="professional-copy"><Body /></div>;
}

/** 각 글을 독립적으로 펼치면서 모두 이어 읽을 수도 있게 한다. */
export function ExperienceCollection({ area, children }: { area: ExperienceGroup; children: ReactNode }) {
  const chapters = useRef<HTMLDivElement>(null);
  const [allOpen, setAllOpen] = useState(false);

  function toggleAll() {
    chapters.current?.querySelectorAll('details').forEach((chapter) => { chapter.open = !allOpen; });
  }

  function syncChapters() {
    setAllOpen(!chapters.current?.querySelector('details:not([open])'));
  }

  return <article className="professional-story">
    <header>
      <div className="professional-byline"><h1>{area.title}</h1><span>{area.byline}</span></div>
      {area.id === 'professional' ? <ProfessionalIntro /> : <ProductDataIntro />}
    </header>
    <div className="professional-tools">
      {children}
      <button type="button" className="quiet-button" aria-controls="professional-chapters" onClick={toggleAll}>
        {allOpen ? '모두 접기' : area.id === 'professional' ? '네 편 모두 펼치기' : '세 편 모두 펼치기'}
      </button>
    </div>
    <div className="professional-chapters" id="professional-chapters" ref={chapters}>
      {area.items.map((story, index) => <details key={story.id} onToggle={syncChapters}>
        <summary id={story.id}>
          <span className="professional-number">{String(index + 1).padStart(2, '0')}</span>
          <small>{story.subject}</small>
          <strong>{story.title}</strong>
        </summary>
        <StoryBody story={story} />
        <footer><Link to={'/experiences/' + story.id} aria-label={story.title + ' · 이 글만 보기'}>이 글만 보기</Link></footer>
      </details>)}
    </div>
    {area.id === 'product-data' && <ProductDataClosing />}
  </article>;
}

/** 홈, 경력과 인쇄본에서 직접 찾아온 방문자에게 한 편을 열고 같은 분류의 다음 글을 연결한다. */
export function ExperienceArticle({ area, story }: { area: ExperienceGroup; story: ExperienceStory }) {
  const next = area.items[area.items.findIndex((item) => item.id === story.id) + 1];
  const collection = '/experiences?area=' + area.id;
  return <article className="professional-story">
    <header>
      <div className="professional-byline">
        <Link to={collection + '#' + story.id}>{area.title} 사례 목록</Link>
        <span>{story.subject}</span>
      </div>
      <h1>{story.title}</h1>
    </header>
    <StoryBody story={story} />
    <footer>{next
      ? <Link to={'/experiences/' + next.id}>다음 글 · {next.title}</Link>
      : <Link to={collection}>{area.title} 처음부터 읽기</Link>}
    </footer>
  </article>;
}
