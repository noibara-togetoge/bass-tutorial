import type { BassFinish, PickguardStyle } from '../types/bass';

export const BASS_FINISHES: BassFinish[] = [
  {
    id: 'sunburst-3tone',
    name: '3-Tone Sunburst',
    subtitle: '王道Fenderサンバースト（ヴィンテージの風格）',
    unlockLevel: 1,
    bodyStyle: 'sunburst',
    primaryColor: '#E5A032',
    secondaryColor: '#9E2A1C',
    tertiaryColor: '#120C0A',
    fretboardWood: 'rosewood',
    hardwareColor: 'chrome',
  },
  {
    id: 'olympic-white',
    name: 'Olympic White',
    subtitle: '洗練されたクリームホワイト（スタジオ定番）',
    unlockLevel: 1,
    bodyStyle: 'solid',
    primaryColor: '#EFECE2',
    fretboardWood: 'rosewood',
    hardwareColor: 'chrome',
  },
  {
    id: 'sonic-blue',
    name: 'Sonic Blue',
    subtitle: '爽やかなヴィンテージ・パステルブルー',
    unlockLevel: 2,
    bodyStyle: 'solid',
    primaryColor: '#7FB7CC',
    fretboardWood: 'maple',
    hardwareColor: 'chrome',
  },
  {
    id: 'candy-apple-red',
    name: 'Candy Apple Red',
    subtitle: '深みのあるメタリック・レッド',
    unlockLevel: 3,
    bodyStyle: 'metallic',
    primaryColor: '#B5172A',
    fretboardWood: 'rosewood',
    hardwareColor: 'chrome',
  },
  {
    id: 'surf-green',
    name: 'Surf Green',
    subtitle: 'ポップ＆レトロなミントグリーン',
    unlockLevel: 4,
    bodyStyle: 'solid',
    primaryColor: '#78C7B2',
    fretboardWood: 'maple',
    hardwareColor: 'chrome',
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Black & Gold',
    subtitle: '漆黒ボディ×ゴールドパーツの特別モデル',
    unlockLevel: 5,
    bodyStyle: 'metallic',
    primaryColor: '#12151C',
    fretboardWood: 'rosewood',
    hardwareColor: 'gold',
  },
  {
    id: 'lake-placid-blue',
    name: 'Lake Placid Blue',
    subtitle: '鮮烈なメタリックブルー（上級者の風格）',
    unlockLevel: 6,
    bodyStyle: 'metallic',
    primaryColor: '#1E5FA8',
    fretboardWood: 'maple',
    hardwareColor: 'chrome',
  },
  {
    id: 'royal-amethyst',
    name: 'Royal Amethyst Custom',
    subtitle: 'スラップ＆ソロ制覇の証！深紫×ゴールド',
    unlockLevel: 7,
    bodyStyle: 'metallic',
    primaryColor: '#4C1D95',
    fretboardWood: 'rosewood',
    hardwareColor: 'gold',
  },
];

export const PICKGUARD_OPTIONS: {
  id: PickguardStyle;
  name: string;
  swatch: string;
}[] = [
  { id: 'tortoise', name: 'べっ甲柄 (Tortoiseshell)', swatch: '#6B2418' },
  { id: 'white-pearl', name: 'ホワイトパール', swatch: '#EAE8E1' },
  { id: 'matte-black', name: 'マットブラック', swatch: '#1E222B' },
  { id: 'mint-green', name: 'ミントグリーン', swatch: '#C9DBD0' },
];
