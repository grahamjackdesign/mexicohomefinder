// Draft area profiles for the "Where to live in Mexico" wizard.
// Scores are 1-5 first-pass judgements and are meant to be edited. See the review doc.
// Deliberately NOT stored here: prices and US advisory levels, because both go stale.
// Advisory levels are linked to live, never shown from this file.

export type Setting = 'coast' | 'city' | 'highlands' | 'lake';

export type Area = {
  id: string;
  name: string;
  state: string;                 // as stored in the listings table
  municipality?: string;         // as stored in the listings table, when a single one matches
  settings: Setting[];
  climate: string;
  expat: number;                 // 5 = large, established foreign community
  cost: number;                  // 5 = most expensive of the group
  walkable: number;
  health: number;
  airport: number;
  spanish: number;               // 5 = real Spanish needed daily
  pace: number;                  // 1 = very quiet, 5 = busy
  pitch: string;
  tradeoff: string;
};

export const AREAS: Area[] = [
  { id: 'sma', name: 'San Miguel de Allende', state: 'Guanajuato', municipality: 'San Miguel de Allende', settings: ['highlands'], climate: 'Mild and dry, about 1,900 m up, cool winter nights', expat: 5, cost: 4, walkable: 4, health: 3, airport: 2, spanish: 2, pace: 2,
    pitch: 'Beautiful, creative and easy to settle into because so many people have done it before.',
    tradeoff: 'Cobbled hills, major airports 1.25 to 1.5 hours away, and the priciest of the highland towns.' },
  { id: 'queretaro', name: 'Querétaro city', state: 'Querétaro', municipality: 'Querétaro', settings: ['city', 'highlands'], climate: 'Mild and dry', expat: 2, cost: 3, walkable: 3, health: 4, airport: 3, spanish: 4, pace: 4,
    pitch: 'A real working city with modern hospitals, good roads and a colonial centre.',
    tradeoff: 'A city first and a retirement town last, so the foreign community is small.' },
  { id: 'chapala', name: 'Lake Chapala and Ajijic', state: 'Jalisco', settings: ['lake', 'highlands'], climate: 'Famously mild all year', expat: 5, cost: 3, walkable: 3, health: 3, airport: 3, spanish: 1, pace: 1,
    pitch: 'The classic retiree area, where English works almost everywhere and the weather rarely bothers anyone.',
    tradeoff: 'Not walkable between villages, the lake is not for swimming, and it can feel like a bubble.' },
  { id: 'oaxaca', name: 'Oaxaca city', state: 'Oaxaca', municipality: 'Oaxaca', settings: ['highlands', 'city'], climate: 'Warm days, cool nights', expat: 3, cost: 2, walkable: 4, health: 2, airport: 2, spanish: 4, pace: 2,
    pitch: 'The cultural and food capital, affordable and very walkable.',
    tradeoff: 'Limited healthcare and flights, and daily life needs Spanish.' },
  { id: 'merida', name: 'Mérida', state: 'Yucatán', municipality: 'Mérida', settings: ['city'], climate: 'Hot and humid, very hot in spring', expat: 4, cost: 3, walkable: 3, health: 4, airport: 3, spanish: 3, pace: 3,
    pitch: 'A historic centre, good restaurants and hospitals, and a large foreign population.',
    tradeoff: 'Real heat from April to October, and the beach is a drive away.' },
  { id: 'gulf', name: 'Yucatán gulf coast', state: 'Yucatán', municipality: 'Progreso', settings: ['coast'], climate: 'Hot and breezy', expat: 3, cost: 2, walkable: 2, health: 2, airport: 3, spanish: 3, pace: 1,
    pitch: 'Cheaper beach living near Mérida\'s hospitals and airport.',
    tradeoff: 'The water is not Caribbean-clear, and little happens outside the season.' },
  { id: 'playa', name: 'Playa del Carmen', state: 'Quintana Roo', municipality: 'Playa del Carmen', settings: ['coast'], climate: 'Hot and humid, hurricane season', expat: 4, cost: 4, walkable: 4, health: 3, airport: 4, spanish: 2, pace: 4,
    pitch: 'The most convenient Caribbean option, with Cancún airport about an hour away.',
    tradeoff: 'Busy, expensive and heavily tourist-oriented.' },
  { id: 'tulum', name: 'Tulum', state: 'Quintana Roo', municipality: 'Tulum', settings: ['coast'], climate: 'Hot and humid', expat: 4, cost: 5, walkable: 2, health: 2, airport: 3, spanish: 2, pace: 3,
    pitch: 'The most fashionable stretch of the Caribbean coast, with beach and jungle together.',
    tradeoff: 'Sprawling and car-dependent, thin healthcare, and the highest prices on this list.' },
  { id: 'bacalar', name: 'Bacalar', state: 'Quintana Roo', municipality: 'Bacalar', settings: ['lake'], climate: 'Hot and humid', expat: 2, cost: 3, walkable: 2, health: 1, airport: 2, spanish: 4, pace: 1,
    pitch: 'Quiet, beautiful and still small, on a freshwater lagoon.',
    tradeoff: 'Very limited services, so it suits people who want little.' },
  { id: 'pv', name: 'Puerto Vallarta', state: 'Jalisco', municipality: 'Puerto Vallarta', settings: ['coast', 'city'], climate: 'Hot and humid with summer rains', expat: 5, cost: 4, walkable: 4, health: 4, airport: 5, spanish: 2, pace: 4,
    pitch: 'A proper city with a large foreign community, flights, hospitals and walking, plus the beach.',
    tradeoff: 'Busy and tourist-heavy in season.' },
  { id: 'nayarit', name: 'Riviera Nayarit', state: 'Nayarit', settings: ['coast'], climate: 'Hot and humid', expat: 4, cost: 4, walkable: 3, health: 2, airport: 4, spanish: 2, pace: 2,
    pitch: 'A smaller-town beach feel close to Vallarta\'s services (Bucerías, Sayulita and nearby).',
    tradeoff: 'You drive to hospitals.' },
  { id: 'mazatlan', name: 'Mazatlán', state: 'Sinaloa', municipality: 'Mazatlan', settings: ['coast', 'city'], climate: 'Hot and humid', expat: 3, cost: 2, walkable: 4, health: 3, airport: 3, spanish: 3, pace: 3,
    pitch: 'Good value, with a walkable restored historic centre on the beach.',
    tradeoff: 'It sits in Sinaloa, where the US government\'s advisory is at its most cautious level. Read the advisory carefully.' },
  { id: 'cabos', name: 'Los Cabos', state: 'Baja California Sur', municipality: 'Los Cabos', settings: ['coast'], climate: 'Sunny and dry, hot summers', expat: 4, cost: 5, walkable: 2, health: 3, airport: 5, spanish: 1, pace: 3,
    pitch: 'The easiest transition for English speakers, with direct flights from many US and Canadian cities.',
    tradeoff: 'The highest prices in Baja and a resort feel.' },
  { id: 'lapaz', name: 'La Paz', state: 'Baja California Sur', settings: ['coast', 'city'], climate: 'Sunny and dry', expat: 3, cost: 3, walkable: 4, health: 3, airport: 3, spanish: 3, pace: 2,
    pitch: 'A real Mexican city on a long waterfront, calmer than Los Cabos.',
    tradeoff: 'Fewer flights and a smaller foreign community.' },
  { id: 'escondido', name: 'Puerto Escondido', state: 'Oaxaca', municipality: 'Puerto Escondido', settings: ['coast'], climate: 'Hot and humid', expat: 2, cost: 2, walkable: 2, health: 1, airport: 2, spanish: 4, pace: 2,
    pitch: 'A relaxed, affordable surf town.',
    tradeoff: 'Very limited healthcare and flights.' },
  { id: 'rosarito', name: 'Rosarito and Playas de Tijuana', state: 'Baja California', municipality: 'Tijuana', settings: ['coast'], climate: 'Mild, often cool and foggy', expat: 4, cost: 2, walkable: 2, health: 4, airport: 5, spanish: 1, pace: 3,
    pitch: 'Cheap, close to the US and easy to reach, with the San Diego area\'s hospitals and airport nearby.',
    tradeoff: 'Baja California carries an elevated US advisory level. Read the advisory carefully.' },
  { id: 'cdmx', name: 'Mexico City', state: 'Ciudad de México', municipality: 'Mexico City', settings: ['city'], climate: 'Mild days, cool nights, summer rains', expat: 4, cost: 4, walkable: 5, health: 5, airport: 5, spanish: 4, pace: 5,
    pitch: 'The best healthcare, dining and culture in the country, and neighbourhoods like Roma and Condesa are very walkable.',
    tradeoff: 'Noise, altitude, air quality, occasional earthquakes, and real Spanish needed.' },
  { id: 'guadalajara', name: 'Guadalajara', state: 'Jalisco', municipality: 'Guadalajara', settings: ['city'], climate: 'Warm, dry winters and wet summers', expat: 3, cost: 3, walkable: 3, health: 5, airport: 5, spanish: 4, pace: 4,
    pitch: 'A big, cheaper alternative with excellent hospitals and an easy base for Lake Chapala.',
    tradeoff: 'Sprawling and car-dependent, and Jalisco carries an elevated US advisory level.' },
];

