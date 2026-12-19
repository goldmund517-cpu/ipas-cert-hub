export interface MascotMood {
  id: string;
  src: string;
  caption: string;
}

export const MASCOT_MOODS: MascotMood[] = [
  {
    id: 'classic',
    src: './images/avatars/classic.jpg',
    caption: '小怪獸學長：今天也要穩穩刷題，目標一次拿證！',
  },
  {
    id: 'peek',
    src: './images/avatars/peek.jpg',
    caption: '嗨！準備好開始今天的 iPAS 每日小測驗了嗎？',
  },
  {
    id: 'boba',
    src: './images/avatars/boba.webp',
    caption: '刷完一回就喝口珍奶休息一下，記憶更深刻～',
  },
  {
    id: 'snack',
    src: './images/avatars/snack.webp',
    caption: '吃口威化餅補充腦力，公式與法規題難不倒你！',
  },
  {
    id: 'dizzy',
    src: './images/avatars/dizzy.webp',
    caption: '被縮寫搞到眼冒金星？快去「專有名詞區」翻卡救星！',
  },
  {
    id: 'shock',
    src: './images/avatars/shock.webp',
    caption: '哎呀！被冷門考題電到了嗎？記得加入錯題本重練！',
  },
  {
    id: 'sleepy',
    src: './images/avatars/sleepy.webp',
    caption: '考前最後 1 天別熬夜狂刷題，早點睡明天手感才好！',
  },
];
