export type SlideVisualMode =
  | 'hearts'
  | 'drift'
  | 'fireworks'
  | 'fireflies'
  | 'sparkles'
  | 'constellation'
  | 'months'
  | 'petals'
  | 'lanterns'
  | 'heartsRise'
  | 'blossoms'
  | 'celebrate';

export interface MemorySlide {
  title: string;
  body: string;
  emotionLine: string;
  moodLabel: string;
  visualMode: SlideVisualMode;
  aside: string;
  accentBg: string;
  accentInk: string;
  triggerSparks?: boolean;
}

export interface HandwrittenPage {
  id: number;
  src: string;
  alt: string;
  label: string;
}

export interface KeepsakePromise {
  id: string;
  label: string;
  title: string;
  message: string;
}

export const NEWS_BLURBS: string[] = [
  'Local cat attends meeting, contributes nothing. Witnesses say it sat on the agenda for forty minutes.',
  'Chai found to improve almost every evening, says a very small survey of one kitchen.',
  'Man says “five more minutes,” sleeps two hours. His alarm declined to comment.',
];

export const MEMORY_SLIDES: MemorySlide[] = [
  {
    title: 'To my little Dum cutiepie.',
    body: 'Happy Anniversary ♡',
    emotionLine:
      'Out of every ordinary day this year, making this little corner of the internet for you felt like the easiest thing I’ve ever done. Read slowly — every slide holds a piece of how grateful I am for you.',
    moodLabel: 'The Dedication',
    visualMode: 'hearts',
    aside: '(yes, this whole thing is for you)',
    accentBg: '#573647',
    accentInk: '#f2c4d3',
  },
  {
    title: 'It’s been a year.',
    body: 'It’s kind of crazy to think it’s already been a year since we started talkin… I still remember that day when I first met (talked with u to be exact, idk will be able to met in real or not). From somewhere between the random conversation and checking for your messages everyday…',
    emotionLine:
      'Even on days we barely talked, your name popping up on my screen still changed my whole mood without you even trying.',
    moodLabel: 'One Whole Year',
    visualMode: 'drift',
    aside: '(mhm – but ab kaha karti ho msg…)',
    accentBg: '#344d59',
    accentInk: '#c3e6df',
  },
  {
    title: '12:00 AM 🎆',
    body: 'And we actually met at exactly 12am. Everyone was busy welcoming a new year, and I was meeting you.',
    emotionLine:
      'While fireworks lit up the sky for everyone else, somehow the best surprise of the entire year quietly started right inside a chat box.',
    moodLabel: 'Midnight Magic',
    visualMode: 'fireworks',
    aside: 'Best timing I never planned.',
    accentBg: '#1d2350',
    accentInk: '#f1d39d',
    triggerSparks: true,
  },
  {
    title: 'My favourite person.',
    body: 'Throughout the whole year, the only best thing happened I can remember is meeting with u. You quietly became one of my favourite person…',
    emotionLine:
      'You never had to do anything loud or dramatic to matter this much. You just stayed kind, real, and unmistakably you.',
    moodLabel: 'Softly Special',
    visualMode: 'fireflies',
    aside: '🙂',
    accentBg: '#4c3b67',
    accentInk: '#d8c9fa',
  },
  {
    title: 'Why I tease you.',
    body: 'That’s the very reason I tease you everytime whenever you feel bored and don’t talk to me, to keep the convo alive lol… haha',
    emotionLine:
      'If I ever annoy you with terrible jokes or random teasing, know it’s only my clumsy way of saying “I don’t want this moment with you to end yet.”',
    moodLabel: 'Playful Truth',
    visualMode: 'sparkles',
    aside: '(sach bol dia thoda zaida hi…)',
    accentBg: '#59452e',
    accentInk: '#f1d39d',
  },
  {
    title: 'Your stories.',
    body: 'I always used to be excited to listen what happened with you and the stories you used to share with me. Probably you used to feel, is the person actually listening or not? Let me tell you, I used to be always excited.',
    emotionLine:
      'Every tiny detail about your day — the good moments, the complaints, the silly pauses — became the part of my evening I looked forward to the most.',
    moodLabel: 'Always Listening',
    visualMode: 'constellation',
    aside: '(abhi kaha share krti ho pehle jaisa, mhm ab to time hi ni tumhare pass…) whatever…',
    accentBg: '#355747',
    accentInk: '#bfe4bd',
  },
  {
    title: 'Twelve months.',
    body: 'Looking back, it’s wild how much we’ve shared. You’ve seen my overthinking, my chaotic side and the quiet days too.',
    emotionLine:
      'Twelve chapters later, you still understand the messy parts of me without making me feel like I have to hide them. That kind of comfort is rare.',
    moodLabel: 'Twelve Chapters',
    visualMode: 'months',
    aside: '(kaisa jhagra karta hu me, batao lol)',
    accentBg: '#354b70',
    accentInk: '#c3d7ff',
  },
  {
    title: 'I’m sorry, and thank you.',
    body: 'We have also gone through some trouble and I am really sorry for that what happened with you recently. Just because of me you had to listen many things from some people’s, but somehow you were still there. I am really grateful for that honestly.',
    emotionLine:
      'I never take that lightly. Knowing you stood by me even when it wasn’t easy means more than a hundred speeches ever could.',
    moodLabel: 'Deep Gratitude',
    visualMode: 'petals',
    aside: '(sorry for the emoji drawings, not an artist like you dum…)',
    accentBg: '#68434a',
    accentInk: '#f4c2b8',
  },
  {
    title: 'A lovely part of my days.',
    body: 'I just want you to know that your presence has became a lovely part of my days. Even the most ordinary convo feels like a little different when they’re with you.',
    emotionLine:
      'Some people just feel like a calm place to return to at the end of a long day — somehow, without even trying, you became that for me.',
    moodLabel: 'Everyday Warmth',
    visualMode: 'lanterns',
    aside: 'I have many things to say but can’t, otherwise I will write a book myself. haha, JK…',
    accentBg: '#67415f',
    accentInk: '#edc4e6',
  },
  {
    title: 'With love, xoxo.',
    body: 'Thank you, for being you, for tolerating my nonsense, for making me smile, and for all those little memories that might seem insignificant but actually mean a lot to me. — Anand',
    emotionLine:
      'If I could replay one thing from the past year, it wouldn’t be some grand event — it would just be another ordinary night talking to you.',
    moodLabel: 'From The Heart',
    visualMode: 'heartsRise',
    aside: '(Sorry for the handwriting though)',
    accentBg: '#593344',
    accentInk: '#f4c3d4',
  },
  {
    title: 'I admire you. 🌸',
    body: 'I genuinely admire you and value you, more than I usually manage to say 💙 Your stories ✨, the artist in you 🎨, the way you stayed when things got hard 🤍 You matter to me. 🥹',
    emotionLine:
      'Please never doubt how special you are — the creativity you carry, the warmth you give, and the quiet strength you show inspire me every single day.',
    moodLabel: 'Endlessly Proud',
    visualMode: 'blossoms',
    aside: 'And yes, even the dum moments 🤭',
    accentBg: '#5a2a55',
    accentInk: '#ffc2e2',
  },
  {
    title: 'Year two.',
    body: '',
    emotionLine:
      'Here’s to more midnight talks, more terrible jokes, more art, more stories, and maybe one day turning all those “remember when” chats into real memories side by side.',
    moodLabel: 'What Comes Next',
    visualMode: 'celebrate',
    aside: 'Same time, more stories.',
    accentBg: '#1d2350',
    accentInk: '#f1d39d',
    triggerSparks: true,
  },
];

