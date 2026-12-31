import { useId, useRef, useState, type ReactNode } from 'react';
import type { Evidence } from './content';
import type { Capture, Diagram } from './casebook';
import './exhibits.css';

/** 외부 근거는 해당 사례와 함께 탐색할 수 있게 표시한다. */
export function EvidenceLinks({ items, children }: { items: Evidence[]; children?: ReactNode }) {
  return !!items.length && <ul className="links">
    {items.map((item) => <li key={item.url}><a href={item.url}>{item.label}</a></li>)}
    {children}
  </ul>;
}

type TableValue = string | Evidence | { label: string; evidence: Evidence[] };
export type TableRow = TableValue[];

/** 연결할 근거가 있는 표 항목만 링크로 만든다. */
function tableCell(value: TableValue) {
  if (typeof value === 'string') return value;
  if ('evidence' in value) return <>{value.label}<EvidenceLinks items={value.evidence} /></>;
  return <a href={value.url}>{value.label}</a>;
}

/** 인쇄본에서는 첫 열의 제목을 통해 해당 프로젝트나 사례로 이동할 수 있다. */
export function DataTable({ headings, rows }: { headings: string[]; rows: TableRow[] }) {
  return <div className="table-scroll"><table>
    <thead><tr>{headings.map((heading) => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...rest], rowIndex) => <tr key={rowIndex}>
      <th scope="row">{tableCell(first)}</th>
      {rest.map((cell, index) => <td key={headings[index + 1]}>{tableCell(cell)}</td>)}
    </tr>)}</tbody>
  </table></div>;
}

/** Vite 정적 자산을 루트와 GitHub Pages 하위 경로에서 동일하게 찾는다. */
export function mediaPath(key: string, extension = 'webp') {
  return './evidence/' + key + '.' + extension;
}

