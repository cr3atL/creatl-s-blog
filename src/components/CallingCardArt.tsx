import { useId } from 'react';
import character from '../assets/brand/creatl-sticker.webp';

export function OrangeMark() {
  return <svg className="orange-mark" viewBox="0 0 40 42" aria-hidden="true">
    <OrangePaths />
  </svg>;
}

export function OrangePaths() {
  return <>
    <path fill="#f47331" d="M18 9C8 9 1 15 2.3 25c1.5 9 12 16.1 22 15.2 8.9-.8 15.6-7.3 13.2-17.2C35.3 14.6 27 8.8 18 9Z" />
    <path fill="#13aaa6" d="M18.2 9C16.5 6.1 14.9 2 17 .8c2.2-1.3 4.5.8 6.7 7.1 5.4-1.3 9.3-1.3 9.7.5.5 2.3-2 3.7-4.9 5.1 2.1 3 3 6.2.6 7.3-2 .9-5-3.8-7.1-5.8-4.5 2.5-8.2 3.2-8.9.4-.7-2.5 1.5-4 5.1-6.4Zm11.3 16.8c.4 4.4-4.9 5.1-5.1.5-.2-3.4 4.7-4.3 5.1-.5Zm-3.1 5.5c2.8-.4.6 5.3-3.6 5.6-3.8.3-.6-5.1 3.6-5.6Z" />
  </>;
}

export function NameUnderline() {
  return <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#f47331" d="M2 9C40 2 102 0 154 2Q197 4 199 7Q198 9 194 9C161 5 75 5 4 11Q0 12 2 9" />
  </svg>;
}

export function CharacterArt() {
  const id = useId();
  return <>
    <defs>
      {/* Outline of the small figure on the original 1280 × 1280 character sheet. */}
      <clipPath id={id}>
        <path d="M86 371 Q96 360 141 367 Q165 371 189 363 C231 349 251 349 275 339 Q301 329 327 350 Q369 347 382 363 Q390 377 370 426 C388 466 409 486 419 496 Q443 490 453 534 C459 547 451 571 451 585 Q473 650 431 680 C423 687 401 682 382 695 L393 713 Q415 765 399 798 L381 816 Q390 861 380 895 L372 957 C371 1000 316 998 294 977 Q277 966 282 923 L289 843 L281 841 Q267 879 271 927 C277 991 203 1007 183 966 Q176 949 190 897 L207 840 Q206 823 183 814 Q164 797 189 767 Q184 747 168 762 Q132 777 104 743 Q100 723 125 708 L154 669 Q133 668 127 623 Q85 602 94 576 Q111 570 111 526 Q89 498 86 470 L112 450 C92 439 68 391 86 371Z"/>
      </clipPath>
    </defs>
    <image href={character} x="72" y="328" width="400" height="672" clipPath={`url(#${id})`} />
  </>;
}

export function CharacterSticker() {
  return <div className="character-sticker" aria-hidden="true">
    <svg className="character-sticker__spark" viewBox="0 0 30 46">
      <path fill="#f47331" d="M10.2 2C10 0 13-.5 14 2 20 15 26 11 29 14q2 2-1 4c-5 5-3 21-5 25q-2 4-4 0C14 29 10 27 2 27q-4 0-1-4C8 15 9 10 10.2 2Z"/>
    </svg>
    <svg className="character-sticker__figure" viewBox="52 320 430 688">
      <CharacterArt />
    </svg>
    <svg className="character-sticker__lines" viewBox="0 0 40 49">
      <path fill="#13aaa6" d="M3 19C1 16 21-2 25 2C31 9 6 25 3 19M11 30C10 23 39 20 39 26C39 33 12 35 11 30M14 37C18 33 38 42 34 47C30 52 9 42 14 37"/>
    </svg>
  </div>;
}
