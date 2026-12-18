const files = import.meta.glob<string>('./previews/*.jpg', { eager: true, import: 'default' });
const licenses = {
  'BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
};

// Reference ID or external host, local thumbnail, subject, credit, license, Commons file.
const photos = [
  ['p365905', 'gate', '侏罗纪公园入口', 'Malpass93', 'PD', 'Jurassic_Park_Entrance_Arch_at_the_Universal_Islands_of_Adventure.JPG'],
  ['p129009', 'sky', '穿过云层的阳光', 'Fiona Storey', 'PD', 'Sun_beams_through_clouds.jpg'],
  ['p1396233', 'expo', 'MineCon 2015 展厅', 'ChrisTheDude at English Wikipedia', 'BY-SA 3.0', 'MineCon2015ExpoHall.jpg'],
  ['p685061', 'portrait', '阿尔卑斯旱獭', 'Mfdernoncourt', 'BY-SA 4.0', 'Alpine_Marmot_portrait.jpg'],
  ['p25052', 'diamond', '钻石', 'Mauro Cateb', 'BY-SA 4.0', '90-point_diamond.jpg'],
  ['p156091', 'milk', '奶粉', 'Louytingbreslerd', 'BY-SA 4.0', 'HK_food_奶粉_powered_milk_n_pink_spoon_桂格_Quaker_since_1877_Lnv2_02.jpg'],
  ['p20876', 'canal', '京杭大运河扬州段', 'Vmenkov', 'BY-SA 3.0', 'Yangzhou-Modern-Grand-Canal-barges-3363.JPG'],
  ['p72594', 'paper', '卫生纸', 'Lewis Ronald', 'BY-SA 3.0', 'Half_a_white_toilet_paper_roll.jpg'],
  ['www.12306.cn', 'train', '复兴号列车', 'Samson Ng . D201@EAL', 'BY-SA 4.0', 'CR400AF-A_Fuxing_EMU.jpg'],
  ['www.lego.com', 'blocks', '乐高积木', 'Alan Chia', 'BY-SA 2.0', 'Lego_Color_Bricks.jpg'],
  ['p413488', 'airport', '北京大兴国际机场航站楼', 'Tyg728', 'BY-SA 4.0', 'Beijing_Daxing_International_Airport_Terminal_interior_20191005.jpg'],
  ['p162439', 'palace', '故宫', 'KQuhen', 'BY-SA 4.0', 'Beijing_Forbidden_City_2011_01.jpg'],
  ['p95005', 'router', '无线路由器', 'Evan-Amos', 'PD', 'Linksys-Wireless-G-Router.jpg'],
  ['p329989', 'water', '蓝色玻璃杯中的碳酸水', 'W.carter', 'CC0', 'Blue_glass_with_carbonated_water.jpg'],
  ['p13539', 'noodles', '方便面', 'yoppy', 'BY 2.0', 'Cup_of_instant_noodles.jpg'],
  ['p1436', 'dam', '三峡大坝', 'Le Grand Portage，Rehman 与 Centpacrr 等修图', 'BY 2.0', 'ThreeGorgesDam-China2009.jpg'],
  ['p289625', 'cycling', '环法自行车赛', 'Marianne Casamance', 'BY-SA 4.0', 'Tour_de_France_2015,_étape_16_-_ravitaillement_peloton_6.JPG'],
  ['p3197743', 'drill', '电钻', 'Photo by Greg Hume', 'BY-SA 3.0', 'CordlessDrill.jpg'],
] as const;

export const previewPhotos = new Map<string, string>(
  photos.map(([id, file]) => [id, files['./previews/' + file + '.jpg']]),
);

export function PreviewPhotoCredits({ include, children }: { include?: ReadonlySet<string>; children?: React.ReactNode }) {
  return <details className="reading-photo-credits">
    <summary>词条配图来源</summary>
    <ul>
      {children}
      {photos.filter(([id]) => !include || include.has(id)).map(([id, , subject, credit, license, file]) =>
        <li key={id}>
          <a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file)}
            target="_blank" rel="noopener noreferrer">{subject}</a> · {credit} · {' '}
          {license === 'PD' ? '公有领域' :
            <a href={licenses[license]} target="_blank" rel="license noopener noreferrer">
              {license === 'CC0' ? license : 'CC ' + license}
            </a>}
        </li>)}
    </ul>
  </details>;
}
