import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';

export type SeedMatch = {
  matchNo: number;
  date: string; // YYYY-MM-DD
  team1: string;
  team2: string;
  venue?: string;
  stage?: string;
};

function cleanText(text: string) {
  return text.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
}

function parseDate(raw: string): string | undefined {
  // Wikipedia often: "22 March 2024" or "22 March" etc.
  const m = raw.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return undefined;
  const day = m[1].padStart(2, '0');
  const monthName = m[2].toLowerCase();
  const year = m[3];
  const months: Record<string, string> = {
    january: '01', february: '02', march: '03', april: '04', may: '05', june: '06',
    july: '07', august: '08', september: '09', october: '10', november: '11', december: '12'
  };
  const month = months[monthName];
  if (!month) return undefined;
  return `${year}-${month}-${day}`;
}

export async function fetchIpl2024Matches(): Promise<SeedMatch[]> {
  const url = 'https://en.wikipedia.org/wiki/2024_Indian_Premier_League';
  const res = await fetch(url, { headers: { 'user-agent': 'cricket-vision-seeder/1.0 (educational project)' } });
  if (!res.ok) throw new Error(`Failed to fetch IPL page: ${res.status}`);
  const html = await res.text();
  const $ = cheerio.load(html);

  // Try to locate the big fixtures table by looking for a header "Fixtures" then a wikitable.
  const fixturesHeader = $('h2, h3')
    .filter((_idx: number, el: AnyNode) => cleanText($(el).text()).toLowerCase().includes('fixtures'))
    .first();
  let table = fixturesHeader.nextAll('table.wikitable').first();

  if (!table.length) {
    // Fallback: any table with headers Match, Date, Teams
    table = $('table.wikitable').filter((_idx: number, el: AnyNode) => {
      const thText = cleanText($(el).find('th').first().text()).toLowerCase();
      return thText.includes('match') || $(el).find('th:contains("Date")').length > 0;
    }).first();
  }

  const matches: SeedMatch[] = [];
  table.find('tr').each((_idx: number, tr: AnyNode) => {
    const tds = $(tr).find('td');
    if (tds.length < 4) return;

    const matchNoRaw = cleanText($(tds[0]).text());
    const matchNo = Number(matchNoRaw);
    if (!Number.isFinite(matchNo)) return;

    const dateRaw = cleanText($(tds[1]).text());
    const parsed = parseDate(dateRaw);
    if (!parsed) return;

    const teamsRaw = cleanText($(tds[2]).text());
    const teams = teamsRaw.split(' v ').map((s) => s.trim());
    if (teams.length !== 2) return;

    const venue = cleanText($(tds[3]).text()) || undefined;

    matches.push({ matchNo, date: parsed, team1: teams[0], team2: teams[1], venue });
  });

  // Ensure stable ordering and only the season's 74 matches.
  matches.sort((a, b) => a.matchNo - b.matchNo);
  return matches.slice(0, 74);
}
