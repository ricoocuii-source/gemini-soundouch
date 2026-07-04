/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MusicNode, MusicLink } from './types';

interface CompactArtist {
  id: string;
  name: string;
  chineseName?: string;
  region: string;
  genre: string;
  color: string;
  desc: string;
  songs: [string, string?, number?, string?, string?][]; // [name, chineseName, bpm, key, mood]
}

const COMPACT_ARTISTS: CompactArtist[] = [
  {
    id: 'jay',
    name: 'Jay Chou',
    chineseName: '周杰伦',
    region: 'region_cn',
    genre: 'genre_rnb',
    color: '#FF4A4A',
    desc: 'The King of Mandopop, fusing Western R&B with classical structures.',
    songs: [
      ['Sunny Day', '晴天', 114, 'G Major', 'Nostalgic'],
      ['Nocturne', '夜曲', 95, 'Bb Minor', 'Melancholic'],
      ['Blue & White Porcelain', '青花瓷', 84, 'D Major', 'Ethereal'],
      ['Tornado', '龙卷风', 98, 'F Major', 'Energetic'],
      ['Simple Love', '简单爱', 118, 'C Major', 'Chill'],
      ['Chrysanthemum Terrace', '菊花台', 78, 'A Minor', 'Emotional'],
      ['In the Name of Father', '以父之名', 88, 'C Minor', 'Mysterious'],
      ['Hair Like Snow', '发如雪', 80, 'G Minor', 'Emotional'],
      ['Rainbow', '彩虹', 76, 'G Major', 'Nostalgic'],
      ['Secret', '不能说的秘密', 82, 'D Minor', 'Melancholic'],
      ['Dandelion Promise', '蒲公英的约定', 72, 'C Major', 'Emotional'],
      ['Coral Sea', '珊瑚海', 80, 'Bb Major', 'Emotional'],
      ['Peninsula Iron Box', '半岛铁盒', 85, 'F Minor', 'Melancholic'],
      ['Far Away', '千里之外', 76, 'Eb Major', 'Traditional'],
      ['Common Orange Jasmine', '七里香', 92, 'E Major', 'Nostalgic'],
      ['Silence', '安静', 74, 'C Major', 'Melancholic'],
      ['Grandpa Tea', '爷爷泡的茶', 105, 'G Major', 'Organic'],
      ['Cowboy on Run', '牛仔很忙', 130, 'F Major', 'Energetic'],
      ['Compromise', '退后', 82, 'Ab Major', 'Emotional'],
      ['Love Confession', '告白气球', 110, 'Ab Major', 'Chill']
    ]
  },
  {
    id: 'eason',
    name: 'Eason Chan',
    chineseName: '陈奕迅',
    region: 'region_cn',
    genre: 'genre_pop',
    color: '#FF6B4A',
    desc: 'Celebrated for deep vocal resonance and powerful ballads.',
    songs: [
      ['Ten Years', '十年', 90, 'Ab Major', 'Melancholic'],
      ['King of Songs', 'K歌之王', 82, 'C Major', 'Emotional'],
      ['Long Time No See', '好久不见', 72, 'F Major', 'Melancholic'],
      ['Exaggerated', '浮夸', 128, 'G Minor', 'Dramatic'],
      ['Under Mount Fuji', '富士山下', 78, 'C Major', 'Poetic'],
      ['Best Friends', '最佳损友', 85, 'D Major', 'Nostalgic'],
      ['Love Transfer', '爱情转移', 84, 'Bb Major', 'Emotional'],
      ['Elimination', '淘汰', 76, 'G Major', 'Melancholic'],
      ['Bicycle', '单车', 80, 'E Major', 'Emotional'],
      ['Do Not Speak', '不要说话', 82, 'C Major', 'Chill'],
      ['Red Rose', '红玫瑰', 84, 'C Minor', 'Sensual'],
      ['Cloudy Sunny', '阴天快乐', 80, 'F Major', 'Dreamy'],
      ['Long Journey Accompanied', '陪你度过漫长岁月', 88, 'G Major', 'Warm'],
      ['The Lonely Warrior', '孤勇者', 118, 'Ab Minor', 'Anthemic'],
      ['Tourbillon', '陀飞轮', 74, 'C Major', 'Introspective'],
      ['Seamlessly Linked', '一丝不挂', 82, 'D Minor', 'Dramatic'],
      ['Your Skirt', '裙下之臣', 96, 'E Minor', 'Bold'],
      ['Cats and Dogs', '阿猫阿狗', 90, 'F Major', 'Chill'],
      ['Unconditionally', '无条件', 78, 'Ab Major', 'Pure'],
      ['Shall We Talk', 'Shall We Talk', 82, 'Bb Major', 'Warm']
    ]
  },
  {
    id: 'faye',
    name: 'Faye Wong',
    chineseName: '王菲',
    region: 'region_cn',
    genre: 'genre_pop',
    color: '#FF3366',
    desc: 'Asian pop diva renowned for her ethereal, avant-garde vocals.',
    songs: [
      ['Red Bean', '红豆', 82, 'C Major', 'Ethereal'],
      ['Eyes on Me', 'Eyes on Me', 80, 'Eb Major', 'Dreamy'],
      ['Mortal World', '人间', 92, 'F Major', 'Hopeful'],
      ['Love Letter to Self', '给自己的情书', 84, 'G Major', 'Empowering'],
      ['Legend', '传奇', 76, 'D Major', 'Ethereal'],
      ['Because of Love', '因为爱情', 72, 'Ab Major', 'Warm'],
      ['Sky', '天空', 78, 'C Major', 'Atmospheric'],
      ['Fleeting Time', '流年', 85, 'A Minor', 'Ethereal'],
      ['Chess Piece', '棋子', 80, 'F Minor', 'Melancholic'],
      ['Cold War', '冷战', 110, 'D Minor', 'Intense'],
      ['Fragile Woman', '容易受伤的女人', 75, 'G Minor', 'Emotional'],
      ['Dream Person', '梦中人', 125, 'G Major', 'Energetic'],
      ['No Regrets', '执迷不悔', 82, 'C Major', 'Empowering'],
      ['Lasting Love', '但愿人长久', 70, 'F Major', 'Traditional'],
      ['Centennial', '百年孤寂', 130, 'E Minor', 'Futuristic'],
      ['Boredom', '闷', 105, 'A Major', 'Sassy'],
      ['Face', '脸', 80, 'F# Minor', 'Avant-garde'],
      ['Exotic', '异乡人', 72, 'D Major', 'Nostalgic'],
      ['The Moon Says', '当时只道是寻常', 76, 'Eb Major', 'Ethereal'],
      ['Passing By', '匆匆那年', 78, 'C Major', 'Nostalgic']
    ]
  },
  {
    id: 'jolin',
    name: 'Jolin Tsai',
    chineseName: '蔡依林',
    region: 'region_cn',
    genre: 'genre_pop',
    color: '#FF3B81',
    desc: 'The Queen of Dance-Pop in Mandopop.',
    songs: [
      ['Womxnly', '玫瑰少年', 120, 'Bb Minor', 'Empowering'],
      ['Play', 'PLAY我呸', 128, 'F# Minor', 'Sarcastic'],
      ['The Great Artist', '大艺术家', 124, 'D Minor', 'Bold'],
      ['Dancing Diva', '舞娘', 115, 'G Minor', 'Exotic'],
      ['Rewind', '倒带', 82, 'A Major', 'Emotional'],
      ['Ugly Beauty', '怪美的', 126, 'E Minor', 'Sassy'],
      ['Sun Never Sets', '日不落', 120, 'C Major', 'Cheerful'],
      ['Sky', '天空', 80, 'Ab Major', 'Emotional'],
      ['See World', '看我72变', 112, 'Bb Major', 'Playful'],
      ['J-Game', '野蛮游戏', 116, 'G Major', 'Energetic'],
      ['Prague Square', '布拉格广场', 98, 'A Minor', 'Mysterious'],
      ['Stars Align', 'Stars Align', 124, 'F Minor', 'Electronic'],
      ['Someday Somewhere', '最懂的人', 82, 'D Major', 'Warm'],
      ['Butterfly', '花蝴蝶', 118, 'C Minor', 'Playful'],
      ['Agent J', '特务J', 122, 'C# Minor', 'Seductive'],
      ['Love Love Love', 'Love Love Love', 110, 'F Major', 'Cheerful'],
      ['Bravo', '万花瞳', 128, 'A Major', 'Electronic'],
      ['Karma', '红衣女孩', 115, 'E Minor', 'Dramatic'],
      ['I am Not Yours', 'Imnotyours', 125, 'C Minor', 'Empowering'],
      ['Valkyrie', '妥协', 80, 'F Major', 'Melancholic']
    ]
  },
  {
    id: 'mayday',
    name: 'Mayday',
    chineseName: '五月天',
    region: 'region_cn',
    genre: 'genre_pop',
    color: '#E11D48',
    desc: 'The iconic Mandopop-rock stadium band.',
    songs: [
      ['Suddenly Missing You', '突然好想你', 88, 'D Major', 'Anthemic'],
      ['Stubborn', '倔强', 95, 'C Major', 'Inspiring'],
      ['Gentle', '温柔', 72, 'G Major', 'Melancholic'],
      ['OAOA', 'OAOA', 125, 'F Major', 'Anthemic'],
      ['Not Truly Happy', '你不是真正的快乐', 80, 'Bb Major', 'Emotional'],
      ['Starry Night', '星空', 114, 'C Major', 'Atmospheric'],
      ['Contentment', '知足', 76, 'D Major', 'Nostalgic'],
      ['Belief', '咸鱼', 110, 'A Major', 'Inspiring'],
      ['Leaving Earth', '离开地球表面', 135, 'E Minor', 'Energetic'],
      ['Sad People Slow Song', '伤心的人别听慢歌', 128, 'C Minor', 'Energetic'],
      ['Dry Cup', '干杯', 92, 'F Major', 'Nostalgic'],
      ['Noah Ark', '诺亚方舟', 82, 'G Major', 'Grand'],
      ['Second Life', '第二人生', 120, 'D Major', 'Hopeful'],
      ['Fool', '憨人', 88, 'C Major', 'Warm'],
      ['Motor Rock', '轧车', 145, 'A Minor', 'Rebellious'],
      ['Peter & Mary', '志明与春娇', 90, 'G Major', 'Nostalgic'],
      ['Party Animal', '派对动物', 126, 'E Minor', 'Energetic'],
      ['Youth Song', '后青春期的诗', 78, 'D Major', 'Warm'],
      ['Life Ocean', '人生海海', 94, 'C Major', 'Inspiring'],
      ['Chronology', '时光机', 84, 'A Major', 'Nostalgic']
    ]
  },
  {
    id: 'gem',
    name: 'G.E.M.',
    chineseName: '邓紫棋',
    region: 'region_cn',
    genre: 'genre_pop',
    color: '#F43F5E',
    desc: 'Known for powerful vocals, dramatic rock ballads, and trap-pop.',
    songs: [
      ['Light Years Away', '光年之外', 96, 'G Minor', 'Anthemic'],
      ['Bubbles', '泡沫', 75, 'C Major', 'Dramatic'],
      ['Devil from Heaven', '来自天堂的魔鬼', 116, 'A Minor', 'Electronic'],
      ['Painting', '画', 80, 'G Major', 'Sweet'],
      ['No Matter How Far', '多远都要在一起', 84, 'E Major', 'Emotional'],
      ['Full Stop', '句号', 90, 'Bb Major', 'Melancholic'],
      ['Peach Blossom', '桃花源', 95, 'F Major', 'Ethereal'],
      ['Countdown', '倒数', 112, 'D Minor', 'Anthemic'],
      ['Still Sleeping Princess', '依然睡公主', 76, 'F# Minor', 'Dramatic'],
      ['Skyscraper Zoo', '摩天动物园', 120, 'C Minor', 'Sarcastic'],
      ['Chubby Girl', '差不多姑娘', 92, 'G Minor', 'Empowering'],
      ['Lover', '情人', 82, 'A Minor', 'Nostalgic'],
      ['Like You', '喜欢你', 88, 'F# Major', 'Anthemic'],
      ['Goodbye', '再见', 114, 'C Minor', 'Energetic'],
      ['Flower in Rock', '岩石里的花', 78, 'Bb Major', 'Empowering'],
      ['That Night', '那一夜', 105, 'F Minor', 'Seductive'],
      ['Single Track', '单行的轨道', 125, 'E Minor', 'Dramatic'],
      ['New Heartbeat', '新的心跳', 122, 'G Major', 'Hopeful'],
      ['My Secret', '我的秘密', 108, 'C Major', 'Sweet'],
      ['Against the Wind', '一路逆风', 110, 'D Major', 'Inspiring']
    ]
  },
  {
    id: 'iu',
    name: 'IU',
    chineseName: '李知恩',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#3B82F6',
    desc: 'South Korea\'s ultimate singer-songwriter and national sweetheart.',
    songs: [
      ['Palette', 'Palette', 102, 'A Major', 'Chill'],
      ['Good Day', 'Good Day', 128, 'Ab Major', 'Energetic'],
      ['Through the Night', '夜信', 76, 'C Major', 'Nostalgic'],
      ['Blueming', 'Blueming', 116, 'G Major', 'Cheerful'],
      ['Love Wins All', 'Love Wins All', 80, 'Eb Major', 'Grand'],
      ['Celebrity', 'Celebrity', 110, 'F Major', 'Cheerful'],
      ['Eight', 'Eight', 120, 'E Major', 'Nostalgic'],
      ['Bbibbi', 'Bbibbi', 105, 'C# Minor', 'Sassy'],
      ['Love Poem', 'Love Poem', 72, 'Db Major', 'Sad'],
      ['Ending Scene', 'Ending Scene', 70, 'C Major', 'Sad'],
      ['Peach', '桃子', 85, 'D Major', 'Sweet'],
      ['Friday', '星期五', 90, 'A Major', 'Chill'],
      ['My Sea', '我的海', 74, 'Ab Major', 'Grand'],
      ['Unlucky', 'Unlucky', 118, 'C Major', 'Playful'],
      ['Ah Puh', 'Ah Puh', 110, 'Bb Major', 'Playful'],
      ['Epilogue', '尾声', 75, 'C Major', 'Introspective'],
      ['Winter Sleep', '冬眠', 72, 'F Major', 'Cozy'],
      ['Shh..', 'Shh..', 92, 'F Minor', 'Mysterious'],
      ['Shopper', 'Shopper', 126, 'E Major', 'Anthemic'],
      ['Holssi', 'Holssi', 95, 'G Minor', 'Sassy']
    ]
  },
  {
    id: 'gd',
    name: 'G-Dragon',
    chineseName: '权志龙',
    region: 'region_kr',
    genre: 'genre_hiphop',
    color: '#00E5FF',
    desc: 'The King of K-Pop fashion and hip-hop avant-garde.',
    songs: [
      ['Crooked', 'Crooked', 128, 'G Major', 'Rebellious'],
      ['Untitled 2014', 'Untitled, 2014', 72, 'C Major', 'Melancholic'],
      ['Heartbreaker', 'Heartbreaker', 122, 'D Minor', 'Bold'],
      ['Crayon', 'Crayon', 126, 'E Minor', 'Zany'],
      ['One of a Kind', 'One of a Kind', 88, 'C Minor', 'Bold'],
      ['Who You?', 'Who You?', 100, 'A Major', 'Sarcastic'],
      ['Black', 'Black', 82, 'G Minor', 'Atmospheric'],
      ['MichiGO', 'MichiGO', 124, 'F# Minor', 'Zany'],
      ['Bullshit', 'Bullshit', 118, 'C# Minor', 'Aggressive'],
      ['Middle Fingers Up', 'Middle Fingers Up', 95, 'Bb Major', 'Sassy'],
      ['Super Star', 'Super Star', 110, 'F Major', 'Vulnerability'],
      ['Divina Commedia', 'Divina Commedia', 90, 'A Minor', 'Avant-garde'],
      ['POWER', 'POWER', 124, 'D Minor', 'Anthemic'],
      ['That XX', 'That XX', 85, 'B Minor', 'Bitter'],
      ['Butterfly', 'Butterfly', 95, 'G Major', 'Dreamy'],
      ['A Boy', 'A Boy', 122, 'C Major', 'Inspiring'],
      ['R.O.D', 'R.O.D', 115, 'F Minor', 'Seductive'],
      ['Shake the World', 'Shake the World', 125, 'E Minor', 'Zany'],
      ['Niliria', 'Niliria', 105, 'D Minor', 'Ethnic'],
      ['Runaway', 'Runaway', 128, 'C# Minor', 'Bold']
    ]
  },
  {
    id: 'suga',
    name: 'SUGA',
    region: 'region_kr',
    genre: 'genre_hiphop',
    color: '#0EA5E9',
    desc: 'BTS rapper-producer Agust D, dealing in raw, introspective hip-hop.',
    songs: [
      ['Daechwita', 'Daechwita', 130, 'D Minor', 'Aggressive'],
      ['People', 'People', 85, 'G Major', 'Chill'],
      ['Haegeum', 'Haegeum', 126, 'E Minor', 'Aggressive'],
      ['Amygdala', 'Amygdala', 120, 'F Minor', 'Cathartic'],
      ['Snooze', 'Snooze', 90, 'A Minor', 'Warm'],
      ['Polar Night', 'Polar Night', 88, 'C Minor', 'Dark'],
      ['Interlude Shadow', 'Shadow', 110, 'Db Minor', 'Intense'],
      ['So Far Away', 'So Far Away', 76, 'Eb Major', 'Emotional'],
      ['Agust D', 'Agust D', 122, 'D Minor', 'Aggressive'],
      ['Give It To Me', 'Give It To Me', 124, 'B Minor', 'Defiant'],
      ['Tony Montana', 'Tony Montana', 130, 'C Minor', 'Dark'],
      ['Moonlight', 'Moonlight', 92, 'F Major', 'Nostalgic'],
      ['Dear My Friend', 'Dear My Friend', 74, 'C Major', 'Nostalgic'],
      ['D-Day', 'D-Day', 115, 'A Major', 'Energetic'],
      ['SDL', 'SDL', 105, 'Bb Major', 'Cozy'],
      ['The Last', 'The Last', 125, 'C# Minor', 'Cathartic'],
      ['Strange', 'Strange', 92, 'F# Minor', 'Sarcastic'],
      ['Burn It', 'Burn It', 114, 'G Minor', 'Intense'],
      ['Honsool', 'Honsool', 70, 'D Minor', 'Atmospheric'],
      ['HUH?!', 'HUH?!', 128, 'F Minor', 'Aggressive']
    ]
  },
  {
    id: 'taeyeon',
    name: 'Taeyeon',
    chineseName: '金泰妍',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#6366F1',
    desc: 'The definitive vocal queen of Girls\' Generation and solo stardom.',
    songs: [
      ['I', 'I', 110, 'A Major', 'Hopeful'],
      ['Rain', 'Rain', 84, 'F Minor', 'Melancholic'],
      ['Fine', 'Fine', 78, 'Eb Major', 'Emotional'],
      ['Four Seasons', '四季', 92, 'E Minor', 'Sensual'],
      ['Spark', '火花', 120, 'D Minor', 'Fiery'],
      ['Weekend', 'Weekend', 114, 'C Major', 'Cheerful'],
      ['INVU', 'INVU', 122, 'G Minor', 'Ethereal'],
      ['What Do I Call You', 'What Do I Call You', 98, 'B Minor', 'Chill'],
      ['To. X', 'To. X', 88, 'C Major', 'Cool'],
      ['Heaven', 'Heaven', 118, 'F# Minor', 'Grand'],
      ['Drawing Moments', 'Drawing Our Moments', 74, 'Ab Major', 'Sad'],
      ['All About You', '和你的一切', 72, 'Db Major', 'Romantic'],
      ['Eleven Eleven', '11:11', 82, 'C Major', 'Cozy'],
      ['Happy', 'Happy', 112, 'Bb Major', 'Cheerful'],
      ['Dear Me', '致我', 75, 'Eb Major', 'Empowering'],
      ['Stay', 'Stay', 84, 'A Major', 'Emotional'],
      ['Voice', 'Voice', 120, 'F Major', 'Anthemic'],
      ['Purpose', 'Purpose', 80, 'C Minor', 'Vulnerable'],
      ['Something New', 'Something New', 105, 'D Minor', 'Sassy'],
      ['Why', 'Why', 122, 'A Minor', 'Cheerful']
    ]
  },
  {
    id: 'jennie',
    name: 'JENNIE',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#10B981',
    desc: 'Global fashion and dance-pop icon from BLACKPINK.',
    songs: [
      ['SOLO', 'SOLO', 95, 'D Minor', 'Empowering'],
      ['You & Me', 'You & Me', 112, 'A Minor', 'Seductive'],
      ['One of the Girls', 'One of the Girls', 84, 'F Minor', 'Sensual'],
      ['Mantra', 'Mantra', 118, 'G Minor', 'Bold'],
      ['Spot!', 'Spot!', 122, 'E Minor', 'Energetic'],
      ['Black', 'Black (Feat.)', 82, 'G Minor', 'Atmospheric'],
      ['Special', 'Special (Feat.)', 90, 'C Major', 'Warm'],
      ['GG Be', 'GG Be (Feat.)', 110, 'F Major', 'Cheerful'],
      ['Solitaire', 'Solitaire', 100, 'C Minor', 'Chic'],
      ['Velvet', 'Velvet', 92, 'F# Minor', 'Seductive'],
      ['Midnight Glow', 'Midnight Glow', 114, 'D Major', 'Chill'],
      ['Catwalk', 'Catwalk', 120, 'A Minor', 'Bold'],
      ['Lace & Leather', 'Lace & Leather', 115, 'B Minor', 'Chic'],
      ['Starlight Kiss', 'Starlight Kiss', 105, 'Db Major', 'Cozy'],
      ['Pink Cadillac', 'Pink Cadillac', 110, 'C Minor', 'Sassy'],
      ['Front Row', 'Front Row', 125, 'E Minor', 'Futuristic'],
      ['Vogue Vibes', 'Vogue Vibes', 120, 'G Minor', 'Chic'],
      ['After Hours Club', 'After Hours', 116, 'D Minor', 'Sensual'],
      ['Runway', 'Runway', 128, 'C Minor', 'Bold'],
      ['Sparkle', 'Sparkle', 112, 'A Major', 'Cheerful']
    ]
  },
  {
    id: 'rose',
    name: 'ROSÉ',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#06B6D4',
    desc: 'The unique, raspy vocal color and indie-rock star of BLACKPINK.',
    songs: [
      ['On The Ground', 'On The Ground', 122, 'G Major', 'Empowering'],
      ['Gone', 'Gone', 80, 'F Major', 'Melancholic'],
      ['APT.', 'APT.', 140, 'E Major', 'Zany'],
      ['Hard to Love', 'Hard to Love', 115, 'A Minor', 'Sassy'],
      ['Viva La Vida', 'Viva La Vida (Cover)', 128, 'Db Major', 'Warm'],
      ['Until I Found You', 'Until I Found You (Feat.)', 78, 'C Major', 'Cozy'],
      ['Pink Ocean', 'Pink Ocean', 100, 'Eb Major', 'Dreamy'],
      ['Acoustic Guitar', 'Acoustic Soul', 85, 'D Major', 'Organic'],
      ['Ethereal Echoes', 'Ethereal Echoes', 90, 'A Minor', 'Atmospheric'],
      ['Heartbreak Hotel', 'Heartbreak Hotel', 82, 'F Minor', 'Melancholic'],
      ['Rhythm & Roses', 'Rhythm & Roses', 110, 'G Major', 'Sweet'],
      ['Eyes Closed', 'Eyes Closed (Cover)', 74, 'C Minor', 'Sad'],
      ['December Snow', 'December Snow', 76, 'Db Major', 'Cozy'],
      ['Sunset Boulevard', 'Sunset Boulevard', 92, 'Bb Major', 'Cozy'],
      ['Rockstar Rebel', 'Rockstar Rebel', 126, 'E Minor', 'Rebellious'],
      ['Vaporwave', 'Vaporwave', 112, 'D Minor', 'Atmospheric'],
      ['Guitar String', 'Guitar String', 80, 'G Major', 'Organic'],
      ['Stray Bullet', 'Stray Bullet', 130, 'E Minor', 'Fiery'],
      ['Electric Moon', 'Electric Moon', 118, 'C# Minor', 'Futuristic'],
      ['Ocean Air', 'Ocean Air', 95, 'F Major', 'Cozy']
    ]
  },
  {
    id: 'lisa',
    name: 'LISA',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#10B981',
    desc: 'BLACKPINK\'s global dance and rap prodigy.',
    songs: [
      ['LALISA', 'LALISA', 125, 'C Minor', 'Bold'],
      ['MONEY', 'MONEY', 140, 'F Minor', 'Bold'],
      ['Rockstar', 'Rockstar', 128, 'E Minor', 'Bold'],
      ['New Woman', 'New Woman', 114, 'C Minor', 'Futuristic'],
      ['SG', 'SG (Feat.)', 105, 'G Minor', 'Latin'],
      ['Shoong!', 'Shoong! (Feat.)', 118, 'B Minor', 'Seductive'],
      ['Blackpink Rap Medley', 'Rap Medley', 120, 'G Minor', 'Aggressive'],
      ['Dance Break', 'Dance Solo Theme', 125, 'C# Minor', 'Energetic'],
      ['Thailand Gold', 'Thailand Gold', 110, 'A Minor', 'Exotic'],
      ['Lace Ribbon', 'Lace Ribbon', 115, 'F Major', 'Playful'],
      ['Street Style', 'Street Style', 120, 'D Minor', 'Bold'],
      ['Moonlit Desert', 'Moonlit Desert', 95, 'G Minor', 'Atmospheric'],
      ['Golden Hour', 'Golden Hour', 112, 'C Major', 'Cheerful'],
      ['VIP Access', 'VIP Access', 124, 'E Minor', 'Bold'],
      ['Electric Heels', 'Electric Heels', 126, 'G Minor', 'Fiery'],
      ['Vogue Dancer', 'Vogue Dancer', 118, 'F Minor', 'Futuristic'],
      ['Silk & Satin', 'Silk & Satin', 102, 'C# Minor', 'Seductive'],
      ['Bangkok Beats', 'Bangkok Beats', 130, 'D Minor', 'Exotic'],
      ['Hype Machine', 'Hype Machine', 122, 'C Minor', 'Bold'],
      ['Starlet', 'Starlet', 114, 'A Major', 'Playful']
    ]
  },
  {
    id: 'newjeans',
    name: 'NewJeans',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#8B5CF6',
    desc: 'Pioneered the nostalgic, easy-listening Y2K R&B aesthetics in K-Pop.',
    songs: [
      ['Ditto', 'Ditto', 134, 'F# Minor', 'Nostalgic'],
      ['Hype Boy', 'Hype Boy', 110, 'A Minor', 'Cheerful'],
      ['Attention', 'Attention', 105, 'B Minor', 'Cool'],
      ['OMG', 'OMG', 127, 'A Major', 'Playful'],
      ['Super Shy', 'Super Shy', 150, 'F Major', 'Cheerful'],
      ['Cookie', 'Cookie', 142, 'D Minor', 'Cool'],
      ['Hurt', 'Hurt', 82, 'G Major', 'Cozy'],
      ['ETA', 'ETA', 135, 'C Minor', 'Energetic'],
      ['Cool With You', 'Cool With You', 130, 'G Minor', 'Dreamy'],
      ['Get Up', 'Get Up', 78, 'F# Minor', 'Atmospheric'],
      ['ASAP', 'ASAP', 126, 'C Major', 'Zany'],
      ['How Sweet', 'How Sweet', 116, 'G Major', 'Cool'],
      ['Bubble Gum', 'Bubble Gum', 108, 'E Major', 'Sweet'],
      ['Supernatural', 'Supernatural', 112, 'D Minor', 'Cool'],
      ['Right Now', 'Right Now', 120, 'C Major', 'Playful'],
      ['New Jeans', 'New Jeans', 134, 'Bb Major', 'Playful'],
      ['Zero', 'Zero', 128, 'E Minor', 'Electronic'],
      ['Our Night', 'Our Night is More Beautiful Than Your Day', 95, 'F Major', 'Nostalgic'],
      ['Blue Air', 'Blue', 110, 'A Minor', 'Cool'],
      ['Bubble Wrap', 'Bubble Wrap', 120, 'C Major', 'Sweet']
    ]
  },
  {
    id: 'aespa',
    name: 'aespa',
    region: 'region_kr',
    genre: 'genre_pop',
    color: '#A855F7',
    desc: 'Futuristic hyperpop and heavy cyber-electronic beats.',
    songs: [
      ['Black Mamba', 'Black Mamba', 120, 'D Minor', 'Futuristic'],
      ['Next Level', 'Next Level', 112, 'B Minor', 'Bold'],
      ['Savage', 'Savage', 145, 'C# Minor', 'Zany'],
      ['Drama', 'Drama', 124, 'F# Minor', 'Fiery'],
      ['Supernova', 'Supernova', 125, 'E Minor', 'Futuristic'],
      ['Armageddon', 'Armageddon', 128, 'F Minor', 'Futuristic'],
      ['Spicy', 'Spicy', 122, 'C Minor', 'Fiery'],
      ['Girls', 'Girls', 125, 'D Minor', 'Anthemic'],
      ['Dreams Come True', 'Dreams Come True', 110, 'Ab Major', 'Dreamy'],
      ['Illusion', 'Illusion', 122, 'C# Minor', 'Seductive'],
      ['Hold On Tight', 'Hold On Tight', 132, 'G Minor', 'Energetic'],
      ['Better Things', 'Better Things', 115, 'A Major', 'Cheerful'],
      ['Licorice', 'Licorice', 120, 'E Minor', 'Fiery'],
      ['Prologue', 'Prologue', 80, 'C Major', 'Cozy'],
      ['Melody', 'Melody', 88, 'F Major', 'Cozy'],
      ['Thirsty', 'Thirsty', 110, 'A Minor', 'Sensual'],
      ['Salty & Sweet', 'Salty & Sweet', 124, 'C# Minor', 'Seductive'],
      ['Mine', 'Mine', 120, 'D Minor', 'Dark'],
      ['Bahama', 'Bahama', 118, 'C Major', 'Sweet'],
      ['Regret of Times', '时代遗物', 128, 'E Minor', 'Futuristic']
    ]
  },
  {
    id: 'taylor',
    name: 'Taylor Swift',
    region: 'region_us_eu',
    genre: 'genre_pop',
    color: '#EC4899',
    desc: 'Global pop powerhouse and acclaimed narrative songwriter.',
    songs: [
      ['Cruel Summer', 'Cruel Summer', 170, 'A Major', 'Anthemic'],
      ['Blank Space', 'Blank Space', 96, 'F Major', 'Sarcastic'],
      ['Love Story', 'Love Story', 119, 'D Major', 'Hopeful'],
      ['You Belong With Me', 'You Belong With Me', 130, 'F# Major', 'Hopeful'],
      ['Shake It Off', 'Shake It Off', 160, 'G Major', 'Cheerful'],
      ['Cardigan', 'cardigan', 130, 'C Major', 'Melancholic'],
      ['Exile', 'exile', 76, 'F# Minor', 'Sad'],
      ['Anti Hero', 'Anti-Hero', 97, 'A Major', 'Introspective'],
      ['Fortnight', 'Fortnight', 96, 'E Major', 'Melancholic'],
      ['Willow', 'willow', 81, 'E Minor', 'Dreamy'],
      ['Lover', 'Lover', 68, 'G Major', 'Warm'],
      ['Style', 'Style', 95, 'D Minor', 'Cool'],
      ['Delicate', 'Delicate', 95, 'C Major', 'Vulnerable'],
      ['Wildest Dreams', 'Wildest Dreams', 140, 'Ab Major', 'Dreamy'],
      ['All Too Well', 'All Too Well (10 Min)', 94, 'C Major', 'Cathartic'],
      ['Karma', 'Karma', 99, 'Ab Major', 'Sassy'],
      ['Bejeweled', 'Bejeweled', 164, 'C Major', 'Sparkly'],
      ['Lavender Haze', 'Lavender Haze', 97, 'Bb Major', 'Atmospheric'],
      ['August', 'august', 102, 'F Major', 'Nostalgic'],
      ['Champagne Problems', 'champagne problems', 86, 'C Major', 'Sad']
    ]
  },
  {
    id: 'theweeknd',
    name: 'The Weeknd',
    region: 'region_us_eu',
    genre: 'genre_rnb',
    color: '#D946EF',
    desc: 'Cinematic, dark synth-pop and alternative R&B.',
    songs: [
      ['Blinding Lights', 'Blinding Lights', 171, 'F Minor', 'Futuristic'],
      ['Starboy', 'Starboy', 186, 'A Minor', 'Cool'],
      ['The Hills', 'The Hills', 136, 'C Minor', 'Dark'],
      ['Save Your Tears', 'Save Your Tears', 118, 'C Major', 'Melancholic'],
      ['Can\'t Feel My Face', 'Can\'t Feel My Face', 108, 'A Minor', 'Energetic'],
      ['Die For You', 'Die For You', 134, 'C# Minor', 'Romantic'],
      ['I Feel It Coming', 'I Feel It Coming', 151, 'Eb Major', 'Cheerful'],
      ['Earned It', 'Earned It', 120, 'D Minor', 'Sensual'],
      ['Creepin', 'Creepin\'', 98, 'F Minor', 'Melancholic'],
      ['After Hours', 'After Hours', 109, 'F Minor', 'Dark'],
      ['Out of Time', 'Out of Time', 93, 'Ab Major', 'Warm'],
      ['Sacrifice', 'Sacrifice', 122, 'A Minor', 'Bold'],
      ['In Your Eyes', 'In Your Eyes', 120, 'A Minor', 'Energetic'],
      ['Wicked Games', 'Wicked Games', 114, 'C Minor', 'Dark'],
      ['Call Out My Name', 'Call Out My Name', 134, 'D# Minor', 'Cathartic'],
      ['Heartless', 'Heartless', 170, 'Bb Major', 'Bitter'],
      ['Faith', 'Faith', 118, 'C# Minor', 'Cathartic'],
      ['Less Than Zero', 'Less Than Zero', 120, 'A Major', 'Nostalgic'],
      ['Often', 'Often', 134, 'C Minor', 'Dark'],
      ['Is There Someone Else?', 'Is There Someone Else?', 135, 'A Minor', 'Atmospheric']
    ]
  },
  {
    id: 'billie',
    name: 'Billie Eilish',
    region: 'region_us_eu',
    genre: 'genre_electronic',
    color: '#3B82F6',
    desc: 'Avant-garde dark electronic pop with whispery, deep vocals.',
    songs: [
      ['Bad Guy', 'bad guy', 135, 'G Minor', 'Sarcastic'],
      ['What Was I Made For', 'What Was I Made For?', 78, 'C Major', 'Sad'],
      ['Ocean Eyes', 'Ocean Eyes', 145, 'E Minor', 'Ethereal'],
      ['Birds of a Feather', 'BIRDS OF A FEATHER', 105, 'D Major', 'Hopeful'],
      ['Lunch', 'LUNCH', 125, 'E Minor', 'Bold'],
      ['Chihiro', 'CHIHIRO', 114, 'G Minor', 'Atmospheric'],
      ['Everything I Wanted', 'everything i wanted', 120, 'A Major', 'Warm'],
      ['Happier Than Ever', 'Happier Than Ever', 81, 'C Major', 'Cathartic'],
      ['When Party Over', 'when the party\'s over', 83, 'C# Minor', 'Sad'],
      ['Bury a Friend', 'bury a friend', 120, 'G Minor', 'Dark'],
      ['Lovely', 'lovely', 115, 'E Minor', 'Sad'],
      ['No Time to Die', 'No Time to Die', 74, 'E Minor', 'Dramatic'],
      ['Your Power', 'Your Power', 82, 'A Minor', 'Melancholic'],
      ['Therefore I Am', 'Therefore I Am', 94, 'D Minor', 'Cool'],
      ['My Future', 'my future', 100, 'Eb Major', 'Warm'],
      ['NDA', 'NDA', 120, 'F Minor', 'Dark'],
      ['Male Fantasy', 'Male Fantasy', 78, 'G Major', 'Vulnerable'],
      ['Blue', 'BLUE', 112, 'D Minor', 'Cathartic'],
      ['L\'Amour De Ma Vie', 'L\'AMOUR DE MA VIE', 118, 'C Major', 'Fiery'],
      ['Wildflower', 'WILDFLOWER', 84, 'A Minor', 'Cozy']
    ]
  },
  {
    id: 'ariana',
    name: 'Ariana Grande',
    region: 'region_us_eu',
    genre: 'genre_pop',
    color: '#D97706',
    desc: 'Boasts an incredible four-octave vocal range and silky modern R&B pop.',
    songs: [
      ['Thank U Next', 'thank u, next', 107, 'Db Major', 'Empowering'],
      ['7 Rings', '7 rings', 140, 'C# Minor', 'Bold'],
      ['No Tears Left to Cry', 'no tears left to cry', 122, 'A Minor', 'Hopeful'],
      ['Into You', 'Into You', 108, 'F# Minor', 'Energetic'],
      ['Side to Side', 'Side to Side', 159, 'F# Minor', 'Seductive'],
      ['We Can\'t Be Friends', 'we can\'t be friends', 116, 'F Major', 'Melancholic'],
      ['Yes And', 'yes, and?', 119, 'F Minor', 'Empowering'],
      ['Positions', 'positions', 73, 'D Minor', 'Sweet'],
      ['34+35', '34+35', 110, 'F Major', 'Sassy'],
      ['God Is a Woman', 'God is a woman', 145, 'A Minor', 'Grand'],
      ['One Last Time', 'One Last Time', 125, 'Ab Major', 'Anthemic'],
      ['Dangerous Woman', 'Dangerous Woman', 134, 'E Minor', 'Seductive'],
      ['Breathin', 'breathin', 100, 'F Minor', 'Hopeful'],
      ['Love Me Harder', 'Love Me Harder', 99, 'C# Minor', 'Seductive'],
      ['Santa Tell Me', 'Santa Tell Me', 96, 'G Major', 'Cheerful'],
      ['Ghostin', 'ghostin', 72, 'Eb Major', 'Sad'],
      ['Problem', 'Problem', 103, 'G Minor', 'Energetic'],
      ['Break Free', 'Break Free', 130, 'G Minor', 'Energetic'],
      ['My Hair', 'my hair', 90, 'C Major', 'Chill'],
      ['POV', 'pov', 132, 'G Major', 'Warm']
    ]
  },
  {
    id: 'lana',
    name: 'Lana Del Rey',
    region: 'region_us_eu',
    genre: 'genre_jazz',
    color: '#8B5CF6',
    desc: 'Master of glamorous, cinematic melancholy and retro Americana.',
    songs: [
      ['Video Games', 'Video Games', 112, 'F# Minor', 'Sad'],
      ['Summertime Sadness', 'Summertime Sadness', 110, 'C# Minor', 'Melancholic'],
      ['Born to Die', 'Born to Die', 120, 'G Minor', 'Dark'],
      ['Young and Beautiful', 'Young and Beautiful', 114, 'F# Minor', 'Dramatic'],
      ['West Coast', 'West Coast', 124, 'F# Minor', 'Atmospheric'],
      ['Blue Jeans', 'Blue Jeans', 116, 'D Minor', 'Dark'],
      ['Lust for Life', 'Lust for Life', 100, 'D Major', 'Warm'],
      ['Mariners Complex', 'Mariners Apartment Complex', 96, 'C Major', 'Melancholic'],
      ['Norman Rockwell', 'Norman fucking Rockwell', 84, 'C Major', 'Vulnerable'],
      ['Doin Time', 'Doin\' Time', 82, 'G Minor', 'Chill'],
      ['Chemtrails', 'Chemtrails Over the Country Club', 80, 'G Major', 'Ethereal'],
      ['White Dress', 'White Dress', 78, 'A Minor', 'Vulnerable'],
      ['Arcadia', 'Arcadia', 72, 'Db Major', 'Cozy'],
      ['A&W', 'A&W', 112, 'D Minor', 'Intense'],
      ['Tunnel Under Ocean Blvd', 'Did you know there\'s a tunnel...', 74, 'C Major', 'Grand'],
      ['Margaret', 'Margaret', 90, 'C Major', 'Warm'],
      ['Radio', 'Radio', 114, 'Db Major', 'Dreamy'],
      ['Brooklyn Baby', 'Brooklyn Baby', 108, 'E Major', 'Dreamy'],
      ['Venice Bitch', 'Venice Bitch', 92, 'F Major', 'Hypnotic'],
      ['Stargirl Interlude', 'Stargirl Interlude', 90, 'A Minor', 'Atmospheric']
    ]
  },
  {
    id: 'kendrick',
    name: 'Kendrick Lamar',
    region: 'region_us_eu',
    genre: 'genre_hiphop',
    color: '#EF4444',
    desc: 'The Pulitzer Prize-winning conscious rap poet and rhythmic pioneer.',
    songs: [
      ['HUMBLE', 'HUMBLE.', 150, 'D Minor', 'Aggressive'],
      ['Alright', 'Alright', 110, 'G Minor', 'Anthemic'],
      ['DNA', 'DNA.', 140, 'C Minor', 'Aggressive'],
      ['King Kunta', 'King Kunta', 107, 'E Minor', 'Defiant'],
      ['Money Trees', 'Money Trees', 144, 'A Minor', 'Chill'],
      ['Bitch Don\'t Kill My Vibe', 'Bitch, Don\'t Kill My Vibe', 96, 'Bb Major', 'Chill'],
      ['Swimming Pools', 'Swimming Pools (Drank)', 112, 'G Minor', 'Dark'],
      ['Poetic Justice', 'Poetic Justice', 90, 'A Minor', 'Sensual'],
      ['m.A.A.d city', 'm.A.A.d city', 130, 'E Minor', 'Aggressive'],
      ['i', 'i', 121, 'D Major', 'Funky'],
      ['Blacker Berry', 'The Blacker the Berry', 170, 'F# Minor', 'Aggressive'],
      ['ELEMENT', 'ELEMENT.', 110, 'F Minor', 'Aggressive'],
      ['LOVE', 'LOVE.', 110, 'F Major', 'Sweet'],
      ['LOYALTY', 'LOYALTY.', 110, 'C# Minor', 'Cool'],
      ['Not Like Us', 'Not Like Us', 132, 'G Minor', 'Rebellious'],
      ['Euphoria', 'Euphoria', 135, 'C# Minor', 'Defiant'],
      ['Meet the Grahams', 'meet the grahams', 72, 'A Minor', 'Dark'],
      ['Like That', 'Like That', 125, 'D Minor', 'Aggressive'],
      ['Count Me Out', 'Count Me Out', 92, 'G Major', 'Introspective'],
      ['Die Hard', 'Die Hard', 100, 'Eb Major', 'Warm']
    ]
  },
  {
    id: 'brunomars',
    name: 'Bruno Mars',
    region: 'region_us_eu',
    genre: 'genre_rnb',
    color: '#F59E0B',
    desc: 'Brings high-octane 24k funk, disco, and vintage R&B showmanship.',
    songs: [
      ['Uptown Funk', 'Uptown Funk', 115, 'D Minor', 'Funky'],
      ['24K Magic', '24K Magic', 107, 'F Minor', 'Funky'],
      ['That\'s What I Like', 'That\'s What I Like', 134, 'Ab Major', 'Sassy'],
      ['Just the Way You Are', 'Just the Way You Are', 109, 'F Major', 'Hopeful'],
      ['Grenade', 'Grenade', 110, 'D Minor', 'Dramatic'],
      ['Locked Out of Heaven', 'Locked Out of Heaven', 144, 'C Minor', 'Energetic'],
      ['When I Was Your Man', 'When I Was Your Man', 73, 'C Major', 'Sad'],
      ['Treasure', 'Treasure', 116, 'Ab Major', 'Funky'],
      ['Versace on the Floor', 'Versace on the Floor', 84, 'G Major', 'Romantic'],
      ['Marry You', 'Marry You', 145, 'F Major', 'Cheerful'],
      ['Count on Me', 'Count on Me', 88, 'C Major', 'Warm'],
      ['It Will Rain', 'It Will Rain', 75, 'G Major', 'Dramatic'],
      ['Talking to the Moon', 'Talking to the Moon', 146, 'C# Minor', 'Sad'],
      ['Gorilla', 'Gorilla', 140, 'B Minor', 'Bold'],
      ['Chunky', 'Chunky', 107, 'Bb Major', 'Funky'],
      ['Finesse', 'Finesse', 105, 'F# Minor', 'Funky'],
      ['Leave the Door Open', 'Leave the Door Open', 82, 'C Major', 'Sensual'],
      ['Smokin Out Window', 'Smokin Out The Window', 82, 'G Minor', 'Funny'],
      ['APT.', 'APT.', 140, 'E Major', 'Zany'],
      ['Die With a Smile', 'Die With a Smile', 78, 'C Major', 'Grand']
    ]
  },
  {
    id: 'ladygaga',
    name: 'Lady Gaga',
    region: 'region_us_eu',
    genre: 'genre_pop',
    color: '#FF3B81',
    desc: 'The avant-garde, boundary-pushing pop performance art and electronic icon.',
    songs: [
      ['Bad Romance', 'Bad Romance', 119, 'A Minor', 'Dramatic'],
      ['Poker Face', 'Poker Face', 119, 'G# Minor', 'Cool'],
      ['Just Dance', 'Just Dance', 119, 'C# Minor', 'Cheerful'],
      ['Born This Way', 'Born This Way', 124, 'F# Major', 'Empowering'],
      ['Shallow', 'Shallow', 96, 'G Major', 'Grand'],
      ['Rain on Me', 'Rain on Me', 123, 'C# Minor', 'Anthemic'],
      ['Telephone', 'Telephone', 122, 'F Minor', 'Playful'],
      ['Alejandro', 'Alejandro', 99, 'B Minor', 'Mysterious'],
      ['The Fame', 'The Fame', 115, 'F Minor', 'Cool'],
      ['Paparazzi', 'Paparazzi', 115, 'Ab Major', 'Bitter'],
      ['Judas', 'Judas', 131, 'C Minor', 'Dramatic'],
      ['The Edge of Glory', 'The Edge of Glory', 128, 'A Major', 'Anthemic'],
      ['Applause', 'Applause', 140, 'G Minor', 'Fiery'],
      ['Million Reasons', 'Million Reasons', 130, 'C Major', 'Vulnerable'],
      ['Stupid Love', 'Stupid Love', 118, 'Bb Major', 'Cheerful'],
      ['Sour Candy', 'Sour Candy', 120, 'A Minor', 'Seductive'],
      ['Perfect Illusion', 'Perfect Illusion', 125, 'E Minor', 'Fiery'],
      ['John Wayne', 'John Wayne', 128, 'B Minor', 'Rebellious'],
      ['Disease', 'Disease', 122, 'C Minor', 'Dark'],
      ['Bloody Mary', 'Bloody Mary', 119, 'G Minor', 'Dark']
    ]
  },
  {
    id: 'laufey',
    name: 'Laufey',
    region: 'region_us_eu',
    genre: 'genre_jazz',
    color: '#10B981',
    desc: 'Bridges classical jazz vocals, Bossa Nova, and modern Gen-Z romance.',
    songs: [
      ['From the Start', 'From the Start', 146, 'A Major', 'Cheerful'],
      ['Valentine', 'Valentine', 85, 'D Major', 'Romantic'],
      ['Let You Break Heart Again', 'Let You Break My Heart Again', 74, 'C Major', 'Sad'],
      ['Falling Behind', 'Falling Behind', 118, 'Bb Major', 'Bossa'],
      ['Beautiful Stranger', 'Beautiful Stranger', 78, 'Eb Major', 'Warm'],
      ['Promise', 'Promise', 72, 'Db Major', 'Sad'],
      ['Goddess', 'Goddess', 70, 'C Minor', 'Dramatic'],
      ['Bored', 'Bored', 112, 'F Major', 'Chill'],
      ['Magnolia', 'Magnolia', 84, 'G Major', 'Sweet'],
      ['Fragile', 'Fragile', 80, 'A Minor', 'Vulnerable'],
      ['Dear Soulmate', 'Dear Soulmate', 78, 'Ab Major', 'Sweet'],
      ['Like the Movies', 'Like the Movies', 85, 'C Major', 'Dreamy'],
      ['I Wish You Love', 'I Wish You Love', 120, 'F Major', 'Cheerful'],
      ['Misty', 'Misty', 72, 'Eb Major', 'Cozy'],
      ['Bewitched', 'Bewitched', 82, 'C Major', 'Romantic'],
      ['California and Me', 'California and Me', 75, 'Ab Major', 'Grand'],
      ['Dreamer', 'Dreamer', 135, 'F Major', 'Playful'],
      ['Nocturne Interlude', 'Nocturne (Interlude)', 70, 'C Minor', 'Ethereal'],
      ['Christmas with You', 'Christmas with You', 82, 'D Major', 'Cozy'],
      ['Slow Down', 'Slow Down', 90, 'Bb Major', 'Chill']
    ]
  },
  {
    id: 'edsheeran',
    name: 'Ed Sheeran',
    region: 'region_us_eu',
    genre: 'genre_pop',
    color: '#F59E0B',
    desc: 'Beloved singer-songwriter known for acoustic loop-pedal stadium pop.',
    songs: [
      ['Shape of You', 'Shape of You', 96, 'C# Minor', 'Seductive'],
      ['Perfect', 'Perfect', 95, 'Ab Major', 'Romantic'],
      ['Thinking Out Loud', 'Thinking Out Loud', 79, 'D Major', 'Warm'],
      ['Bad Habits', 'Bad Habits', 126, 'B Minor', 'Fiery'],
      ['Shivers', 'Shivers', 141, 'B Minor', 'Cheerful'],
      ['Castle on the Hill', 'Castle on the Hill', 135, 'D Major', 'Anthemic'],
      ['Photograph', 'Photograph', 108, 'E Major', 'Warm'],
      ['The A Team', 'The A Team', 85, 'A Major', 'Sad'],
      ['Sing', 'Sing', 120, 'G# Minor', 'Funky'],
      ['Don\'t', 'Don\'t', 95, 'F Minor', 'Bitter'],
      ['Galway Girl', 'Galway Girl', 100, 'D Major', 'Cheerful'],
      ['Happier', 'Happier', 90, 'A Minor', 'Sad'],
      ['Supermarket Flowers', 'Supermarket Flowers', 76, 'C Major', 'Sad'],
      ['Beautiful People', 'Beautiful People', 93, 'Db Major', 'Chill'],
      ['Eyes Closed', 'Eyes Closed', 107, 'D Minor', 'Sad'],
      ['Lego House', 'Lego House', 80, 'B Major', 'Warm'],
      ['Give Me Love', 'Give Me Love', 116, 'G Minor', 'Dramatic'],
      ['Tides', 'Tides', 140, 'E Major', 'Fiery'],
      ['Dive', 'Dive', 134, 'E Major', 'Emotional'],
      ['Overpass Graffiti', 'Overpass Graffiti', 176, 'D Major', 'Nostalgic']
    ]
  }
];

