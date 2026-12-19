import { OrangePaths } from './CallingCardArt';

export default function BlogDoodles() {
  return <div className="blog-doodles" aria-hidden="true">
    <div className="doodle-cat">
      <svg viewBox="0 0 155 146" fill="none">
        <g transform="rotate(-14 74 79)" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path className="doodle-cat__outline" d="M40 63Q32 35 37 33Q41 30 61 47Q76 42 90 47Q105 26 110 30Q115 34 111 62Q123 80 113 93Q103 112 67 108Q37 107 33 87Q30 74 40 63Z" fill="var(--blog-paper)" />
          <path d="M21 68L9 64M20 81L5 83M125 70L140 64M127 81L142 84"/>
          <path d="M51 72Q56 66 62 72M88 72Q94 66 99 71M65 80Q69 87 75 80Q80 87 85 80"/>
          <path d="M48 81L45 85M55 81L52 85M97 80L94 84M104 80L101 84" stroke="var(--blog-orange)" strokeWidth="3"/>
        </g>
        <path className="doodle-spark" d="M115 17Q120 28 128 28Q119 31 118 42Q115 32 105 31Q114 28 115 17ZM139 7Q141 12 147 13Q141 15 140 21Q138 15 132 14Q138 12 139 7Z" fill="var(--blog-orange)"/>
      </svg>
    </div>
    <div className="doodle-orange">
      <svg viewBox="0 0 155 145" fill="none">
        <path className="doodle-spark doodle-spark--delay" d="M17 88Q22 105 36 110Q24 117 26 131Q20 115 6 112Q19 104 17 88Z" fill="var(--blog-orange)"/>
        <g transform="translate(48 30) rotate(14 31 35) scale(1.5)"><OrangePaths /></g>
        <path d="M116 54L130 38M124 67L144 61M126 80L138 85" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round"/>
      </svg>
    </div>
  </div>;
}
