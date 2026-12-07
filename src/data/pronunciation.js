// ============================================================
// Lexis — dane do podstrony „Wymowa”
// IPA wg konwencji Cambridge Dictionary (US / UK).
// ============================================================

// Ustaw na true, gdy wrzucisz własne nagrania MP3 do:
//   public/audio/us/<slug>.mp3   oraz   public/audio/uk/<slug>.mp3
// <slug> = tekst małymi literami, np. "think.mp3", "z.mp3", "zebra.mp3".
// Jeśli pliku brakuje, aplikacja automatycznie użyje syntezy mowy przeglądarki.
export const USE_RECORDINGS = false;

export const ACCENTS = [
  { id: 'us', lang: 'en-US', label: 'Amerykański', short: 'US' },
  { id: 'uk', lang: 'en-GB', label: 'Brytyjski', short: 'UK' },
];

// say  – co ma zostać wypowiedziane (domyślnie sama litera)
// ipa  – nazwa litery w IPA dla danego akcentu
// word – przykładowe słowo
export const ALPHABET = [
  { letter: 'A', ipa: { us: '/eɪ/', uk: '/eɪ/' }, word: 'apple' },
  { letter: 'B', ipa: { us: '/biː/', uk: '/biː/' }, word: 'ball' },
  { letter: 'C', ipa: { us: '/siː/', uk: '/siː/' }, word: 'cat' },
  { letter: 'D', ipa: { us: '/diː/', uk: '/diː/' }, word: 'dog' },
  { letter: 'E', ipa: { us: '/iː/', uk: '/iː/' }, word: 'egg' },
  { letter: 'F', ipa: { us: '/ef/', uk: '/ef/' }, word: 'fish' },
  { letter: 'G', ipa: { us: '/dʒiː/', uk: '/dʒiː/' }, word: 'goat' },
  { letter: 'H', ipa: { us: '/eɪtʃ/', uk: '/eɪtʃ/' }, word: 'house' },
  { letter: 'I', ipa: { us: '/aɪ/', uk: '/aɪ/' }, word: 'ice' },
  { letter: 'J', ipa: { us: '/dʒeɪ/', uk: '/dʒeɪ/' }, word: 'juice' },
  { letter: 'K', ipa: { us: '/keɪ/', uk: '/keɪ/' }, word: 'king' },
  { letter: 'L', ipa: { us: '/el/', uk: '/el/' }, word: 'lemon' },
  { letter: 'M', ipa: { us: '/em/', uk: '/em/' }, word: 'moon' },
  { letter: 'N', ipa: { us: '/en/', uk: '/en/' }, word: 'nose' },
  { letter: 'O', ipa: { us: '/oʊ/', uk: '/əʊ/' }, word: 'orange' },
  { letter: 'P', ipa: { us: '/piː/', uk: '/piː/' }, word: 'pen' },
  { letter: 'Q', ipa: { us: '/kjuː/', uk: '/kjuː/' }, word: 'queen' },
  { letter: 'R', ipa: { us: '/ɑːr/', uk: '/ɑː/' }, word: 'rain' },
  { letter: 'S', ipa: { us: '/es/', uk: '/es/' }, word: 'sun' },
  { letter: 'T', ipa: { us: '/tiː/', uk: '/tiː/' }, word: 'tree' },
  { letter: 'U', ipa: { us: '/juː/', uk: '/juː/' }, word: 'umbrella' },
  { letter: 'V', ipa: { us: '/viː/', uk: '/viː/' }, word: 'van' },
  { letter: 'W', ipa: { us: '/ˈdʌb.əl.juː/', uk: '/ˈdʌb.əl.juː/' }, word: 'water' },
  { letter: 'X', ipa: { us: '/eks/', uk: '/eks/' }, word: 'box' },
  { letter: 'Y', ipa: { us: '/waɪ/', uk: '/waɪ/' }, word: 'yellow' },
  { letter: 'Z', ipa: { us: '/ziː/', uk: '/zed/' }, word: 'zebra' },
];