// Helper to expand Compact Templates into official MusicNode arrays
function generateMusicNodes(): MusicNode[] {
  const nodes: MusicNode[] = [];
  COMPACT_ARTISTS.forEach((artist) => {
    artist.songs.forEach((song, idx) => {
      const [name, chineseName, bpm, key, mood] = song;
      const isSuperstar = idx < 3; // First 3 tracks of each artist represent superstar core tracks (larger stars)
      const id = `song_${artist.id}_${idx + 1}`;
      
      nodes.push({
        id,
        name,
        chineseName,
        type: 'song',
        color: artist.color,
        radius: isSuperstar ? 8 : 4.5, // major constellation anchors vs stardust nodes
        region: artist.region,
        genre: artist.genre,
        artist: artist.chineseName ? `${artist.name} / ${artist.chineseName}` : artist.name,
        bpm: bpm || 100,
        key: key || 'C Major',
        mood: mood || 'Chill',
        year: idx < 10 ? 2015 + idx : 2000 + idx, // programmatic distribution
        description: `"${name}" is a masterpiece track from ${artist.name}. Styled in ${key || 'C Major'} at ${bpm || 100} BPM, it weaves ${mood || 'Chill'} vocal textures with a magnificent, high-contrast, stellar melodic structure.`,
        imageUrl: `https://images.unsplash.com/photo-${1514525253161 + idx * 1000}-7a46d19cd819?w=400&auto=format&fit=crop&q=80`,
        signatureTrack: name,
        synthConfig: {
          baseFreq: key?.includes('Minor') ? 220.00 : 261.63, // minor vs major base note
          scaleType: key?.includes('Minor') ? 'minor' : 'major',
          tempo: bpm || 100,
          oscillatorType: idx % 3 === 0 ? 'sine' : idx % 3 === 1 ? 'triangle' : 'sawtooth',
          delayTime: isSuperstar ? 0.45 : 0.25,
          filterFreq: 1000 + (bpm || 100) * 3,
          resonance: 2.5
        }
      });
    });
  });
  return nodes;
}

