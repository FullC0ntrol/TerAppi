// Dane startowe przepisane z kartek od psycholog. Wszystko można edytować w Ustawieniach.

export type Symptom = { id: string; label: string; hidden?: boolean };

const s = (id: string, label: string): Symptom => ({ id, label });

export const DEFAULT_SYMPTOMS: Symptom[] = [
  s('silna-potrzeba', 'Silna potrzeba wypicia / wzięcia z tendencją do natychmiastowego zrealizowania'),
  s('ssanie', 'Ssanie w żołądku'),
  s('brak-czegos', 'Uczucie braku czegoś'),
  s('sny', 'Sny alkoholowe / o braniu'),
  s('suchy-kac', 'Suchy kac'),
  s('smak-zapach', 'Smak, zapach alkoholu, gdy go nie ma obok'),
  s('napiecie', 'Uczucie stałego napięcia, rozdrażnienie'),
  s('skupienie', 'Trudność w skupieniu uwagi'),
  s('pamiec', 'Kłopoty z pamięcią'),
  s('abstynenckie-myslenie', 'Trudności w abstynenckim myśleniu'),
  s('natretne', 'Natrętne myślenie o alkoholu / dragach'),
  s('przypominanie', 'Przypominanie sobie przyjemnego stanu po użyciu'),
  s('przyzwalajace', 'Myśli przyzwalające („wzięcie jest ok”)'),
  s('pozytywne-dzialanie', 'Myśli o pozytywnym działaniu'),
  s('wspomnienia', 'Skupianie uwagi na wspomnieniach związanych z piciem / braniem'),
  s('zwatpienie', 'Zwątpienie w wartość trzeźwego dnia'),
  s('rozzalenie', 'Rozpamiętywanie rozżalenia'),
  s('zamiana', 'Zamiana substancji'),
  s('suchosc', 'Suchość w ustach'),
  s('zmeczenie', 'Zmęczenie'),
  s('apatia', 'Apatia, zobojętnienie'),
  s('nadpobudliwosc', 'Nadpobudliwość / zwiększona ilość energii'),
  s('zlosc', 'Złość'),
  s('frustracja', 'Frustracja, irytacja'),
  s('smutek', 'Smutek'),
  s('lek', 'Lęk'),
  s('wstyd', 'Wstyd'),
  s('ekscytacja', 'Ekscytacja'),
  s('konflikty', 'Zwiększona liczba konfliktów'),
  s('serce', 'Szybkie bicie serca'),
  s('oddech', 'Przyspieszony oddech'),
  s('drzenie', 'Drżenie ciała'),
  s('dreszcze', 'Dreszcze'),
  s('potliwosc', 'Potliwość'),
  s('bol', 'Ból (głowy, mięśni – fizyczny i psychiczny)'),
  s('sen', 'Kłopoty ze snem'),
];

export const EMOTIONS = [
  'stres', 'napięcie', 'ekscytacja', 'radość', 'smutek', 'złość', 'strach', 'wstyd', 'zmęczenie', 'nuda',
];

export const DEFAULT_DISTRACTIONS = [
  'Pompki i brzuszki',
  'Wyjdź na 15 min spaceru',
  'Prysznic',
  'Zjedz coś i wypij szklankę wody',
  'Napisz albo zadzwoń do kogoś',
  'Popisz kod przez 20 minut',
  'Zablokuj numer / usuń aplikację, która kusi',
  'Włącz odcinek serialu',
];

// Plusy abstynencji z kwadratu decyzyjnego (kartka 5)
export const DEFAULT_REASONS = [
  'Dotrzymuję słowa i wywiązuję się z tego, co obiecałem',
  'Regularne treningi, jestem zdrowy',
  'Jasność umysłu, lepszy zasób słów',
  'Brak wstydu następnego dnia',
  'Pieniądze zostają u mnie',
];

// Z kartki 6: alkohol ok. 168 zł/tydz., (N) ok. 200–300 zł/tydz.
export const DEFAULT_PER_DAY_A = 24;
export const DEFAULT_PER_DAY_N = 36;