export type Priority = 'expat' | 'walkable' | 'health' | 'airport' | 'cost' | 'english';

export const PRIORITIES: { id: Priority; label: string }[] = [
  { id: 'expat', label: 'A large foreign community' },
  { id: 'walkable', label: 'Daily life on foot' },
  { id: 'health', label: 'Great healthcare nearby' },
  { id: 'airport', label: 'Easy flights home' },
  { id: 'cost', label: 'A lower cost of living' },
  { id: 'english', label: 'English works everywhere' },
];

export type Answers = {
  setting: Setting | 'any';
  pace: 1 | 3 | 5;            // quiet, balanced, lively
  priorities: Priority[];
  spanish: 1 | 3 | 5;          // none, some, comfortable
};

const PRIORITY_LABEL: Record<Priority, string> = {
  expat: 'a large foreign community',
  walkable: 'walkable daily life',
  health: 'strong healthcare nearby',
  airport: 'easy flights',
  cost: 'a lower cost of living',
  english: 'English widely spoken',
};

function priorityScore(a: Area, p: Priority) {
  switch (p) {
    case 'expat': return a.expat;
    case 'walkable': return a.walkable;
    case 'health': return a.health;
    case 'airport': return a.airport;
    case 'cost': return 6 - a.cost;
    case 'english': return 6 - a.spanish;
  }
}

