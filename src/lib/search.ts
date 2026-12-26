import { Procedure } from '@/types/Procedure';

// "Kağıt" ile "kagit" ayni sonucu versin diye Turkce harfleri sadelestirir.
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')
    .trim();
}

// Anlam tasimayan kelimeler puana katilmaz: "askerlik ICIN kagit LAZIM"
const STOP_WORDS = new Set([
  'icin', 'ile', 've', 'bir', 'bu', 'su', 'ne', 'nasil', 'nereye', 'nerede', 'lazim', 'gerek',
  'gerekiyor', 'istiyorum', 'almak', 'alirim', 'yapmak', 'yaparim', 'benim', 'ben', 'mi', 'mu',
  'the', 'a', 'an', 'for', 'to', 'i', 'my', 'how', 'where', 'need', 'get', 'want',
  'في', 'من', 'على', 'كيف', 'أين',
]);

// Serbest yazilan soruyu islemlerle eslestirir. 0 = eslesme yok.
export function scoreProcedure(procedure: Procedure, query: string): number {
  const normalizedQuery = normalize(query);
  const words = normalizedQuery
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  if (words.length === 0) return 0;

  const titles = normalize(
    [procedure.title_tr, procedure.title_en ?? '', procedure.title_ar ?? ''].join(' ')
  );
  const keywords = procedure.keywords.map(normalize);

  let score = 0;
  for (const word of words) {
    if (titles.includes(word)) score += 2;
    const keywordHit = keywords.some(
      (k) => k.includes(word) || (k.length >= 3 && word.includes(k))
    );
    if (keywordHit) score += 3;
  }

  // Cok kelimeli anahtar kelime ("ogrenci karti") butun olarak geciyorsa bonus
  for (const k of keywords) {
    if (k.includes(' ') && normalizedQuery.includes(k)) score += 2;
  }

  return score;
}
