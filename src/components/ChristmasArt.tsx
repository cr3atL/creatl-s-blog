import { useEffect, useId, useRef, useState } from 'react';
import { CharacterArt, OrangePaths } from './CallingCardArt';
import '../styles/pages/christmas.css';

export function isChristmasSeason() {
  return new Date().getMonth() === 11;
}

function SantaHat() {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path fill="#dd433b" stroke="#fffaf1" strokeWidth="18" d="M153 376Q198 236 283 243Q342 246 389 316L285 300L319 365Z"/>
    <path fill="#e74437" stroke="#78382b" strokeWidth="4" d="M153 376Q198 236 283 243Q340 243 389 316Q331 301 302 304L319 365Z"/>
    <path fill="#b5292a" d="M257 275Q291 321 260 350L317 344Q298 299 286 283Q316 302 363 299Q299 265 257 275"/>
    <path d="M280 279Q290 282 304 308M179 345Q188 325 207 307" stroke="#923b2c" strokeWidth="4" fill="none"/>
    <path d="M213 294L223 284M234 277L240 272" stroke="#ff9170" strokeWidth="8"/>
    <path d="M153 363Q167 357 183 357Q235 340 287 340Q322 327 329 350Q336 373 312 379Q237 375 162 403Q144 409 140 393Q131 371 153 363Z" fill="#fffaf0" stroke="#8b5344" strokeWidth="4"/>
    <path d="M154 393Q240 366 308 370" fill="none" stroke="#eedbc8" strokeWidth="7"/>
    <path d="M365 299Q370 283 388 292Q401 286 408 304Q423 317 409 331Q404 349 385 343Q363 346 362 331Q346 317 365 299Z" fill="#fffcf5" stroke="#824132" strokeWidth="4"/>
    <path d="M368 325Q378 342 401 330" stroke="#eedcca" strokeWidth="6" fill="none"/>
    <g transform="translate(303 365) scale(1.7)">
      <path fill="#198876" d="M1 0Q-11-14-20-6Q-17-4-16 0Q-7-4 1 0M0 0Q-3-9 2-18Q6-12 10-13Q9-6 0 0"/>
      <circle r="4" fill="#df4434"/><circle cx="-6" cy="2.3" r="3.7" fill="#b92f30"/><circle cx="-4" cy="-4" r="3.6" fill="#f76547"/>
    </g>
  </g>;
}

export function ChristmasMark() {
  return <svg className="orange-mark" viewBox="0 0 40 42" overflow="visible" aria-hidden="true">
    <OrangePaths />
    <g transform="translate(-8 -33) scale(.115)"><SantaHat /></g>
  </svg>;
}

function ChristmasTree() {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M515 511 456 942" stroke="#95582c" strokeWidth="25"/>
    <path d="M511 413Q499 481 427 568L459 561Q432 611 363 666L420 662Q408 723 316 791L369 783Q354 835 285 887Q418 933 600 901Q553 839 550 799L602 809Q552 754 535 686L590 702Q541 635 532 564L567 581Q520 478 511 413Z" fill="#197565"/>
    <path d="M499 530Q482 605 430 640M491 680Q456 755 402 788M485 789Q458 846 390 878" stroke="#409a7e" strokeWidth="12" fill="none"/>
    <path d="M509 357 522 391 560 393 530 416 541 453 509 433 477 454 488 417 458 393 496 391Z" fill="#ffc766" stroke="#fff0b6" strokeWidth="5"/>
    <g fill="#e64c40"><circle cx="514" cy="604" r="16"/><circle cx="555" cy="837" r="16"/><circle cx="467" cy="733" r="13"/></g>
    <g transform="translate(505 710) scale(1.24)"><OrangePaths /></g>
    <g transform="translate(464 831) scale(1.13)"><OrangePaths /></g>
  </g>;
}

function Snowflake({ transform }: { transform: string }) {
  return <g transform={transform} stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round">
    {[0, 60, 120].map(angle =>
      <path key={angle} transform={`rotate(${angle})`} d="M0-11V11M-3-9L0-6L3-9M-3 9L0 6L3 9"/>
    )}
  </g>;
}

const greetings = [
  '圣诞快乐！(≧▽≦)ノ',
  '平安喜乐 ( ´ ▽ ｀ )',
  '天天开心！ヽ(・∀・)ﾉ',
  '心想事成 (๑•̀ㅂ•́)و✧',
  '万事顺意 (｡･ω･｡)ﾉ',
  '新年快乐！(＾▽＾)',
];

function ChristmasGift() {
  const button = useRef<HTMLButtonElement>(null);
  const noteId = useId();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(-1);

  function toggle() {
    if (!open) setIndex(previous => (previous + 1) % greetings.length);
    setOpen(!open);
  }

  useEffect(() => {
    if (!open) return;
    function dismiss(event: MouseEvent) {
      const target = event.target;
      if (target instanceof Element && (button.current?.contains(target) || target.closest('.blog-mode'))) return;
      setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('click', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('click', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <>
    <button ref={button} type="button" className="christmas-gift"
      aria-label={open ? '收起圣诞礼物' : '拆开圣诞礼物'}
      aria-expanded={open} aria-controls={noteId} aria-describedby={open ? noteId : undefined} onClick={toggle}>
      <svg viewBox="0 0 78 78" aria-hidden="true" strokeLinejoin="round">
        <g stroke="#7b342d" strokeWidth="1.5">
          <path d="M10 35H66L64 71 13 69Z" fill="#db4038"/>
          <path d="M52 35H66L64 71 51 70Z" fill="#ad3029" stroke="none"/>
          <path d="m30 37 11-1 1 34-11-1Z" fill="#ffd273" stroke="none"/>
          <g className="christmas-gift__lid">
            <path d="M36 26C-16 7 30-10 36 26C47-14 86 10 36 26Z" fill="none" stroke="#ef9f29" strokeWidth="6"/>
            <path d="M6 24Q43 22 70 25L70 39 6 38Z" fill="#ed5443"/>
            <path d="M29 24 42 24 42 38 29 38Z" fill="#ffd273" stroke="none"/>
          </g>
        </g>
        <g fill="#fff1c0"><circle cx="21" cy="49" r="2"/><circle cx="55" cy="60" r="2"/><circle cx="46" cy="47" r="1.9"/><circle cx="25" cy="61" r="1.9"/></g>
      </svg>
    </button>
    <div className="christmas-note" id={noteId} role="status" hidden={!open}>{greetings[index]}</div>
  </>;
}

export function ChristmasSticker() {
  return <div className="character-sticker character-sticker--christmas">
    <svg className="character-sticker__figure" viewBox="-45 208 680 820" aria-hidden="true">
      <ChristmasTree />
      <Snowflake transform="translate(25 546) rotate(14) scale(2.7)" />
      <Snowflake transform="translate(469 328) rotate(-12) scale(1.7)" />
      <Snowflake transform="translate(102 893) rotate(4) scale(1.7)" />
      <g className="character-sticker__accents" fill="var(--star-color)">
        {['translate(93 300) rotate(-9) scale(2.3)', 'translate(41 709) scale(1.5)', 'translate(556 292) scale(1.15)'].map(transform =>
          <g key={transform}><path transform={transform} d="M0-13Q2-1 11 0Q2 2 0 13Q-2 2-11 0Q-2-2 0-13Z"/></g>
        )}
      </g>
      <CharacterArt />
      <SantaHat />
      <path d="M118 997Q226 1018 384 992" stroke="var(--blog-rule)" strokeWidth="6" strokeLinecap="round" fill="none"/>
    </svg>
    <ChristmasGift />
  </div>;
}
