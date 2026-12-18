import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { PreviewPhotoCredits } from '../articles/breakpoint/previewPhotos';
import { illustrationCredit } from '../articles/breakpoint/references';
import { markdown, muteUpstairs } from '../articles/mute-upstairs';
import { localHref, lookup, photoCredits, referenceFor } from '../articles/mute-upstairs/references';
import ArticleReader, { ArticleReference } from '../components/ArticleReader';
import ResponsiveLayout from '../components/ResponsiveLayout';

const files = import.meta.glob<string>('../articles/mute-upstairs/*.{jpg,mp3}', {
  eager: true, import: 'default',
});
const sizes: Record<string, [number, number]> = {
  './hammer.jpg': [1280, 828], './cabinets.jpg': [614, 561], './cast.jpg': [1280, 960],
  './office.jpg': [1280, 857], './ears.jpg': [1280, 1280],
};
const asset = (path: string) => files['../articles/mute-upstairs/' + path.slice(2)];

// Two places in the essay play the same hammer take. Only one button owns playback at a time.
const Playback = createContext<RefObject<HTMLAudioElement | null> | null>(null);

function Recording({ src, children }: { src: string; children: ReactNode }) {
  const current = useContext(Playback)!;
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  function reset() {
    if (current.current === audio.current) current.current = null;
    setPlaying(false);
    setProgress(0);
  }

  function toggle() {
    const clip = audio.current!;
    if (current.current === clip) {
      clip.pause();
      reset();
      return;
    }
    current.current?.pause();
    current.current = clip;
    setFailed(false);
    setPlaying(true);
    clip.volume = 0.4;
    clip.currentTime = 0;
    clip.play().catch(() => {
      if (current.current !== clip) return;
      reset();
      setFailed(true);
    });
  }

  return <>
    <button type="button" className="article-recording" onClick={toggle} aria-pressed={playing}
      aria-label={`现场录音 · ${children}`} title={playing ? '停止播放' : '播放现场录音'}
      style={{ backgroundSize: progress + '% 100%' }}>{children}</button>
    <audio ref={audio} preload="none" src={src} onEnded={reset}
      onPause={event => { if (event.currentTarget.paused) reset(); }}
      onTimeUpdate={({ currentTarget: clip }) => {
        if (current.current === clip && clip.duration) setProgress(100 * clip.currentTime / clip.duration);
      }} />
    {failed && <span role="alert"> 播放失败，<a href={src}>打开录音</a></span>}
  </>;
}

const components: Components = {
  a({ href, children }) {
    if (!href) return <>{children}</>;
    if (href.endsWith('.mp3')) return <Recording src={asset(href)}>{children}</Recording>;
    const reference = referenceFor(href);
    if (reference) return <ArticleReference href={localHref(href)} reference={reference}>{children}</ArticleReference>;
    return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
  },
  p({ node, children }) {
    const image = node?.children[0];
    if (node?.children.length === 1 && image?.type === 'element' && image.tagName === 'img') {
      const { src, alt, title } = image.properties;
      const file = String(src);
      const [width, height] = sizes[file];
      return <figure>
        <img src={asset(file)} alt={String(alt)} width={width} height={height} loading="lazy" decoding="async" />
        <figcaption>{String(title)}</figcaption>
      </figure>;
    }
    return <p>{children}</p>;
  },
};

export default function MuteUpstairsArticle() {
  const current = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => {
    current.current?.pause();
    current.current = null;
  }, []);

  return <ResponsiveLayout blog>
    <ArticleReader date={muteUpstairs.date} initialReference="p117057" lookup={lookup}>
      <Playback.Provider value={current}>
        <Markdown components={components} skipHtml>{markdown}</Markdown>
      </Playback.Provider>
      <PreviewPhotoCredits include={photoCredits}>
        {Array.from(photoCredits, id => {
          const photo = illustrationCredit(id);
          if (!photo) return null;
          return <li key={id}>
            <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.subject}</a>
            {photo.byline}
            {photo.license && <a href={photo.license} target="_blank" rel="license noopener noreferrer">{photo.terms}</a>}
          </li>;
        })}
      </PreviewPhotoCredits>
    </ArticleReader>
  </ResponsiveLayout>;
}
