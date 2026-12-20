import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { PreviewPhotoCredits } from '../articles/breakpoint/previewPhotos';
import { illustrationCredit } from '../articles/breakpoint/references';
import { markdown, muteUpstairs } from '../articles/mute-upstairs';
import { localHref, lookup, photoCredits, referenceFor } from '../articles/mute-upstairs/references';
import ArticleReader, { ArticleReference } from '../components/ArticleReader';
import useReducedMotion from '../hooks/useReducedMotion';

const files = import.meta.glob<string>('../articles/mute-upstairs/*.{jpg,mp3}', {
  eager: true, import: 'default',
});
const sizes: Record<string, [number, number]> = {
  './hammer.jpg': [1280, 828], './cabinets.jpg': [614, 561], './cast.jpg': [1280, 960],
  './office.jpg': [1280, 857], './ears.jpg': [1280, 1280],
};
const asset = (path: string) => files['../articles/mute-upstairs/' + path.slice(2)];

// Two places in the essay play the same hammer take. Only one button owns playback at a time.
type Player = {
  current: HTMLAudioElement | null;
  context?: AudioContext;
  meters: WeakMap<HTMLAudioElement, AnalyserNode>;
};
const Playback = createContext<Player | null>(null);

// Keep playback native until Web Audio is available and running. An audio
// element can be attached to a media source only once, even across replays.
async function connectMeter(player: Player, clip: HTMLAudioElement) {
  if (!window.AudioContext) return;
  try {
    const context = player.context ??= new AudioContext();
    if (context.state === 'suspended') await context.resume();
    if (player.current !== clip || player.meters.has(clip) || context.state !== 'running') return;
    const meter = context.createAnalyser();
    meter.fftSize = 512;
    const source = context.createMediaElementSource(clip);
    source.connect(context.destination);
    source.connect(meter);
    player.meters.set(clip, meter);
  } catch { /* Metering is optional. */ }
}

function RecordingLevel({ clip }: { clip: HTMLAudioElement }) {
  const player = useContext(Playback)!;
  const bars = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !bars.current) return;
    const nodes = Array.from(bars.current.children) as HTMLElement[];
    const samples = new Float32Array(512);
    const levels = [.6, .9, .5];
    let frame = 0;
    let last = 0;
    function draw(now: number) {
      const meter = player.meters.get(clip);
      if (meter && now - last >= 45) {
        last = now;
        meter.getFloatTimeDomainData(samples);
        const power = samples.reduce((sum, value) => sum + value * value, 0) / samples.length;
        levels.unshift(Math.min(1, .2 + Math.pow(power, .22) * 1.7));
        levels.pop();
        nodes.forEach((bar, i) => { bar.style.transform = `scaleY(${levels[i]})`; });
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      nodes.forEach(bar => bar.style.removeProperty('transform'));
    };
  }, [clip, player, reduced]);
  return <span className="recording-level" aria-hidden="true" ref={bars}><i /><i /><i /></span>;
}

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
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) void connectMeter(current, clip);
    clip.play().catch(() => {
      if (current.current !== clip) return;
      reset();
      setFailed(true);
    });
  }

  return <>
    <button type="button" className="article-recording" onClick={toggle} aria-pressed={playing}
      aria-label={`现场录音 · ${children}`} title={playing ? '停止播放' : '播放现场录音'}
      style={{ backgroundSize: progress + '% 100%' }}>
      {playing && audio.current && <RecordingLevel clip={audio.current} />}{children}
    </button>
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
  const [player] = useState<Player>(() => ({ current: null, meters: new WeakMap() }));
  useEffect(() => () => {
    player.current?.pause();
    player.current = null;
    void player.context?.close().catch(() => {});
  }, [player]);

  return (
    <ArticleReader date={muteUpstairs.date} initialReference="p117057" lookup={lookup}>
      <Playback.Provider value={player}>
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
  );
}
