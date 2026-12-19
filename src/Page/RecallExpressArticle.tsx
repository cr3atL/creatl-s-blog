import { useRef, useState } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { markdown, recallExpress } from '../articles/recall-express';
import credits from '../articles/recall-express/photos.json';
import { localHref, lookup } from '../articles/recall-express/references';
import ArticleReader, { ArticleReference } from '../components/ArticleReader';
import '../styles/pages/recall-express.css';

const files = import.meta.glob<string>('../articles/recall-express/*.{jpg,png}', {
  eager: true, import: 'default',
});
const asset = (path: string) => files['../articles/recall-express/' + path.slice(2)];
const sizes: Record<string, [number, number]> = {
  './01-name.jpg': [720, 846], './02-express.jpg': [720, 835], './03-doubao.jpg': [720, 1004],
  './04-reply.jpg': [720, 596], './05-verification.jpg': [720, 767], './06-tracking.png': [505, 211],
  './07-city.jpg': [720, 862], './08-search.jpg': [720, 523], './09-recall.jpg': [720, 585],
  './10-parcel.jpg': [720, 911], './11-freight.jpg': [720, 968], './12-send.jpg': [720, 766],
  './13-apology.jpg': [720, 1057], './cavalry.jpg': [786, 606], './manners.jpg': [960, 640],
  './race.jpg': [800, 600], './search-party.jpg': [960, 640],
};

const components: Components = {
  a({ href, children }) {
    if (!href) return <>{children}</>;
    if (href.startsWith('./')) {
      return <button type="button" className="recall-link" aria-haspopup="dialog"
        data-zoom={asset(href)}>{children}</button>;
    }
    const word = String(children);
    if (lookup(word)) return <ArticleReference href={localHref(href)} reference={word}>{children}</ArticleReference>;
    return <a href={localHref(href)} target="_blank" rel="noopener noreferrer">{children}</a>;
  },
  p({ node, children }) {
    const image = node?.children[0];
    if (node?.children.length !== 1 || image?.type !== 'element' || image.tagName !== 'img') {
      return <p>{children}</p>;
    }
    const file = String(image.properties.src);
    const alt = String(image.properties.alt);
    const [width, height] = sizes[file];
    return <figure className={/^\.\/\d/.test(file) ? 'recall-shot' : undefined}>
      <button type="button" className="recall-photo" aria-haspopup="dialog"
        aria-label={'放大查看 ' + alt} data-zoom={asset(file)}>
        <img src={asset(file)} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </button>
      <figcaption>{String(image.properties.title)}</figcaption>
    </figure>;
  },
};

export default function RecallExpressArticle() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [photo, setPhoto] = useState<{ src: string; alt: string }>();

  return <>
    <ArticleReader date={recallExpress.date} initialReference="马赛克" lookup={lookup}>
      <div className="recall-post" onClick={event => {
        const button = (event.target as Element).closest<HTMLButtonElement>('button[data-zoom]');
        if (!button?.dataset.zoom) return;
        const alt = button.querySelector('img')?.alt ?? button.innerText;
        setPhoto({ src: button.dataset.zoom, alt });
        dialog.current?.showModal();
      }}>
        <Markdown components={components} skipHtml>{markdown}</Markdown>
      </div>
      <details className="reading-photo-credits">
        <summary>正文与词条配图来源</summary>
        <ul>{credits.map(credit => <li key={credit.name}>
          <a href={credit.source} target="_blank" rel="noopener noreferrer">{credit.subject}</a>
          {' · '}{credit.by}{' · '}
          {credit.url ? <a href={credit.url} target="_blank" rel="license noopener noreferrer">{credit.license}</a>
            : credit.license}
        </li>)}</ul>
      </details>
    </ArticleReader>
    <dialog className="recall-viewer" ref={dialog} aria-label={photo?.alt}
      onClose={() => setPhoto(undefined)}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <form method="dialog"><button type="submit" aria-label="关闭大图">×</button></form>
      {photo && <img src={photo.src} alt={photo.alt} />}
    </dialog>
  </>;
}
