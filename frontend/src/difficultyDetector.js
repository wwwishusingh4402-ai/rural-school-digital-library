/**
 * Word Difficulty Detector & Frequency Analyzer (NLP module for Rural School Digital Library)
 * Automatically detects potentially difficult words for rural learners using:
 * 1. Word frequency lists (common vs rare words)
 * 2. Syllable & character length heuristic analysis
 * 3. Domain vocabulary tagging (Science, Math, History, Literature)
 */

// Common high-frequency English words that are basic and easily understood by young learners
const COMMON_ENGLISH_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was',
  'were', 'been', 'has', 'had', 'having', 'may', 'might', 'must', 'shall', 'should', 'many',
  'much', 'more', 'few', 'small', 'big', 'great', 'long', 'short', 'high', 'low', 'old', 'young',
  'fast', 'slow', 'light', 'dark', 'hot', 'cold', 'sun', 'moon', 'star', 'sky', 'rain', 'water',
  'land', 'sea', 'fire', 'air', 'earth', 'rock', 'tree', 'wood', 'plant', 'plants', 'leaf', 'food',
  'fish', 'bird', 'cat', 'dog', 'horse', 'man', 'woman', 'child', 'boy', 'girl', 'friend', 'home',
  'house', 'room', 'city', 'town', 'country', 'world', 'book', 'name', 'word', 'page', 'read',
  'write', 'learn', 'school', 'hand', 'head', 'face', 'eye', 'ear', 'side', 'part', 'life',
  'night', 'blue', 'red', 'green', 'white', 'black', 'run', 'walk', 'stop', 'play', 'live', 'love',
  'help', 'turn', 'start', 'show', 'hear', 'move', 'hold', 'bring', 'stand', 'keep', 'let',
  'begin', 'seem', 'talk', 'where', 'why', 'here', 'again', 'off', 'went', 'came', 'said',
  'told', 'made', 'took', 'got', 'found', 'thought', 'felt', 'left', 'saw', 'gave', 'used',
  'call', 'called', 'put', 'set', 'each', 'tell', 'does', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'hundred', 'second', 'third', 'very', 'still', 'such',
  'game', 'open', 'close', 'same', 'different', 'both', 'another', 'around', 'under', 'behind',
  'between', 'through', 'during', 'before', 'above', 'below', 'animal', 'animals', 'living',
  'thing', 'things', 'system', 'solar', 'central', 'object', 'objects', 'include', 'includes',
  'travel', 'planet', 'planets', 'closest', 'freeze', 'freezing', 'bright', 'brightest', 'clouds',
  'acid', 'harbor', 'liquid', 'iron', 'rich', 'soil', 'large', 'largest', 'famous', 'spot',
  'giant', 'storm', 'beautiful', 'rings', 'windy', 'beyond', 'dwarf', 'million', 'millions',
  'solve', 'solving', 'basket', 'apple', 'apples', 'double', 'number', 'numbers', 'puzzle',
  'puzzles', 'simple', 'thinking', 'imagine', 'divide', 'multiply', 'subtract', 'add',
  'cooking', 'measure', 'measuring', 'change', 'shop', 'process', 'sunlight', 'energy',
  'convert', 'releases', 'breathe', 'exist', 'preventing', 'landslides', 'floods', 'movement',
  'century', 'centuries', 'ruled', 'rule', 'fight', 'freedom', 'leader', 'leaders', 'war',
  'salt', 'march', 'truth', 'citizens', 'nation', 'heats', 'rises', 'cools', 'forms', 'heavy',
  'falls', 'ground', 'cycle', 'provide', 'fresh', 'mountain', 'mountains', 'range', 'stretch',
  'countries', 'tallest', 'region', 'important', 'importance', 'trekking', 'climbing', 'scenery', 'temple',
  'temples', 'located', 'person', 'human', 'humans', 'children', 'student', 'students',
  'teacher', 'teachers', 'across', 'without', 'within', 'inside', 'outside', 'against',
  'towards', 'together', 'someone', 'something', 'anything', 'everything', 'nothing',
  'everyone', 'always', 'never', 'sometimes', 'usually', 'today', 'tomorrow', 'yesterday',
  'morning', 'evening', 'example', 'examples', 'simply', 'finally', 'instead', 'however',
  'although', 'makes', 'making', 'waters', 'foods', 'every', 'everyday', 'reallife', 'real-life',
  'memorize', 'memorizing', 'formula', 'formulas', 'amaze', 'amazing', 'capture', 'captures',
  'history', 'historical', 'causing', 'caused', 'cause', 'causes', 'lakes', 'oceans'
]);

