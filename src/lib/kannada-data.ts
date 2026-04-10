export const KANNADA_VOWELS_DATA = [
  { char: 'ಅ', phonetic: 'a' }, { char: 'ಆ', phonetic: 'aa' }, { char: 'ಇ', phonetic: 'i' },
  { char: 'ಈ', phonetic: 'ee' }, { char: 'ಉ', phonetic: 'u' }, { char: 'ಊ', phonetic: 'oo' },
  { char: 'ಋ', phonetic: 'ru' }, { char: 'ಎ', phonetic: 'e' }, { char: 'ಏ', phonetic: 'ee' },
  { char: 'ಐ', phonetic: 'ai' }, { char: 'ಒ', phonetic: 'o' }, { char: 'ಓ', phonetic: 'oo' },
  { char: 'ಔ', phonetic: 'au' }, { char: 'ಅಂ', phonetic: 'am' }, { char: 'ಅಃ', phonetic: 'aha' }
];

export const KANNADA_CONSONANTS_DATA = [
  { char: 'ಕ', phonetic: 'ka' }, { char: 'ಖ', phonetic: 'kha' }, { char: 'ಗ', phonetic: 'ga' }, { char: 'ಘ', phonetic: 'gha' }, { char: 'ಙ', phonetic: 'nga' },
  { char: 'ಚ', phonetic: 'cha' }, { char: 'ಛ', phonetic: 'chha' }, { char: 'ಜ', phonetic: 'ja' }, { char: 'ಝ', phonetic: 'jha' }, { char: 'ಞ', phonetic: 'nya' },
  { char: 'ಟ', phonetic: 'ta' }, { char: 'ಠ', phonetic: 'tha' }, { char: 'ಡ', phonetic: 'da' }, { char: 'ಢ', phonetic: 'dha' }, { char: 'ಣ', phonetic: 'na' },
  { char: 'ತ', phonetic: 'ta' }, { char: 'ಥ', phonetic: 'tha' }, { char: 'ದ', phonetic: 'da' }, { char: 'ಧ', phonetic: 'dha' }, { char: 'ನ', phonetic: 'na' },
  { char: 'ಪ', phonetic: 'pa' }, { char: 'ಫ', phonetic: 'pha' }, { char: 'ಬ', phonetic: 'ba' }, { char: 'ಭ', phonetic: 'bha' }, { char: 'ಮ', phonetic: 'ma' },
  { char: 'ಯ', phonetic: 'ya' }, { char: 'ರ', phonetic: 'ra' }, { char: 'ಲ', phonetic: 'la' }, { char: 'ವ', phonetic: 'va' }, { char: 'ಶ', phonetic: 'sha' },
  { char: 'ಷ', phonetic: 'sha' }, { char: 'ಸ', phonetic: 'sa' }, { char: 'ಹ', phonetic: 'ha' }, { char: 'ಳ', phonetic: 'la' }
];

export const KANNADA_KAGUNITAS_DATA = [
  { char: 'ಅ', phonetic: 'a', sign: '', vowel: 'ಅ' },
  { char: 'ಾ', phonetic: 'aa', sign: 'ಾ', vowel: 'ಆ' },
  { char: 'ಿ', phonetic: 'i', sign: 'ಿ', vowel: 'ಇ' },
  { char: 'ೀ', phonetic: 'ee', sign: 'ೀ', vowel: 'ಈ' },
  { char: 'ು', phonetic: 'u', sign: 'ು', vowel: 'ಉ' },
  { char: 'ೂ', phonetic: 'oo', sign: 'ೂ', vowel: 'ಊ' },
  { char: 'ೃ', phonetic: 'ru', sign: 'ೃ', vowel: 'ಋ' },
  { char: 'ೆ', phonetic: 'e', sign: 'ೆ', vowel: 'ಎ' },
  { char: 'ೇ', phonetic: 'ee', sign: 'ೇ', vowel: 'ಏ' },
  { char: 'ೈ', phonetic: 'ai', sign: 'ೈ', vowel: 'ಐ' },
  { char: 'ೊ', phonetic: 'o', sign: 'ೊ', vowel: 'ಒ' },
  { char: 'ೋ', phonetic: 'oo', sign: 'ೋ', vowel: 'ಓ' },
  { char: 'ೌ', phonetic: 'au', sign: 'ೌ', vowel: 'ಔ' },
  { char: 'ಂ', phonetic: 'am', sign: 'ಂ', vowel: 'ಅಂ' },
  { char: 'ಃ', phonetic: 'aha', sign: 'ಃ', vowel: 'ಅಃ' }
];

// For backward compatibility
export const KANNADA_VOWELS = KANNADA_VOWELS_DATA.map(v => v.char);
export const KANNADA_CONSONANTS = KANNADA_CONSONANTS_DATA.map(c => c.char);
export const KANNADA_KAGUNITAS = KANNADA_KAGUNITAS_DATA.map(k => k.char);
