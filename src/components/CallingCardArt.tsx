import character from '../assets/brand/creatl-sticker.webp';

export function OrangeMark() {
  return <svg className="orange-mark" viewBox="0 0 40 42" aria-hidden="true">
    <OrangePaths />
  </svg>;
}

export function OrangePaths() {
  return <>
    <path fill="#f47331" d="M18 9C8 9 1 15 2.3 25c1.5 9 12 16.1 22 15.2 8.9-.8 15.6-7.3 13.2-17.2C35.3 14.6 27 8.8 18 9Z" />
    <path className="orange-leaf" fill="#13aaa6" d="M18.2 9C16.5 6.1 14.9 2 17 .8c2.2-1.3 4.5.8 6.7 7.1 5.4-1.3 9.3-1.3 9.7.5.5 2.3-2 3.7-4.9 5.1 2.1 3 3 6.2.6 7.3-2 .9-5-3.8-7.1-5.8-4.5 2.5-8.2 3.2-8.9.4-.7-2.5 1.5-4 5.1-6.4Z" />
    <path fill="#13aaa6" d="M29.5 25.8c.4 4.4-4.9 5.1-5.1.5-.2-3.4 4.7-4.3 5.1-.5Zm-3.1 5.5c2.8-.4.6 5.3-3.6 5.6-3.8.3-.6-5.1 3.6-5.6Z" />
  </>;
}

export function NameUnderline() {
  return <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#f47331" d="M2 9C40 2 102 0 154 2Q197 4 199 7Q198 9 194 9C161 5 75 5 4 11Q0 12 2 9" />
  </svg>;
}

export function CharacterArt() {
  return <image href={character} x="72" y="328" width="400" height="672" />;
}

export function CharacterSticker() {
  return <div className="character-sticker" aria-hidden="true">
    <svg className="character-sticker__spark" viewBox="0 0 30 46">
      <path fill="#f47331" d="M10.2 2C10 0 13-.5 14 2 20 15 26 11 29 14q2 2-1 4c-5 5-3 21-5 25q-2 4-4 0C14 29 10 27 2 27q-4 0-1-4C8 15 9 10 10.2 2Z"/>
    </svg>
    <svg className="character-sticker__figure" viewBox="52 320 430 688">
      <CharacterArt />
    </svg>
    <svg className="character-sticker__lines" viewBox="0 0 40 49" fill="#13aaa6">
      <g className="character-sticker__accents">
        <path d="M3 19C1 16 21-2 25 2C31 9 6 25 3 19"/>
        <path d="M11 30C10 23 39 20 39 26C39 33 12 35 11 30"/>
        <path d="M14 37C18 33 38 42 34 47C30 52 9 42 14 37"/>
      </g>
    </svg>
  </div>;
}