// High-priority technical and academic terms relevant to rural school learners
const KNOWN_DIFFICULT_ENGLISH_WORDS = new Set([
  'photosynthesis', 'chlorophyll', 'satyagraha', 'ahimsa', 'democracy', 'equation', 'algebra',
  'asteroid', 'asteroids', 'oxygen', 'himalayas', 'glucose', 'evaporate', 'evaporation',
  'condensation', 'precipitation', 'atmosphere', 'monasteries', 'pilgrimage', 'monals',
  'leopards', 'orbit', 'orbits', 'dwarf', 'mercury', 'venus', 'jupiter', 'saturn', 'uranus',
  'neptune', 'pluto', 'advocated', 'organism', 'organisms', 'synthesize', 'pigment', 'carbon',
  'dioxide', 'revolt', 'independence', 'mobilizing', 'perennial', 'calculating', 'ingredients',
  'tributaries', 'glaciers', 'biodiversity', 'ecosystem', 'non-violent', 'comets', 'brahmaputra',
  'indus', 'everest', 'netaji', 'subhas', 'jawaharlal', 'nehru', 'vallabhbhai', 'patel', 'bhagat',
  'vapor'
]);

// Hindi basic common words
const COMMON_HINDI_WORDS = new Set([
  'एक', 'में', 'का', 'की', 'के', 'था', 'थी', 'थे', 'है', 'हैं', 'और', 'पर', 'से', 'ने', 'को',
  'यह', 'वह', 'कर', 'रहे', 'तो', 'ही', 'भी', 'अपने', 'अपनी', 'अपने', 'पास', 'गए', 'बोले',
  'सब', 'बहुत', 'दिन', 'नाम', 'आदि', 'कम', 'घर', 'मन', 'जल', 'वन', 'तब', 'अब', 'कब',
  'हम', 'तुम', 'आप', 'क्या', 'क्यों', 'कब', 'कहाँ', 'कैसे', 'कौन', 'कुछ', 'कोई', 'नही', 'नहीं',
  'सके', 'सका', 'गया', 'गई', 'हुए', 'हुआ', 'होता', 'होती', 'होते', 'दिया', 'ली', 'लिए',
  'इतने', 'रोज़', 'पशु', 'पशुओं', 'भोजन', 'मान', 'देर', 'पहुँचा', 'कहा', 'रास्ते', 'दूसरा',
  'रहा', 'रही', 'रहे', 'ले', 'चलो', 'गहरे', 'इसी', 'देखी', 'समझकर', 'कूद', 'मर', 'सीख',
  'बल', 'स्वामी', 'राजा', 'पूछा', 'रहता', 'रहती', 'रहते', 'करता', 'करती', 'करते', 'मारते',
  'भेज', 'बारी', 'आई', 'कहा', 'मिल', 'कहा', 'कुएँ', 'देखी', 'डूबकर', 'करेंगे', 'प्रतिदिन'
]);

// Known difficult Hindi terms
const KNOWN_DIFFICULT_HINDI_WORDS = new Set([
  'भासुरक', 'परछाईं', 'बुद्धि', 'सत्याग्रह', 'अहिंसा', 'प्रकाश', 'संश्लेषण', 'पर्णहरित',
  'समीकरण', 'बीजगणित', 'क्षुद्रग्रह', 'मांसाहारी', 'शक्तिशाली', 'जानबूझकर', 'क्रोधित', 'उत्पत्ति', 'श्रेष्ठ'
]);

/**
 * Estimate syllable count in an English word using basic NLP regex rules
 */
