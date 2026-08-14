import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';

export type WikiSquadPlayer = {
  name: string;
  nationality: string;
  birthDateRaw: string;
  battingStyleRaw: string;
  bowlingStyleRaw: string;
  group: string;
};

const WIKI_BASE = 'https://en.wikipedia.org/wiki/';

export async function fetchWikipediaHtml(title: string): Promise<string> {
  const url = `${WIKI_BASE}${encodeURIComponent(title)}`;
  const res = await fetch(url, {
    headers: {
      'user-agent': 'cricket-vision-seeder/1.0 (educational project)'
    }
  });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return await res.text();
}

function cleanText(text: string) {
  return text.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
}

export async function fetchTeamSquadPlayers(teamSeasonTitle: string): Promise<WikiSquadPlayer[]> {
  const html = await fetchWikipediaHtml(teamSeasonTitle);
  const $ = cheerio.load(html);

  const squadHeader = $('h2, h3')
    .filter((_idx: number, el: AnyNode) => cleanText($(el).text()).toLowerCase() === 'squad')
    .first();
  if (!squadHeader.length) throw new Error(`No Squad section found for ${teamSeasonTitle}`);

  // Find the first wikitable after the Squad header.
  let table = squadHeader.nextAll('table.wikitable').first();
  if (!table.length) {
    // Fallback: any wikitable with a Name column
    table = $('table.wikitable')
      .filter((_idx: number, el: AnyNode) => $(el).find('th:contains("Name")').length > 0)
      .first();
  }
  if (!table.length) throw new Error(`No Squad table found for ${teamSeasonTitle}`);

  const players: WikiSquadPlayer[] = [];
  let currentGroup = 'Squad';

  table.find('tr').each((_idx: number, tr: AnyNode) => {
    const cells = $(tr).find('th,td');
    if (!cells.length) return;

    // Group rows are often single-cell rows like "Batters" or "Wicket-keepers"
    if (cells.length === 1) {
      const groupText = cleanText($(cells[0]).text());
      if (groupText && groupText.length <= 40) currentGroup = groupText;
      return;
    }

    const headers = $(tr).find('th');
    const isHeaderRow = headers.length > 0 && cleanText($(headers.first()).text()).toLowerCase() === 'no.';
    if (isHeaderRow) return;

    // Expected columns: No., Name, Nationality, Birth date, Batting style, Bowling style, ...
    const nameCell = $(cells[1]);
    const name = cleanText(nameCell.text());
    if (!name) return;

    const nationality = cleanText($(cells[2]).text());
    const birthDateRaw = cleanText($(cells[3]).text());
    const battingStyleRaw = cleanText($(cells[4]).text());
    const bowlingStyleRaw = cleanText($(cells[5]).text());

    players.push({
      name,
      nationality,
      birthDateRaw,
      battingStyleRaw,
      bowlingStyleRaw,
      group: currentGroup
    });
  });

  // Deduplicate within the table
  const seen = new Set<string>();
  return players.filter((p) => {
    const key = p.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function fetchCategoryMembers(categoryTitle: string, limit: number): Promise<string[]> {
  const members: string[] = [];
  let cmcontinue: string | undefined;

  while (members.length < limit) {
    const url = new URL('https://en.wikipedia.org/w/api.php');
    url.searchParams.set('action', 'query');
    url.searchParams.set('list', 'categorymembers');
    url.searchParams.set('cmtitle', categoryTitle);
    url.searchParams.set('cmlimit', String(Math.min(500, limit - members.length)));
    url.searchParams.set('cmnamespace', '0');
    url.searchParams.set('format', 'json');
    url.searchParams.set('origin', '*');
    if (cmcontinue) url.searchParams.set('cmcontinue', cmcontinue);

    const res = await fetch(url.toString(), {
      headers: { 'user-agent': 'cricket-vision-seeder/1.0 (educational project)' }
    });
    if (!res.ok) throw new Error(`Wikipedia API failed: ${res.status}`);
    const json: unknown = await res.json();
    const parsed = json as {
      query?: { categorymembers?: Array<{ title: string }> };
      continue?: { cmcontinue?: string };
    };

    const batch = parsed.query?.categorymembers ?? [];
    for (const item of batch) members.push(item.title);

    cmcontinue = parsed.continue?.cmcontinue;
    if (!cmcontinue) break;
  }

  return members;
}
