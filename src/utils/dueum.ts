/**
 * 한국어 두음법칙 및 음절 처리 유틸리티
 */

// 한글 유니코드 기본 상수
const HANGUL_BASE = 0xac00;
const CHOSUNG_BASE = 588;
const JUNGSUNG_BASE = 28;

// 초성 목록 (19개)
const CHOSUNG_LIST = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

// 중성 목록 (21개)
const JUNGSUNG_LIST = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'
];

// 종성 목록 (28개, 0은 종성 없음)
const JONGSUNG_LIST = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
];

/**
 * 한글 음절을 초성, 중성, 종성으로 분해
 */
export function decomposeHangul(char: string): { cho: string; jung: string; jong: string } | null {
  if (!char || char.length === 0) return null;
  const code = char.charCodeAt(0) - HANGUL_BASE;
  if (code < 0 || code > 11171) return null;

  const choIndex = Math.floor(code / CHOSUNG_BASE);
  const jungIndex = Math.floor((code % CHOSUNG_BASE) / JUNGSUNG_BASE);
  const jongIndex = code % JUNGSUNG_BASE;

  return {
    cho: CHOSUNG_LIST[choIndex],
    jung: JUNGSUNG_LIST[jungIndex],
    jong: JONGSUNG_LIST[jongIndex],
  };
}

/**
 * 초성, 중성, 종성을 조합하여 한글 음절 생성
 */
export function composeHangul(cho: string, jung: string, jong: string = ''): string {
  const choIndex = CHOSUNG_LIST.indexOf(cho);
  const jungIndex = JUNGSUNG_LIST.indexOf(jung);
  const jongIndex = JONGSUNG_LIST.indexOf(jong);

  if (choIndex === -1 || jungIndex === -1 || jongIndex === -1) return '';

  const code = HANGUL_BASE + (choIndex * CHOSUNG_BASE) + (jungIndex * JUNGSUNG_BASE) + jongIndex;
  return String.fromCharCode(code);
}

/**
 * 특정 음절에 대해 두음법칙이 적용된 가능한 시작 음절 목록을 반환
 * 예: 
 * '력' -> ['력', '역']
 * '류' -> ['류', '유']
 * '라' -> ['라', '나']
 * '녀' -> ['녀', '여']
 * '로' -> ['로', '노']
 * '리' -> ['리', '이']
 */
export function getDueumAlternatives(char: string): string[] {
  if (!char) return [];
  const results = new Set<string>([char]);
  const decomposed = decomposeHangul(char);

  if (!decomposed) return [char];

  const { cho, jung, jong } = decomposed;

  // 1. 초성이 'ㄹ'인 경우
  if (cho === 'ㄹ') {
    // 1-1. '랴, 려, 례, 료, 류, 리' 등 모음이 [ㅑ, ㅕ, ㅖ, ㅛ, ㅠ, ㅣ] 이면 초성이 'ㅇ'으로 변환
    if (['ㅑ', 'ㅕ', 'ㅖ', 'ㅛ', 'ㅠ', 'ㅣ'].includes(jung)) {
      const altChar = composeHangul('ㅇ', jung, jong);
      if (altChar) results.add(altChar);
    }
    // 1-2. '라, 래, 로, 뢰, 루, 르' 등 그 외 모음이면 초성이 'ㄴ'으로 변환
    else {
      const altChar = composeHangul('ㄴ', jung, jong);
      if (altChar) results.add(altChar);
    }
  }
  // 2. 초성이 'ㄴ'인 경우
  else if (cho === 'ㄴ') {
    // '냐, 녀, 뇨, 뉴, 니, 녜' 등 모음이 [ㅑ, ㅕ, ㅛ, ㅠ, ㅣ, ㅖ] 이면 초성이 'ㅇ'으로 변환
    if (['ㅑ', 'ㅕ', 'ㅛ', 'ㅠ', 'ㅣ', 'ㅖ'].includes(jung)) {
      const altChar = composeHangul('ㅇ', jung, jong);
      if (altChar) results.add(altChar);
    }
  }

  // 3. 'ㄴ'으로 변환된 글자에서 다시 'ㅇ'으로 변환될 수 있는 특수 케이스 (예: 렬 -> 녈 -> 열)
  // 위에서 이미 커버됨

  return Array.from(results);
}

/**
 * 주어진 단어의 첫 글자가 목표 글자(또는 그 두음법칙 대체어)와 일치하는지 검사
 */
export function isValidNextStart(targetChar: string, inputWord: string): boolean {
  if (!targetChar || !inputWord || inputWord.length === 0) return false;
  const firstChar = inputWord.trim()[0];
  const validStarts = getDueumAlternatives(targetChar);
  return validStarts.includes(firstChar);
}

/**
 * 한글 단어 정제 (공백, 기호 제거, 한글 음절만 유지)
 */
export function cleanKoreanWord(word: string): string {
  if (!word) return '';
  return word.replace(/[^가-힣]/g, '').trim();
}
