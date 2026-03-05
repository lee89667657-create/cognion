export const shuffle = <T>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const EMOJI_SETS = [
  ["🍎","🍊","🍋","🍇","🍓","🍑","🍒","🥝","🍌","🍈","🫐","🥭","🍍","🥥","🍐"],
  ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵"],
  ["🌸","🌺","🌻","🌹","🌷","🌼","💐","🌿","🍀","🌳","🌴","🎋","🍁","🍂","🌾"],
  ["⭐","🌙","☀️","⛅","🌈","❄️","💧","🔥","🌊","🌀","⚡","☁️","🌞","🌝","💫"],
  ["🚗","🚕","🚌","🚎","🏎️","🚓","🚑","🚒","🚐","🛻","🚜","🏍️","🚲","✈️","🚀"],
];

export const CATEGORIES: Record<string, { name: string; emoji: string; items: string[] }> = {
  fruits: { name: "과일", emoji: "🍎", items: ["사과","배","포도","딸기","수박","참외","바나나","오렌지","키위","망고","복숭아","자두"] },
  animals: { name: "동물", emoji: "🐾", items: ["강아지","고양이","토끼","사자","호랑이","코끼리","원숭이","펭귄","기린","곰","독수리","돌고래"] },
  transport: { name: "교통수단", emoji: "🚗", items: ["버스","택시","지하철","비행기","자전거","기차","배","오토바이","헬리콥터","트럭","소방차","경찰차"] },
  kitchen: { name: "주방용품", emoji: "🍳", items: ["냄비","프라이팬","접시","컵","젓가락","숟가락","도마","칼","국자","주전자","밥솥","그릇"] },
};

export const PICTURE_PAIRS = [
  { id: "sun", emoji: "☀️", label: "해" }, { id: "moon", emoji: "🌙", label: "달" },
  { id: "star", emoji: "⭐", label: "별" }, { id: "cloud", emoji: "☁️", label: "구름" },
  { id: "tree", emoji: "🌳", label: "나무" }, { id: "flower", emoji: "🌸", label: "꽃" },
  { id: "mountain", emoji: "⛰️", label: "산" }, { id: "ocean", emoji: "🌊", label: "바다" },
  { id: "fish", emoji: "🐟", label: "물고기" }, { id: "bird", emoji: "🐦", label: "새" },
  { id: "house", emoji: "🏠", label: "집" }, { id: "car", emoji: "🚗", label: "자동차" },
];

export const SEQUENCE_TASKS: Record<string, { title: string; items: string[]; correct: string[] }[]> = {
  easy: [
    { title: "숫자를 작은 순서대로", items: ["3","7","1","5","9"], correct: ["1","3","5","7","9"] },
    { title: "요일 순서대로", items: ["수요일","월요일","금요일","화요일","목요일"], correct: ["월요일","화요일","수요일","목요일","금요일"] },
  ],
  medium: [
    { title: "1월부터 순서대로", items: ["5월","1월","9월","3월","7월","11월"], correct: ["1월","3월","5월","7월","9월","11월"] },
    { title: "가벼운 것부터 무거운 것", items: ["자동차","수박","깃털","사람","사과","강아지"], correct: ["깃털","사과","수박","강아지","사람","자동차"] },
  ],
  hard: [
    { title: "가나다 순서대로", items: ["마","가","사","다","바","라","아","나"], correct: ["가","나","다","라","마","바","사","아"] },
    { title: "숫자를 큰 순서대로", items: ["23","87","45","12","91","56","34","68"], correct: ["91","87","68","56","45","34","23","12"] },
  ]
};

export const COLOR_PALETTES = [
  { name: "봄 꽃", colors: ["#FF6B6B", "#FFE66D", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7"] },
  { name: "가을 단풍", colors: ["#E74C3C", "#F39C12", "#E67E22", "#8B4513", "#D4A574", "#F5DEB3"] },
  { name: "바다", colors: ["#0077B6", "#00B4D8", "#90E0EF", "#CAF0F8", "#023E8A", "#48CAE4"] },
];

export const MATCH3_THEMES = [
  ["🍎","🍊","🍇","🍓","🍋","🍑","🥝"],
  ["🐶","🐱","🐰","🐻","🦊","🐸","🐵"],
  ["🌸","🌻","🌹","🌷","🌺","💐","🌼"],
];

export const PROGRAM_CATEGORIES = [
  { id: "rehab", name: "재활 인지과제", icon: "🧩", color: "#2D6A4F", desc: "재활병원 맞춤",
    programs: [
      { id: "spotdiff", name: "틀린그림찾기", icon: "🔍", desc: "두 그림의 다른 점을 찾아요" },
      { id: "hidden", name: "숨은그림찾기", icon: "🎯", desc: "숨어있는 그림을 찾아요" },
      { id: "coloring", name: "색칠하기", icon: "🎨", desc: "숫자에 맞는 색을 칠해요" },
      { id: "match3", name: "팡! 매치", icon: "🍎", desc: "같은 그림 3개를 맞춰 터트려요" },
      { id: "maze", name: "미로찾기", icon: "🌀", desc: "길을 따라 도착점까지 가요" },
      { id: "coming_dotcon", name: "점잇기", icon: "✏️", desc: "준비 중" },
    ] },
  { id: "cognitive", name: "인지훈련", icon: "🧠", color: "#E07A5F", desc: "주간보호센터 맞춤",
    programs: [
      { id: "recall", name: "단어 회상", icon: "💭", desc: "단어를 기억하고 골라내요" },
      { id: "match", name: "그림 매칭", icon: "🃏", desc: "같은 그림 쌍을 찾아요" },
      { id: "category", name: "카테고리 분류", icon: "📂", desc: "단어를 올바른 범주로 분류해요" },
      { id: "sequence", name: "순서 배열", icon: "📋", desc: "올바른 순서로 배열해요" },
      { id: "coming_clock", name: "시계 읽기", icon: "🕐", desc: "준비 중" },
      { id: "coming_calc", name: "계산하기", icon: "🔢", desc: "준비 중" },
    ] },
  { id: "leisure", name: "여가활동", icon: "🎮", color: "#6366F1", desc: "치료시간 유지",
    programs: [
      { id: "omok", name: "오목", icon: "⚫", desc: "AI 대전 또는 2인 대전" },
      { id: "puzzle", name: "퍼즐 맞추기", icon: "🧩", desc: "조각을 움직여 그림을 완성해요" },
      { id: "galaga", name: "갤러그", icon: "🚀", desc: "적을 물리치며 우주를 지켜요" },
      { id: "coming3", name: "끝말잇기", icon: "💬", desc: "준비 중" },
      { id: "coming2", name: "장기", icon: "♟️", desc: "준비 중" },
    ] },
];