/** 정지 프레임은 본문에 유지하고 확대 또는 시연은 요청 시에만 연다. */
function Exhibit({ item }: { item: Capture }) {
  const zoomable = !item.motion;
  const titleId = useId();
  const descriptionId = useId();
  const [fit, setFit] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [motionFailed, setMotionFailed] = useState(false);
  const imageSource = mediaPath(item.key, item.extension);

  const description = <>
    {item.context && <span className="exhibit-context">{item.context}</span>}
    <span>{item.caption}</span>{item.source && <> <a href={item.source}>{item.source.endsWith('.html') ? 'HTML 소스' : '원본'}</a></>}
  </>;

  /** 다시 열면 스크롤과 배율을 최초 확대 상태로 되돌린다. */
  function show() {
    setFit(false);
    setMotionFailed(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  return <figure className="exhibit" data-capture={item.key}>
    {failed
      ? <p className="exhibit-unavailable" role="status">캡처를 불러오지 못했습니다.</p>
      : <button type="button" className="exhibit-trigger" ref={trigger} onClick={show} aria-label={item.label + (item.motion ? ' 시연 보기' : ' 이미지 확대')}>
        <img loading="lazy" decoding="async" width={item.size?.[0]} height={item.size?.[1]}
          src={imageSource} alt={item.label} onError={() => setFailed(true)} />
        <span className="exhibit-action" aria-hidden="true">{item.motion ? '시연 보기' : '이미지 확대'}</span>
      </button>}
    <figcaption><strong>{item.label}</strong>{description}</figcaption>
    <dialog ref={dialog} className="exhibit-dialog" data-zoomable={zoomable || undefined}
      aria-labelledby={titleId} aria-describedby={zoomable ? descriptionId : undefined} onClose={() => {
        setOpen(false);
        trigger.current?.focus();
      }}>
      <header>
        <h2 id={titleId}>{item.label}</h2>
        <form method="dialog" className={zoomable ? 'exhibit-tools' : undefined}>
          {zoomable && <button type="button" onClick={() => setFit(!fit)}>{fit ? '확대 보기' : '전체 보기'}</button>}
          <button>닫기</button>
        </form>
      </header>
      {open && (item.motion
        ? motionFailed ? <p role="status">시연을 재생할 수 없습니다. {item.source && <a href={item.source}>원본 보기</a>}</p>
          : <video controls playsInline preload="metadata" poster={imageSource} src={mediaPath(item.key, 'mp4')} aria-label={item.label + ' 녹화 화면'} onError={() => setMotionFailed(true)} />
        : <div className="exhibit-viewport" data-fit={fit || undefined} tabIndex={0} role="region" aria-label={item.label + ' 이미지'}>
            <img src={imageSource} alt={item.label} />
          </div>)}
      {open && zoomable && <p className="exhibit-description" id={descriptionId}>{description}</p>}
    </dialog>
  </figure>;
}

/** 시연과 관리 증빙을 원본 출처와 함께 전시한다. */
export function Gallery({ items, kind = 'features' }: {
  items: Capture[];
  kind?: 'features' | 'records' | 'setup' | 'design-index' | 'design';
}) {
  return <div className="exhibit-grid" data-gallery={kind}>{items.map((item) => <Exhibit key={item.key} item={item} />)}</div>;
}

/** 성장 전체 영상은 선택한 시점에 로드하며 원본 링크를 유지한다. */
export function GrowthFilm() {
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  return <figure className="growth-film">
    {active
      ? failed ? <p role="status">영상을 불러오지 못했습니다.</p>
        : <video controls playsInline preload="metadata" poster={mediaPath('creature-showcase')} src={mediaPath('creature-showcase', 'mp4')} aria-label="생명체 성장 전체 시연" onError={() => setFailed(true)} />
      : <button type="button" className="film-trigger" onClick={() => setActive(true)}>
        <img loading="lazy" src={mediaPath('creature-showcase')} alt="세 종류의 크리처를 성장 단계별로 비교하는 팀의 시연 화면" />
        <span>성장 영상 열기</span>
      </button>}
    <figcaption>크리처 성장 단계 비교를 위해 팀이 제작한 시연 영상 · <a href="https://heebaek200.github.io/shared-creature-game/images/demos/21-creature-growth-showcase.mp4">원본 보기</a></figcaption>
  </figure>;
}

/** 순서·동시성·대안 비교를 실제 글자로 렌더링해 확대와 인쇄를 지원한다. */
export function DecisionDiagram({ diagram }: { diagram: Diagram }) {
  const caption = useId();
  const rowCount = diagram.kind === 'lanes' ? Math.max(0, ...diagram.columns.map(({ steps }) => steps.length)) : 0;
  return <figure className="decision-diagram" data-kind={diagram.kind} aria-labelledby={caption}>
    <figcaption id={caption}>{diagram.title}</figcaption>
    {diagram.kind === 'table' ? <DataTable headings={diagram.headings} rows={diagram.rows} />
      : diagram.kind === 'states' ? <div className="table-scroll"><table className="state-transitions">
      <thead><tr><th scope="col">현재 상태</th><th scope="col">전이 조건</th><th scope="col">다음 상태</th></tr></thead>
      <tbody>{diagram.transitions?.map(({ from, trigger, to }) => <tr key={trigger}>
        <td><span>{from}</span></td><td>{trigger}</td><td><span>{to}</span></td>
      </tr>)}</tbody>
    </table></div> : diagram.kind === 'lanes'
      ? <div className="table-scroll"><table className="sequence-table">
        <thead><tr>{diagram.columns.map((column) => <th key={column.label} scope="col">{column.label}</th>)}</tr></thead>
        <tbody>{Array.from({ length: rowCount }, (_, index) => <tr key={index}>
          {diagram.columns.map((column) => <td key={column.label}>{column.steps[index] ?? '—'}</td>)}
        </tr>)}</tbody>
      </table></div>
      : <ul className="decision-columns">{diagram.columns.map((column) => <li key={column.label}>
        <strong>{column.label}</strong>
        <ol>{column.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </li>)}</ul>}
  </figure>;
}