export const COMBINATION_GROUPS = [
  {
    id: 'short-vowels',
    title: 'Krótkie samogłoski',
    description: 'Podstawowe dźwięki samogłosek w krótkich, zamkniętych sylabach.',
    items: [
      { id: 'short-a', grapheme: 'a', ipa: { us: '/æ/', uk: '/æ/' }, examples: ['cat', 'hat', 'apple'],
        tip: 'Coś pomiędzy polskim „a” i „e” — szeroko otwarte usta.' },
      { id: 'short-e', grapheme: 'e', ipa: { us: '/e/', uk: '/e/' }, examples: ['bed', 'red', 'ten'],
        tip: 'Bardzo bliskie polskiemu „e”, tylko krótsze.' },
      { id: 'short-i', grapheme: 'i', ipa: { us: '/ɪ/', uk: '/ɪ/' }, examples: ['sit', 'big', 'fish'],
        tip: 'Krótkie i luźne, pomiędzy „i” a „y”. Uważaj: sit ≠ seat.' },
      { id: 'short-o', grapheme: 'o', ipa: { us: '/ɑː/', uk: '/ɒ/' }, examples: ['hot', 'stop', 'dog'],
        tip: 'US: otwarte „a” (hot ≈ „hat” czytane po polsku). UK: krótkie, zaokrąglone „o”.' },
      { id: 'short-u', grapheme: 'u', ipa: { us: '/ʌ/', uk: '/ʌ/' }, examples: ['cup', 'sun', 'bus'],
        tip: 'Krótkie, płaskie „a” — to nie jest polskie „u”.' },
    ],
  },
  {
    id: 'consonants',
    title: 'Połączenia spółgłosek',
    description: 'Dwie lub więcej liter, które razem dają jeden dźwięk.',
    items: [
      { id: 'th-voiceless', grapheme: 'th', label: 'bezdźwięczne', ipa: { us: '/θ/', uk: '/θ/' }, examples: ['think', 'three', 'bath'],
        tip: 'Czubek języka między zębami, wydmuchaj powietrze. Nie zastępuj go „f”, „s” ani „t”.' },
      { id: 'th-voiced', grapheme: 'th', label: 'dźwięczne', ipa: { us: '/ð/', uk: '/ð/' }, examples: ['this', 'mother', 'weather'],
        tip: 'Ta sama pozycja języka co w „think”, ale z drganiem strun głosowych. Nie „d” ani „z”.' },
      { id: 'sh', grapheme: 'sh', ipa: { us: '/ʃ/', uk: '/ʃ/' }, examples: ['ship', 'fish', 'wash'],
        tip: 'Podobne do polskiego „sz”, z lekko zaokrąglonymi ustami.' },
      { id: 'ch', grapheme: 'ch', ipa: { us: '/tʃ/', uk: '/tʃ/' }, examples: ['chair', 'teacher', 'watch'],
        tip: 'Bliskie polskiemu „cz”. Zapis „tch” brzmi tak samo.' },
      { id: 'ph', grapheme: 'ph', ipa: { us: '/f/', uk: '/f/' }, examples: ['phone', 'photo', 'graph'],
        tip: 'Zawsze czytamy jak „f”.' },
      { id: 'wh', grapheme: 'wh', ipa: { us: '/w/', uk: '/w/' }, examples: ['what', 'when', 'white'],
        tip: 'Jak „ł” w „łódka”. Wyjątki: who, whole — tam słychać „h”.' },
      { id: 'ng', grapheme: 'ng', ipa: { us: '/ŋ/', uk: '/ŋ/' }, examples: ['sing', 'long', 'thing'],
        tip: 'Nosowy dźwięk z tyłu jamy ustnej. Nie dopowiadaj „g” ani „k” na końcu.' },
      { id: 'ck', grapheme: 'ck', ipa: { us: '/k/', uk: '/k/' }, examples: ['back', 'clock', 'duck'],
        tip: 'Pojawia się po krótkiej samogłosce — czytamy jak jedno „k”.' },
      { id: 'qu', grapheme: 'qu', ipa: { us: '/kw/', uk: '/kw/' }, examples: ['queen', 'quick', 'quiet'],
        tip: 'Jak polskie „kł”.' },
      { id: 'kn', grapheme: 'kn', ipa: { us: '/n/', uk: '/n/' }, examples: ['know', 'knife', 'knee'],
        tip: '„k” na początku jest nieme.' },
      { id: 'wr', grapheme: 'wr', ipa: { us: '/r/', uk: '/r/' }, examples: ['write', 'wrong', 'wrist'],
        tip: '„w” na początku jest nieme.' },
    ],
  },
  {
    id: 'vowel-teams',
    title: 'Połączenia samogłosek',
    description: 'Dwie samogłoski obok siebie zwykle dają jeden długi dźwięk lub dwugłoskę.',
    items: [
      { id: 'ee', grapheme: 'ee', ipa: { us: '/iː/', uk: '/iː/' }, examples: ['see', 'tree', 'green'],
        tip: 'Długie „i”, usta lekko rozciągnięte jak w uśmiechu.' },
      { id: 'ea', grapheme: 'ea', ipa: { us: '/iː/', uk: '/iː/' }, examples: ['sea', 'read', 'teach'],
        tip: 'Najczęściej jak „ee”. Wyjątki: bread, head (/e/), great (/eɪ/).' },
      { id: 'oo-long', grapheme: 'oo', label: 'długie', ipa: { us: '/uː/', uk: '/uː/' }, examples: ['food', 'moon', 'school'],
        tip: 'Długie, napięte „u”.' },
      { id: 'oo-short', grapheme: 'oo', label: 'krótkie', ipa: { us: '/ʊ/', uk: '/ʊ/' }, examples: ['book', 'good', 'look'],
        tip: 'Krótkie, luźne „u”, bez napinania ust.' },
      { id: 'ou-ow', grapheme: 'ou / ow', ipa: { us: '/aʊ/', uk: '/aʊ/' }, examples: ['house', 'out', 'now'],
        tip: 'Jak „ał”. Uwaga: „ow” bywa też jak w show, slow.' },
      { id: 'ai-ay', grapheme: 'ai / ay', ipa: { us: '/eɪ/', uk: '/eɪ/' }, examples: ['rain', 'day', 'play'],
        tip: 'Jak „ej”.' },
      { id: 'oi-oy', grapheme: 'oi / oy', ipa: { us: '/ɔɪ/', uk: '/ɔɪ/' }, examples: ['boy', 'coin', 'enjoy'],
        tip: 'Jak „oj”.' },
      { id: 'igh', grapheme: 'igh', ipa: { us: '/aɪ/', uk: '/aɪ/' }, examples: ['night', 'light', 'high'],
        tip: '„gh” jest nieme — całość brzmi jak „aj”.' },
      { id: 'oa', grapheme: 'oa', ipa: { us: '/oʊ/', uk: '/əʊ/' }, examples: ['boat', 'road', 'coat'],
        tip: 'US: zaczyna się od „o” → „oł”. UK: zaczyna się od neutralnego „e” → „eł”.' },
      { id: 'au-aw', grapheme: 'au / aw', ipa: { us: '/ɑː/', uk: '/ɔː/' }, examples: ['law', 'saw', 'author'],
        tip: 'US: długie, otwarte „a”. UK: długie, zaokrąglone „o”.' },
    ],
  },
  {
    id: 'r-controlled',
    title: 'Samogłoski z „r”',
    description:
      'Tu akcenty różnią się najbardziej: w amerykańskim „r” po samogłosce jest wymawiane, w brytyjskim (RP) znika, a samogłoska się wydłuża.',
    items: [
      { id: 'ar', grapheme: 'ar', ipa: { us: '/ɑːr/', uk: '/ɑː/' }, examples: ['car', 'park', 'start'],
        tip: 'US: długie „a” + zawinięte „r”. UK: samo długie „a”.' },
      { id: 'or', grapheme: 'or', ipa: { us: '/ɔːr/', uk: '/ɔː/' }, examples: ['horse', 'short', 'morning'],
        tip: 'US: „o” + „r”. UK: długie, zaokrąglone „o” bez „r”.' },
      { id: 'er-ir-ur', grapheme: 'er / ir / ur', ipa: { us: '/ɝː/', uk: '/ɜː/' }, examples: ['her', 'bird', 'turn'],
        tip: 'Jeden dźwięk ze środka ust — nie czytaj „er”, „ir”, „ur” po polsku.' },
      { id: 'air', grapheme: 'air', ipa: { us: '/er/', uk: '/eə/' }, examples: ['hair', 'chair', 'fair'],
        tip: 'US: „e” + „r”. UK: „e” przechodzące w neutralne „ə”.' },
      { id: 'ear', grapheme: 'ear', ipa: { us: '/ɪr/', uk: '/ɪə/' }, examples: ['ear', 'near', 'hear'],
        tip: 'US: krótkie „i” + „r”. UK: „i” przechodzące w „ə”.' },
    ],
  },
  {
    id: 'endings',
    title: 'Końcówki',
    description: 'Częste końcówki, które Polacy często czytają literka po literce.',
    items: [
      { id: 'tion', grapheme: '-tion', ipa: { us: '/ʃən/', uk: '/ʃən/' }, examples: ['nation', 'station', 'information'],
        tip: 'Jak krótkie „szyn” ze słabą samogłoską. Nigdy „cjon”.' },
      { id: 'ture', grapheme: '-ture', ipa: { us: '/tʃɚ/', uk: '/tʃə/' }, examples: ['picture', 'future', 'nature'],
        tip: 'US: „czer” z zawiniętym „r”. UK: „cze” bez „r”.' },
      { id: 'ed', grapheme: '-ed', ipa: { us: '/t/ · /d/ · /ɪd/', uk: '/t/ · /d/ · /ɪd/' }, examples: ['walked', 'played', 'wanted'],
        tip: 'Trzy wymowy: /t/ po bezdźwięcznych, /d/ po dźwięcznych, /ɪd/ tylko po „t” i „d”.' },
    ],
  },
];