// Helper to expand Compact Templates into stellar Constellation and Alignment Link filaments
function generateMusicLinks(nodes: MusicNode[]): MusicLink[] {
  const links: MusicLink[] = [];
  const nodesByArtist = new Map<string, MusicNode[]>();

  nodes.forEach((node) => {
    const artistKey = node.id.split('_')[1];
    if (!nodesByArtist.has(artistKey)) {
      nodesByArtist.set(artistKey, []);
    }
    nodesByArtist.get(artistKey)!.push(node);
  });

  // 1. Artist Constellation Filaments: Link every artist's song to their respective top superstars songs
  nodesByArtist.forEach((artistNodes) => {
    const superstarNodes = artistNodes.filter(n => n.radius > 7);
    artistNodes.forEach((node) => {
      superstarNodes.forEach((superstar) => {
        if (node.id !== superstar.id) {
          links.push({
            source: superstar.id,
            target: node.id,
            type: 'created_by',
            strength: 0.85,
            explanation: `"${node.name}" and "${superstar.name}" belong to the same cosmic discography. They share production DNA, signature vocals, and narrative orbits.`
          });
        }
      });
    });
  });

  // 2. Stylistic Bridges: Link songs of different artists that share identical genre and mood
  for (let i = 0; i < nodes.length; i += 7) { // step by 7 to prevent cluttering, keeping links sparse & performant
    const nodeA = nodes[i];
    for (let j = i + 1; j < nodes.length; j += 17) {
      const nodeB = nodes[j];
      const sameArtist = nodeA.id.split('_')[1] === nodeB.id.split('_')[1];
      if (!sameArtist && nodeA.genre === nodeB.genre && nodeA.mood === nodeB.mood) {
        links.push({
          source: nodeA.id,
          target: nodeB.id,
          type: 'stylistically_linked',
          strength: 0.55,
          explanation: `"${nodeA.name}" and "${nodeB.name}" share a stylistic resonance. Fusing similar ${nodeA.genre} rhythms and ${nodeA.mood} atmospheres, they form an interstellar acoustic alignment.`
        });
      }
    }
  }

  // 3. Iconic Cross-over Collaborations (Linking famous crossover songs to each other)
  const manualCollabs = [
    ['song_rose_3', 'song_brunomars_19', 'APT. collaboration'], // Rose & Bruno Mars: APT.
    ['song_brunomars_20', 'song_ladygaga_5', 'Die With a Smile duet'], // Bruno & Lady Gaga
    ['song_jennie_3', 'song_theweeknd_6', 'One of the Girls collaboration'], // Jennie & The Weeknd
    ['song_iu_1', 'song_gd_7', 'Palette G-Dragon rap bridge'], // IU & GD: Palette
    ['song_taylor_7', 'song_kendrick_1', 'Bad Blood Kendrick Remix'] // Taylor & Kendrick Lamar
  ];

  manualCollabs.forEach(([idA, idB, label]) => {
    links.push({
      source: idA,
      target: idB,
      type: 'produced_by',
      strength: 0.95,
      explanation: `Historical crossover event: these stars represent the direct collaborative intersection on ${label}.`
    });
  });

  return links;
}

// Generate the primary stellar databases
export const MUSIC_NODES: MusicNode[] = generateMusicNodes();
export const MUSIC_LINKS: MusicLink[] = generateMusicLinks(MUSIC_NODES);
