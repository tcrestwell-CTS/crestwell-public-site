// Free keyword ideas from Google's public autocomplete endpoint: phrases real people type.
// Unofficial but stable for years; any failure just returns [] and the blog uses its default topics.

const SEEDS: string[][] = [
  ['best time to cruise caribbean', 'bahamas cruise ports things to do', 'caribbean cruise tips', 'western vs eastern caribbean cruise'],
  ['alaska cruise tips', 'best time for alaska cruise', 'mediterranean cruise tips', 'new england canada cruise'],
  ['first time cruise tips', 'what to pack for a cruise', 'cruise mistakes to avoid', 'first cruise questions'],
  ['cruise port things to do', 'cruise port day on a budget', 'cozumel cruise port tips', 'nassau cruise port tips'],
  ['cruise from miami tips', 'cruise from port canaveral tips', 'cruise from galveston tips', 'cruise from charleston tips'],
  ['all inclusive resort tips', 'best all inclusive resorts for couples', 'all inclusive vs cruise', 'cancun all inclusive tips'],
  ['luxury cruise worth it', 'river cruise tips', 'small ship cruise pros and cons', 'viking vs'],
  ['family cruise tips', 'multigenerational vacation ideas', 'group trip planning tips', 'family reunion cruise'],
  ['solo cruise tips', 'solo travel for women tips', 'couples vacation ideas', 'romantic cruise tips'],
  ['veterans travel discounts', 'military family vacation ideas', 'military cruise discount', 'travel for veterans'],
  ['train vacation usa', 'scenic train rides usa', 'amtrak vacation ideas', 'rocky mountaineer tips'],
  ['europe vacation tips first time', 'bucket list destinations', 'italy vacation planning', 'greece travel tips'],
  ['travel insurance for cruises worth it', 'when to book a cruise', 'cruise deposit refundable', 'do you need a travel agent'],
  ['best time to visit caribbean', 'best time to visit europe', 'best month to cruise', 'shoulder season travel'],
];

async function suggest(q: string): Promise<string[]> {
  try {
    const res = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=${encodeURIComponent(q)}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const j = await res.json();
    return Array.isArray(j?.[1]) ? j[1].map((s: unknown) => String(s).toLowerCase().trim()) : [];
  } catch {
    return [];
  }
}

export async function getAutocompleteIdeas(themeIndex: number): Promise<string[]> {
  const seeds = SEEDS[themeIndex % SEEDS.length];
  const queries = seeds.flatMap((s) => [s, `${s} 2027`]);
  const lists = await Promise.all(queries.map(suggest));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const phrase of lists.flat()) {
    if (phrase.length < 15 || /crestwell/.test(phrase) || seen.has(phrase)) continue;
    seen.add(phrase);
    out.push(phrase);
  }
  return out.slice(0, 30);
}