export type Result = { area: Area; score: number; strength: 'Strong match' | 'Good match' | 'Possible match'; reasons: string[] };

export function recommend(ans: Answers, limit = 3): Result[] {
  const ranked = AREAS.map((area) => {
    let score = 0;
    const reasons: string[] = [];

    if (ans.setting !== 'any') {
      if (area.settings.includes(ans.setting)) {
        score += 5;
        reasons.push({ coast: 'on the coast', city: 'a proper city', highlands: 'in the colonial highlands', lake: 'by a lake' }[ans.setting]);
      } else {
        score -= 4;
      }
    }

    const paceGap = Math.abs(area.pace - ans.pace);
    score += 3 - paceGap * 1.2;
    if (paceGap === 0) reasons.push(ans.pace === 1 ? 'very quiet' : ans.pace === 5 ? 'lively and busy' : 'a balanced pace');

    for (const p of ans.priorities) {
      const s = priorityScore(area, p);
      score += s * 1.3;
      if (s >= 4) reasons.push(PRIORITY_LABEL[p]);
    }

    // Penalise places that need more Spanish than the visitor is comfortable with.
    score -= Math.max(0, area.spanish - ans.spanish) * 1.5;

    return { area, score, reasons };
  }).sort((x, y) => y.score - x.score);

  const top = ranked.slice(0, limit);
  const best = top[0]?.score ?? 0;
  return top.map((r, i) => ({
    ...r,
    reasons: Array.from(new Set(r.reasons)).slice(0, 4),
    strength: i === 0 || r.score >= best - 2 ? (i === 0 ? 'Strong match' : 'Good match') : 'Possible match',
  }));
}

// Hand-written answers for the starter questions. Edit freely.
export const STARTERS: { q: string; a: string }[] = [
  {
    q: "I'm thinking about moving to Mexico, but I'm not sure where I'd feel most at home...",
    a: "Feeling at home depends as much on daily rhythm as on the place itself: whether you want the ocean or a city, quiet or lively, other foreign residents nearby or a more local life. A few quick questions will point you to areas that fit.",
  },
  {
    q: "I'm worried about the security situation in Mexico...",
    a: "Security in Mexico varies enormously by state, city and even neighbourhood, so there is no single honest answer. Many foreign residents live in Mexico for years without a serious incident, and others have been victims of crime, as anywhere. The US State Department publishes a separate advisory for every state, and it is the best place to check before you commit to an area. We would rather help you ask the right questions than tell you it is all fine. The next questions will narrow down where to look, and every recommendation links to the current advisory for its state.",
  },
  {
    q: 'What will it really cost to live in Mexico?',
    a: "Costs vary more by area than by country. Beach resort towns and places with large foreign communities cost the most, while inland cities and smaller towns can cost far less. Rent, healthcare and how often you eat out move the total more than anything else. The quickest way to a realistic number is to choose an area first, so a few questions will narrow that down.",
  },
  {
    q: 'Will I get by without speaking Spanish?',
    a: "In areas with large foreign communities you can get by with very little Spanish, but daily life is easier and richer with it, and banks, utilities and officials usually need it. How much you need depends heavily on where you live, which the next questions will take into account.",
  },
];

export const ROTATING_PROMPTS = [
  "I'm thinking about moving to Mexico, but I'm not sure where I'd feel most at home...",
  "I'm worried about the security situation in Mexico...",
  'What will it really cost to live on the coast compared with the mountains?',
  'Will I get by without speaking Spanish?',
];
