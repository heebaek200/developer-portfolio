import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { clips, demoPath, gifStories, highlights, scenarioSource, type Film } from './stockflow-media';
import './stockflow-media.css';

/** 재생 시각을 영상 컨트롤과 같은 분·초로 표시한다. */
function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

/** 사용자가 선택한 GIF 한 편만 불러오고 대화상자를 닫을 때 재생을 멈춘다. */
function GifViewer({ id, title, caption, children, onOpen }: {
  id: string; title: string; caption: string; children: ReactNode; onOpen?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const file = id + '.gif';
  const source = scenarioSource + file;
  // 같은 장면의 MP4가 있는 GIF는 고정된 원본을 열고, GIF 전용 두 편은 사이트에 함께 보관한다.
  const src = gifStories.some((scene) => scene.id === id)
    ? demoPath + file
    : source.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/');

  return <>
    <button type="button" className="sf-gif-open" aria-haspopup="dialog" aria-label={title + ' GIF 보기'} onClick={() => {
      onOpen?.();
      setFailed(false);
      setOpen(true);
      dialog.current?.showModal();
    }}>{children}</button>
    <dialog className="sf-gif" ref={dialog} aria-label={title} onClose={() => setOpen(false)}>
      <header>
        <strong>{title}</strong>
        <button type="button" onClick={() => dialog.current?.close()}>재생 종료</button>
      </header>
      {open && (failed ? <p role="status">GIF를 불러오지 못했습니다. 원본 링크에서 확인할 수 있습니다.</p>
        : <img src={src} alt={caption} referrerPolicy="no-referrer" onError={() => setFailed(true)} />)}
      <p>{caption} <a href={source}>GIF 원본</a></p>
    </dialog>
  </>;
}

/** 장면 이동도 재생 요청으로 처리한다. 원본 링크는 재생 오류가 나도 유지한다. */
function FilmPlayer({ film, player }: { film: Film; player: RefObject<HTMLVideoElement | null> }) {
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState('');
  const [started, setStarted] = useState(false);

  /** 최초 재생 전에도 선택한 장면부터 시작하도록 재생 위치를 먼저 지정한다. */
  function playFrom(seconds: number, focus = false) {
    const video = player.current;
    if (!video) return;
    setStarted(true);
    if (focus) video.focus({ preventScroll: true });
    video.currentTime = seconds;
    void video.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') setNotice('동영상의 재생 버튼을 눌러 주세요.');
    });
  }

  return <figure className="sf-film" data-film={film.id}>
    {failed
      ? <p role="status" className="sf-unavailable">영상을 불러오지 못했습니다. 아래에서 원본을 열 수 있습니다.</p>
      : <div className="sf-stage">
        <video ref={player} controls={started} tabIndex={started ? 0 : -1} playsInline preload="none"
          aria-label={film.title} aria-describedby={'caption-' + film.id}
          poster={demoPath + film.id + '.webp'} src={demoPath + film.id + '.mp4'}
          onError={() => setFailed(true)} onPlay={() => setNotice('')} />
        {!started && <button type="button" className="sf-play" aria-label={film.title + ' 재생'} onClick={() => playFrom(0, true)}>
          <span aria-hidden="true">▶</span>
        </button>}
      </div>}
    {notice && !failed && <p role="status">{notice}</p>}
    <figcaption>
      <p id={'caption-' + film.id} aria-live="polite">{film.description}</p>
      <div className="sf-links">
        {film.hasGif && <GifViewer id={film.id} title={film.title} caption={film.description} onOpen={() => player.current?.pause()}>GIF 보기</GifViewer>}
        <a href={scenarioSource + film.id + '.mp4?raw=true'}>1080p 원본 받기</a>
      </div>
    </figcaption>
    {film.chapters && !failed && <nav aria-label="영상 장면 이동" className="sf-chapters">
      {film.chapters.map(([time, label]) => <button key={time} type="button" onClick={() => playFrom(time)}>
        <span>{clock(time)}</span> {label}
      </button>)}
    </nav>}
  </figure>;
}

/** 시연을 바꾸면 이전 플레이어를 제거해 재생 위치와 오류 상태가 다음 편에 남지 않게 한다. */
export function StockFlowDemos() {
  const player = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState(highlights[0]);
  return <div className="sf-demos">
    <p>가상 매장 데이터를 사용한 로컬 시연입니다. 매장 운영과 업무별 기능 영상에는 한글 자막이 있습니다.</p>
    <div className="sf-picker" role="group" aria-label="StockFlow 시연 선택">
      {highlights.map((item) => <button type="button" key={item.id} aria-pressed={item.id === film.id}
          onClick={() => setFilm(item)}>
        {item.title} <span>{clock(item.seconds)}</span>
      </button>)}
      <select aria-label="짧은 시연 선택" value={film.chapters ? '' : film.id}
          onChange={(event) => setFilm(clips.find(({ id }) => id === event.target.value) ?? highlights[0])}>
        <option value="" disabled>짧은 시연 {clips.length}편</option>
        {clips.map((item) => <option key={item.id} value={item.id}>{item.title} · {clock(item.seconds)}</option>)}
      </select>
    </div>
    <FilmPlayer key={film.id} film={film} player={player} />
    <h3>GIF로 보는 발주와 마감</h3>
    <div className="sf-stories">
      {gifStories.map((scene) => <GifViewer key={scene.id} id={scene.id} title={scene.title} caption={scene.description} onOpen={() => player.current?.pause()}>
        <img src={demoPath + scene.id + '.webp'} width="480" height="240" loading="lazy" alt="" />
        <strong>{scene.title}</strong>
        <span>GIF 보기 · {clock(scene.seconds)}</span>
      </GifViewer>)}
    </div>
  </div>;
}

const related: Record<string, [clip: string, label: string]> = {
  stocktake: ['cookie-mobile-shift', '쿠키 마감 실사에서 장부와 실물을 맞추는 과정'],
  'receipt-retry': ['cookie-order-receipt', '점원이 먼저 받은 쿠키 12개를 입고로 등록하는 과정'],
  'ai-timeout': ['recommendation-compare', '두 매장에서 원두 추천량과 계산 근거를 확인하는 과정'],
};

/** 장애 재현 기록과 구분해 같은 기능을 정상적으로 사용하는 장면을 보여 준다. */
export function StockFlowCaseDemo({ caseId }: { caseId: string }) {
  const player = useRef<HTMLVideoElement>(null);
  const scene = related[caseId];
  const film = scene && clips.find(({ id }) => id === scene[0]);
  if (!film) return null;
  return <section className="sf-demos">
    <h2>관련 기능 시연</h2>
    <p>{scene[1]}입니다. 가상 매장의 정상 처리 화면을 담았습니다.</p>
    <FilmPlayer film={film} player={player} />
  </section>;
}
