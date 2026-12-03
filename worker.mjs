const sportsFeeds = {
  football: { host: 'v3.football.api-sports.io', paths: new Set([
    'fixtures', 'fixtures/events', 'fixtures/statistics', 'fixtures/lineups',
    'standings', 'teams', 'players', 'transfers'
  ]) },
  basketball: { host: 'v1.basketball.api-sports.io', paths: new Set([
    'games', 'games/statistics/teams', 'standings', 'teams', 'players'
  ]) }
};

function publicFeedUrl(path, query) {
  const espn = path.match(/^\/feeds\/espn\/(soccer\/all|basketball\/nba)\/(\d{8})$/);
  if (espn) return `https://site.api.espn.com/apis/site/v2/sports/${espn[1]}/scoreboard?dates=${espn[2]}&limit=1000`;

  const summary = path.match(/^\/feeds\/espn\/(soccer\/all|basketball\/nba)\/matches\/(\d{1,14})$/);
  if (summary) return `https://site.api.espn.com/apis/site/v2/sports/${summary[1]}/summary?event=${summary[2]}`;

  const team = path.match(/^\/feeds\/espn\/(soccer\/(?:all|[a-z0-9.]+)|basketball\/nba)\/teams\/(\d+)\/(schedule|roster)$/);
  if (team) {
    const suffix = team[3] === 'schedule' && query.get('fixture') === 'true' ? '?fixture=true' : '';
    return `https://site.api.espn.com/apis/site/v2/sports/${team[1]}/teams/${team[2]}/${team[3]}${suffix}`;
  }

  const standings = path.match(/^\/feeds\/espn\/(soccer\/[a-z0-9.]+|basketball\/nba)\/standings$/);
  if (standings) return `https://site.api.espn.com/apis/v2/sports/${standings[1]}/standings`;

  const schedule = path.match(/^\/feeds\/euro\/([EU])(\d{4})$/);
  if (schedule) return `https://api-live.euroleague.net/v2/competitions/${schedule[1]}/seasons/${schedule[1]}${schedule[2]}/games`;

  const detail = path.match(/^\/feeds\/euro\/([EU]\d{4})\/(\d{1,4})\/(stats|plays)$/);
  if (detail) {
    const [, season, game, type] = detail;
    return type === 'stats'
      ? `https://api-live.euroleague.net/v2/competitions/${season[0]}/seasons/${season}/games/${game}/stats`
      : `https://live.euroleague.net/api/PlayByPlay?gamecode=${game}&seasoncode=${season}`;
  }

  const game = path.match(/^\/feeds\/euro\/([EU]\d{4})\/(\d{1,4})$/);
  if (game) return `https://live.euroleague.net/api/Header?gamecode=${game[2]}&seasoncode=${game[1]}`;

  return null;
}

const providerParams = {
  'fixtures': { date: /^\d{4}-\d{2}-\d{2}$/, timezone: /^[A-Za-z0-9_+/-]{1,70}$/, team: /^\d{1,8}$/, next: /^5$/, last: /^5$/ },
  'fixtures/events': { fixture: /^\d{1,12}$/ },
  'fixtures/statistics': { fixture: /^\d{1,12}$/ },
  'fixtures/lineups': { fixture: /^\d{1,12}$/ },
  'standings': { league: /^\d{1,8}$/, season: /^\d{4}(?:-\d{4})?$/ },
  'teams': { search: /^[\p{L}\p{N} .&'’()-]{2,80}$/u },
  'players': { team: /^\d{1,8}$/, season: /^\d{4}(?:-\d{4})?$/ },
  'transfers': { team: /^\d{1,8}$/ },
  'games': { date: /^\d{4}-\d{2}-\d{2}$/, timezone: /^[A-Za-z0-9_+/-]{1,70}$/, team: /^\d{1,8}$/, season: /^\d{4}(?:-\d{4})?$/ },
  'games/statistics/teams': { id: /^\d{1,12}$/ }
};

function json(body, status = 200, cache = 'no-store') {
  return Response.json(body, { status, headers: { 'Cache-Control': cache } });
}

function validQuery(endpoint, query) {
  const params = providerParams[endpoint];
  if (!query.size || query.size > 3) return false;
  for (const [name, value] of query) {
    if (!Object.hasOwn(params, name) || !params[name].test(value) || query.getAll(name).length !== 1) return false;
  }
  return query.has('date') || query.has('team') || query.has('fixture') || query.has('league')
    || query.has('search') || query.has('id');
}

async function sportsReply(provider, endpoint, query, keys) {
  for (const key of keys) {
    try {
      const upstream = await fetch(`https://${provider.host}/${endpoint}?${query}`, {
        headers: { 'x-apisports-key': key }, signal: AbortSignal.timeout(4500), redirect: 'error'
      });
      if (!upstream.ok) continue;
      const data = await upstream.json();
      if (Object.keys(data.errors || {}).length || !Array.isArray(data.response)) continue;
      return json(data.response, 200, 'public, max-age=60');
    } catch {
      // Try the next server-side key.
    }
  }
  return json({ error: 'API-Sports could not provide this data' }, 502);
}

export async function handleFeed(request, env = {}, context) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  const site = request.headers.get('sec-fetch-site');
  if (site === 'cross-site' || site === 'same-site') return new Response(null, { status: 403 });

  const keys = [...new Set([env.APISPORTS_KEY, env.APISPORTS_KEY_2].map((key) => key?.trim()).filter(Boolean))];
  if (path === '/feeds/config') return json({ apiSports: keys.length > 0 });

  const requested = url.searchParams;
  const sports = path.match(/^\/feeds\/api-sports\/(football|basketball)\/([a-z/]+)$/);
  const upstream = publicFeedUrl(path, requested);
  let load;
  if (sports) {
    const [, sport, endpoint] = sports;
    const provider = sportsFeeds[sport];
    if (!provider.paths.has(endpoint) || !keys.length) return json({ error: 'API-Sports endpoint unavailable' }, 404);
    if (!validQuery(endpoint, requested)) return json({ error: 'Invalid feed parameters' }, 400);
    requested.sort();
    load = () => sportsReply(provider, endpoint, requested, keys);
  } else if (upstream) {
    const fixture = requested.get('fixture');
    url.search = fixture === 'true' && path.endsWith('/schedule') ? '?fixture=true' : '';
    load = async () => {
      const response = await fetch(upstream, { signal: AbortSignal.timeout(8500) });
      if (!response.ok) return json({ error: 'Public feed unavailable' }, response.status === 404 ? 404 : 502);
      return new Response(response.body, { headers: {
        'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=20'
      } });
    };
  } else {
    return json({ error: 'Unknown feed' }, 404);
  }

  try {
    const cache = context && globalThis.caches?.default;
    const cacheKey = new Request(url.toString());
    const cached = cache && await cache.match(cacheKey);
    if (cached) return cached;
    const reply = await load();
    if (reply.ok && cache) context.waitUntil(cache.put(cacheKey, reply.clone()).catch(() => {}));
    return reply;
  } catch {
    return json({ error: 'Feed unavailable' }, 502);
  }
}

export default {
  fetch(request, env, context) {
    return new URL(request.url).pathname.startsWith('/feeds/')
      ? handleFeed(request, env, context) : env.ASSETS.fetch(request);
  }
};