export const KEEPSAKE_PROMISES: KeepsakePromise[] = [
  {
    id: 'midnight',
    label: '12:00 AM',
    title: 'The best accident',
    message: 'I still smile thinking about how a random midnight greeting turned into an entire year of memories I wouldn’t trade for anything.',
  },
  {
    id: 'artist',
    label: 'Your art',
    title: 'The way you see things',
    message: 'You turn ordinary moments into something softer and brighter — just like the way you draw, the way you talk, and the way you care.',
  },
  {
    id: 'stayed',
    label: 'You stayed',
    title: 'Quiet loyalty',
    message: 'Even when days got heavy and words got messy, you didn’t disappear. I’ll always respect and remember that.',
  },
  {
    id: 'year2',
    label: 'Year two',
    title: 'My simple wish',
    message: 'No matter how busy life gets, I hope we never lose our teasing, our chai-time stories, and our easy way of understanding each other.',
  },
];

export const HANDWRITTEN_PAGES: HandwrittenPage[] = [
  {
    id: 1,
    src: '/assets/letter-page-1.jpg',
    alt: 'Handwritten letter, page 1',
    label: 'Page 1',
  },
  {
    id: 2,
    src: '/assets/letter-page-2.jpg',
    alt: 'Handwritten letter, page 2',
    label: 'Page 2',
  },
  {
    id: 3,
    src: '/assets/letter-page-3.jpg',
    alt: 'Handwritten letter, page 3',
    label: 'Page 3',
  },
];

export const STORY_PARAGRAPHS: string[] = [
  'Once upon a 12 AM, a random conversation started. One of them was an overthinker with a chaotic side. The other was a little Dum, who also happened to be an artist.',
  'Twelve months of stories, teasing and quiet days later, the overthinker built a fake newspaper, just to say thank you.',
  'But the story has one problem. Somebody still has to win something…',
];

export const DREAM_DESTINATIONS: string[] = ['Paris', 'Goa', 'Japan'];

export const RPS_MOVES: { index: number; label: string; emoji: string }[] = [
  { index: 0, label: 'Rock', emoji: '🪨' },
  { index: 1, label: 'Paper', emoji: '📄' },
  { index: 2, label: 'Scissors', emoji: '✂️' },
];