function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (clean.length <= 3) return 1;
  const matches = clean.match(/[aeiouy]{1,2}/g);
  let count = matches ? matches.length : 1;
  if (clean.endsWith('e') && !clean.endsWith('le') && count > 1) {
    count--;
  }
  return Math.max(1, count);
}

/**
 * Clean punctuation from word string
 */
function cleanWordPunctuation(word) {
  if (!word || typeof word !== 'string') return '';
  return word.trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?"'|“”‘’–—\[\]\\।]/g, "");
}

/**
 * Check if a clean word is considered difficult for a rural learner
 * @param {string} word 
 * @param {string} lang ('English', 'Hindi', 'Bilingual', or auto)
 * @returns {boolean}
 */
export function isWordDifficult(word, lang = 'English') {
  if (!word || typeof word !== 'string') return false;
  const clean = cleanWordPunctuation(word).toLowerCase();
  
  if (clean.length < 4) return false;

  // Check Hindi characters
  const isHindiText = /[\u0900-\u097F]/.test(clean);

  if (isHindiText) {
    if (KNOWN_DIFFICULT_HINDI_WORDS.has(clean)) return true;
    if (COMMON_HINDI_WORDS.has(clean)) return false;
    return clean.length >= 6;
  }

  // English checking
  if (KNOWN_DIFFICULT_ENGLISH_WORDS.has(clean)) return true;
  if (COMMON_ENGLISH_WORDS.has(clean)) return false;

  // Stemming heuristic for common inflections (-ing, -ed, -es, -s, -ly)
  let stem = clean;
  if (clean.endsWith('ing') && clean.length > 5) stem = clean.slice(0, -3);
  else if (clean.endsWith('ed') && clean.length > 4) stem = clean.slice(0, -2);
  else if (clean.endsWith('es') && clean.length > 4) stem = clean.slice(0, -2);
  else if (clean.endsWith('s') && clean.length > 4) stem = clean.slice(0, -1);
  else if (clean.endsWith('ly') && clean.length > 4) stem = clean.slice(0, -2);

  if (KNOWN_DIFFICULT_ENGLISH_WORDS.has(stem)) return true;
  if (COMMON_ENGLISH_WORDS.has(stem)) return false;
  if (!stem.endsWith('e') && COMMON_ENGLISH_WORDS.has(stem + 'e')) return false;

  // NLP Heuristic for English:
  // 1. Word length >= 8 characters and not in common list
  // 2. Syllable count >= 3
  const syllables = countSyllables(clean);
  if (clean.length >= 8 || syllables >= 3) {
    return true;
  }

  return false;
}

/**
 * Extract suggested difficult words from a passage of text
 * @param {string} text 
 * @param {number} limit 
 * @param {string} lang
 * @returns {Array<{displayWord: string, cleanWord: string, count: number, length: number, syllables: number, isKnown: boolean}>}
 */
export function getSuggestedDifficultWords(text, limit = 10, lang = 'English') {
  if (!text) return [];

  const rawWords = text.split(/\s+/);
  const wordFrequencyMap = new Map();

  rawWords.forEach(raw => {
    const clean = cleanWordPunctuation(raw);
    if (!clean || clean.length < 4) return;
    
    const lower = clean.toLowerCase();
    
    if (isWordDifficult(lower, lang)) {
      if (!wordFrequencyMap.has(lower)) {
        wordFrequencyMap.set(lower, {
          displayWord: clean,
          cleanWord: lower,
          count: 1,
          length: lower.length,
          syllables: countSyllables(lower),
          isKnown: KNOWN_DIFFICULT_ENGLISH_WORDS.has(lower) || KNOWN_DIFFICULT_HINDI_WORDS.has(lower)
        });
      } else {
        wordFrequencyMap.get(lower).count++;
      }
    }
  });

  const sorted = Array.from(wordFrequencyMap.values()).sort((a, b) => {
    if (a.isKnown !== b.isKnown) return b.isKnown ? 1 : -1;
    if (a.length !== b.length) return b.length - a.length;
    return b.count - a.count;
  });

  return sorted.slice(0, limit);
}
