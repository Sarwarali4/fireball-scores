// fireball score feeds and optional API-Sports integrations.
window.FIREBALL_API = (() => {
  const CACHE_PREFIX = 'fb_api_cache_v3_';

  const FOOTBALL_BASE = '/feeds/api-sports/football';
  const BASKETBALL_BASE = '/feeds/api-sports/basketball';

  const LEAGUE_MAP = {
    // European + International Soccer
    pl: { apiId: 39, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/eng.1' },
    laliga: { apiId: 140, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/esp.1' },
    seriea: { apiId: 135, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/ita.1' },
    bundesliga: { apiId: 78, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/ger.1' },
    ligue1: { apiId: 61, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/fra.1' },
    eredivisie: { apiId: 88, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/ned.1' },
    ligaportugal: { apiId: 94, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/por.1' },
    scottish: { apiId: 179, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/sco.1' },
    superlig: { apiId: 203, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/tur.1' },
    ucl: { apiId: 2, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/uefa.champions' },
    uel: { apiId: 3, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/uefa.europa' },
    uecl: { apiId: 848, sport: 'soccer', season: 2026, fallbackSeason: 2024, espn: 'soccer/uefa.europa.conf' },
    wc: { apiId: 1, sport: 'soccer', season: 2026, fallbackSeason: 2022, espn: 'soccer/fifa.world' },
    // NBA + European Basketball
    nba: { apiId: 12, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025', espn: 'basketball/nba' },
    euroleague: { apiId: 120, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' },
    eurocup: { apiId: 121, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' },
    acb: { apiId: 117, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' },
    bbl: { apiId: 40, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' },
    lba: { apiId: 52, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' },
    bsl: { apiId: 104, sport: 'basketball', season: '2026-2027', fallbackSeason: '2024-2025' }
  };

  const API_TO_LEAGUE_ID = Object.fromEntries(
    Object.entries(LEAGUE_MAP).map(([k, v]) => [`${v.sport}:${v.apiId}`, k])
  );

  const TTL = {
    fixtures: 5 * 60 * 1000,
    standings: 30 * 60 * 1000,
    teams: 60 * 60 * 1000,
    transfers: 6 * 60 * 60 * 1000,
    matchDetailLive: 3 * 60 * 1000,
    matchDetailDone: 24 * 60 * 60 * 1000
  };

  const status = {
    enabled: true,
    lastSync: null,
    lastError: null,
    syncing: false
  };

  window.FIREBALL_DATA.matches = [];
  localStorage.removeItem('fb_api_key');
  localStorage.removeItem('fb_api_key_2');

  let configRequest;

  function useApiSports() {
    if (!configRequest) {
      configRequest = fetch('/feeds/config', { signal: AbortSignal.timeout(2000) })
        .then((response) => response.ok ? response.json() : null)
        .then((config) => config?.apiSports === true)
        .catch(() => false);
    }
    return configRequest;
  }

  function readCache(key, maxAge) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts > maxAge) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  function writeCache(key, data) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // Ignore storage quota errors
    }
  }

  async function apiFetch(base, path) {
    if (!await useApiSports()) throw new Error('API-Sports key is not configured');
    const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('API-Sports data unavailable');
    return response.json();
  }

  function dateOffsetISO(days = 0) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return localDateKey(d);
  }

  function localDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function ensureTeamInStore(teamObj) {
    const DATA = window.FIREBALL_DATA;
    const existing = DATA.teams.find((t) => t.sport === teamObj.sport && ((teamObj.apiId != null && String(t.apiId) === String(teamObj.apiId))
      || (teamObj.providerId && t.providerIds?.includes(teamObj.providerId))))
      || DATA.teams.find((t) => t.name.toLowerCase() === teamObj.name.toLowerCase() && t.sport === teamObj.sport);
    if (existing) {
      if (teamObj.logo) existing.logo = teamObj.logo;
      if (teamObj.primaryLeague) existing.leagueId = teamObj.leagueId;
      if (teamObj.apiId) existing.apiId = teamObj.apiId;
      if (teamObj.providerId && !existing.providerIds?.includes(teamObj.providerId)) {
        existing.providerIds = [...(existing.providerIds || []), teamObj.providerId];
      }
      return existing.id;
    }
    const id = `${teamObj.sport === 'soccer' ? 's' : 'b'}-${teamObj.providerId || teamObj.apiId}`;
    const shortName = (teamObj.code || teamObj.name.replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase();
    DATA.teams.push({
      id,
      apiId: teamObj.apiId,
      providerIds: teamObj.providerId ? [teamObj.providerId] : [],
      name: teamObj.name,
      shortName,
      logo: teamObj.logo || '',
      sport: teamObj.sport,
      leagueId: teamObj.leagueId || (teamObj.sport === 'soccer' ? 'pl' : 'nba'),
      primaryColor: teamObj.sport === 'soccer' ? '#009c51' : '#d94e00',
      secondaryColor: '#1e293b',
      venue: teamObj.venue || 'Arena',
      coach: 'Head Coach',
      form: ['W', 'D', 'W', 'L', 'W'],
      stats: teamObj.sport === 'soccer'
        ? { played: 0, goalsFor: 0, goalsAgainst: 0, cleanSheets: 0, possessionAvg: 50 }
        : { played: 0, ppg: 0, oppg: 0, fgPct: 0, threePtPct: 0 },
      roster: []
    });
    return id;
  }

  function fixtureWindow() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 1);
    const end = new Date(start);
    end.setDate(end.getDate() + 3);
    return { start, end };
  }

  function dateLabel(date) {
    const day = dateOffsetISO();
    const matchDay = new Date(date);
    const key = localDateKey(matchDay);
    if (key === day) return 'Today';
    if (key === dateOffsetISO(-1)) return 'Yesterday';
    if (key === dateOffsetISO(1)) return 'Tomorrow';
    return matchDay.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  const espnBase = 'https://site.api.espn.com/apis/site/v2/sports';
  const espnDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  const knownEspnLeagues = Object.fromEntries(Object.entries(LEAGUE_MAP)
    .filter(([, meta]) => meta.espn)
    .map(([id, meta]) => [meta.espn.split('/')[1], id]));
  const espnSeasonLeagues = {
    'english-premier-league': 'pl', 'spanish-laliga': 'laliga', 'italian-serie-a': 'seriea',
    'german-bundesliga': 'bundesliga', 'french-ligue-1': 'ligue1', 'dutch-eredivisie': 'eredivisie',
    'portuguese-primeira-liga': 'ligaportugal', 'scottish-premiership': 'scottish',
    'turkish-super-lig': 'superlig', 'turkish-super-lig-sper-lig': 'superlig',
    'uefa-champions-league': 'ucl', 'uefa-europa-league': 'uel',
    'uefa-conference-league': 'uecl', 'uefa-europa-conference-league': 'uecl', 'fifa-world-cup': 'wc'
  };

  async function publicJson(url, localPath) {
    if (location.protocol !== 'file:') {
      try {
        const local = await fetch(localPath, { signal: AbortSignal.timeout(9500) });
        if (local.ok && local.headers.get('content-type')?.includes('application/json')) return await local.json();
      } catch {
        // Try the public endpoint when hosted by a static development server.
      }
    }
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  function normalizeEspn(event, sport, league) {
    const game = event.competitions?.[0];
    const home = game?.competitors?.find((team) => team.homeAway === 'home');
    const away = game?.competitors?.find((team) => team.homeAway === 'away');
    if (!event.id || !home?.team || !away?.team) return null;

    const competitionName = event.league?.name || game.altGameNote?.split(',')[0];
    const seasonSlug = event.season?.slug?.replace(/^\d{4}(?:-\d{2,4})?-/, '')
      || competitionName?.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const uidLeague = event.uid?.match(/~l:([^~]+)/)?.[1];
    const leagueId = sport === 'basketball' ? 'nba'
      : knownEspnLeagues[league?.slug || event.league?.slug] || espnSeasonLeagues[seasonSlug]
        || `espn-soccer-${uidLeague || seasonSlug || 'other'}`;
    const leagueName = league?.name || competitionName
      || seasonSlug?.replace(/-/g, ' ') || 'Football';
    const type = (game.status || event.status)?.type;
    const status = type?.state === 'in' ? 'live'
      : type?.completed || type?.state === 'post' ? 'finished' : 'upcoming';
    const team = (entry) => ({
      providerId: `espn-${entry.team.id}`, name: entry.team.displayName || entry.team.name,
      code: entry.team.abbreviation, logo: entry.team.logo || entry.team.logos?.[0]?.href, score: entry.score?.value ?? entry.score?.displayValue ?? entry.score
    });
    return {
      id: `espn-${sport}-${event.id}`, sport, leagueId, leagueName,
      date: game.date || event.date, status, detail: status === 'upcoming'
        ? (game.timeValid === false || /POSTPONED|CANCEL|DELAY|SUSPEND|TBD/i.test(type?.name || '')
          ? type?.shortDetail || 'Time TBD' : '')
        : type?.shortDetail || type?.detail,
      home: team(home), away: team(away), venue: game.venue?.fullName
    };
  }

  async function loadEspnDay(path, sport, day) {
    const data = await publicJson(`${espnBase}/${path}/scoreboard?dates=${day}&limit=1000`, `/feeds/espn/${path}/${day}`);
    if (!Array.isArray(data.events)) throw new Error('Invalid ESPN scoreboard');
    return data.events.map((event) => normalizeEspn(event, sport, sport === 'basketball' ? data.leagues?.[0] : null)).filter(Boolean);
  }

  function normalizeApiFixture(row, sport) {
    const soccer = sport === 'soccer';
    const fixture = soccer ? row.fixture : row;
    if (!fixture?.id || !row.teams?.home?.name || !row.teams?.away?.name) return null;
    const code = fixture.status?.short;
    const live = soccer ? ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE'] : ['Q1', 'Q2', 'Q3', 'Q4', 'OT', 'HT', 'BT'];
    const final = soccer ? ['FT', 'AET', 'PEN', 'AWD', 'WO'] : ['FT', 'AOT'];
    const status = live.includes(code) ? 'live' : final.includes(code) ? 'finished' : 'upcoming';
    const scores = soccer ? row.goals : row.scores;
    const team = (side) => ({
      ...row.teams[side], apiId: row.teams[side].id,
      score: soccer ? scores?.[side] : scores?.[side]?.total
    });
    return {
      id: `api-${soccer ? 'f' : 'b'}-${fixture.id}`, apiId: fixture.id, sport,
      leagueId: API_TO_LEAGUE_ID[`${sport}:${row.league?.id}`] || `api-${sport}-${row.league?.id}`,
      leagueName: row.league?.name, date: fixture.date, status,
      detail: status === 'live'
        ? soccer ? (code === 'HT' ? 'HT' : fixture.status.elapsed ? `${fixture.status.elapsed}'` : code)
          : [code, fixture.status.timer].filter(Boolean).join(' ')
        : status === 'finished' ? (soccer ? code : 'Final')
          : ['PST', 'CANC', 'ABD', 'SUSP', 'TBD'].includes(code) ? fixture.status.long : '',
      home: team('home'), away: team('away'), venue: soccer ? fixture.venue?.name : row.venue
    };
  }

  async function loadApiDay(sport, date) {
    const soccer = sport === 'soccer';
    const base = soccer ? FOOTBALL_BASE : BASKETBALL_BASE;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const rows = await apiFetch(base, `${soccer ? '/fixtures' : '/games'}?date=${date}&timezone=${encodeURIComponent(timezone)}`);
    if (!Array.isArray(rows)) throw new Error('Invalid API-Sports scoreboard');
    return rows.map((row) => normalizeApiFixture(row, sport)).filter(Boolean);
  }

  const euroCompetitions = { euroleague: 'E', eurocup: 'U' };

  async function loadEuroFixtures(leagueId, window, force) {
    const competition = euroCompetitions[leagueId];
    const year = window.start.getFullYear() - (window.start.getMonth() < 6 ? 1 : 0);
    const season = `${competition}${year}`;
    const cacheKey = `euro_schedule_${season}`;
    let schedule = !force && readCache(cacheKey, TTL.fixtures);
    if (!schedule) {
      const data = await publicJson(
        `https://api-live.euroleague.net/v2/competitions/${competition}/seasons/${season}/games`,
        `/feeds/euro/${season}`
      );
      if (!Array.isArray(data.data)) throw new Error('Invalid European basketball schedule');
      schedule = data.data;
      writeCache(cacheKey, schedule);
    }

    const games = schedule.filter((game) =>
      game.utcDate && game.local?.club?.name && game.road?.club?.name && game.gameCode);
    const inWindow = games.filter((game) => withinWindow(game.utcDate, window));
    // Show the next games for the competition during a break in its schedule.
    const upcoming = games.filter((game) => !game.played && Date.parse(game.utcDate) >= +window.end)
      .map((game) => Date.parse(game.utcDate));
    const nextDay = upcoming.length ? localDateKey(new Date(Math.min(...upcoming))) : null;
    const selected = inWindow.some((game) => Date.parse(game.utcDate) > Date.now())
      ? inWindow : [...inWindow, ...games.filter((game) => Date.parse(game.utcDate) >= +window.end
        && !game.played && localDateKey(new Date(game.utcDate)) === nextDay)];

    return Promise.all(selected.map(async (game) => {
      const age = Date.now() - Date.parse(game.utcDate);
      let live;
      let liveUnavailable = false;
      if (!game.played && game.confirmedHour !== false && age >= 0 && age <= 5 * 60 * 60 * 1000) {
        const url = `https://live.euroleague.net/api/Header?gamecode=${game.gameCode}&seasoncode=${season}`;
        live = await publicJson(url, `/feeds/euro/${season}/${game.gameCode}`).catch(() => {
          liveUnavailable = true;
          return null;
        });
      }

      const status = live?.Live === true ? 'live' : game.played ? 'finished' : 'upcoming';
      const quarter = Number(live?.Quarter);
      const quarterLabel = String(live?.Quarter || '').trim();
      const period = quarter > 4 ? `OT${quarter > 5 ? quarter - 4 : ''}`
        : quarter > 0 ? `Q${quarter}` : /^(HT|HALF\s?TIME|HALF TIME)$/i.test(quarterLabel) ? 'Halftime' : '';
      const clock = live?.RemainingPartialTime;
      const team = (side, liveScore) => ({
        providerId: `euro-${side.club.code.trim()}`, name: side.club.name, code: side.club.code,
        logo: side.club.images?.crest, score: status === 'live' ? liveScore : side.score
      });
      return {
        id: `euro-${season}-${game.gameCode}`, sport: 'basketball', leagueId, date: game.utcDate,
        status, detail: status === 'live' ? [period, !period && clock === '00:00' ? '' : clock].filter(Boolean).join(' ')
          : status === 'finished' ? 'Final' : liveUnavailable ? 'Live status unavailable'
            : game.confirmedHour === false ? 'Time TBD' : '',
        home: team(game.local, live?.ScoreA), away: team(game.road, live?.ScoreB),
        venue: game.venue?.name
      };
    }));
  }

  function withinWindow(date, window) {
    const time = Date.parse(date);
    return time >= +window.start && time < +window.end;
  }

  function espnDays({ start, end }) {
    const days = new Set([espnDate.format(new Date(end - 1)).replaceAll('-', '')]);
    for (let day = new Date(start); day < end; day.setDate(day.getDate() + 1)) {
      days.add(espnDate.format(day).replaceAll('-', ''));
    }
    return [...days].sort();
  }

  function storeFixture(fixture) {
    const DATA = window.FIREBALL_DATA;
    const { sport, leagueId } = fixture;
    if (!DATA.leagues.some((league) => league.id === leagueId)) {
      DATA.leagues.push({
        id: leagueId, name: fixture.leagueName || 'Other competition', sport, fixtureOnly: true
      });
    }
    const homeTeamId = ensureTeamInStore({ ...fixture.home, sport, leagueId, venue: fixture.venue });
    const awayTeamId = ensureTeamInStore({ ...fixture.away, sport, leagueId });
    const soccer = sport === 'soccer';
    const kickTime = new Date(fixture.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const label = dateLabel(fixture.date);
    const score = (value) => value != null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : '–';
    return {
      id: fixture.id, apiId: fixture.apiId, isApi: true, fixtureFeed: true,
      sport, leagueId, status: fixture.status, startTime: Date.parse(fixture.date),
      time: fixture.status === 'live' ? 'LIVE' : fixture.status === 'finished' ? 'FINAL' : kickTime,
      dateLabel: label, periodLabel: fixture.detail || (fixture.status === 'live' ? 'In progress'
        : fixture.status === 'finished' ? 'Final' : `${label} • ${kickTime}`),
      homeTeamId, awayTeamId, homeScore: score(fixture.home.score), awayScore: score(fixture.away.score),
      venue: fixture.venue || (soccer ? 'Stadium' : 'Arena'),
      minute: Number(fixture.detail?.match(/^(\d+)'/)?.[1]) || 0,
      events: [], stats: soccer
        ? { possession: [null, null], shots: [null, null], shotsOnTarget: [null, null], passes: [null, null], corners: [null, null] }
        : { fgPct: [null, null], threePtPct: [null, null], rebounds: [null, null], assists: [null, null], turnovers: [null, null] },
      lineups: { homeFormation: '', awayFormation: '', home: [], away: [] }
    };
  }

  const fixtureRequests = new Map();
  const fixtureSnapshots = new Map();
  const providerSnapshots = new Map();
  const liveRefresh = 60 * 1000;

  async function loadDateFeed(sport, window) {
    const path = sport === 'soccer' ? 'soccer/all' : 'basketball/nba';
    const parts = await Promise.allSettled(espnDays(window).map((day) =>
      loadEspnDay(path, sport, day)));
    if (parts.every((part) => part.status === 'rejected')) throw new Error(`ESPN ${sport} scoreboard unavailable`);
    return {
      rows: parts.flatMap((part) => part.status === 'fulfilled' ? part.value : [])
        .filter((fixture) => withinWindow(fixture.date, window)),
      partial: parts.some((part) => part.status === 'rejected')
    };
  }

  async function loadConfiguredFixtures(sport, window, force) {
    const key = `all_dates_v3_${sport}_${dateOffsetISO()}_${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
    const cached = !force && readCache(key, TTL.fixtures);
    if (cached) return cached;
    const parts = await Promise.allSettled([-1, 0, 1].map((day) => loadApiDay(sport, dateOffsetISO(day))));
    if (parts.some((part) => part.status === 'rejected')) throw new Error(`API-Sports ${sport} unavailable`);
    const rows = parts.flatMap((part) => part.value).filter((fixture) => withinWindow(fixture.date, window));
    writeCache(key, rows);
    return rows;
  }

  async function updateFixtures(sport, force) {
    const range = fixtureWindow();
    const hasKey = await useApiSports();
    const providers = sport === 'soccer'
      ? [['Football', async () => {
          return hasKey ? { rows: await loadConfiguredFixtures(sport, range, force) }
            : loadDateFeed(sport, range);
        }]]
      : [['NBA', () => loadDateFeed(sport, range)],
         ['EuroLeague', async () => ({ rows: await loadEuroFixtures('euroleague', range, force) })],
         ['EuroCup', async () => ({ rows: await loadEuroFixtures('eurocup', range, force) })]];

    if (sport === 'basketball' && hasKey) {
      providers.push(['Domestic basketball', async () => ({
        rows: (await loadConfiguredFixtures(sport, range, force))
          .filter((fixture) => fixture.leagueId !== 'nba' && !euroCompetitions[fixture.leagueId])
      })]);
    }

    const results = await Promise.allSettled(providers.map(([, load]) => load()));
    if (!status.enabled) return false;
    const warnings = [];
    const fixtures = results.flatMap((result, index) => {
      const provider = providers[index][0];
      if (result.status === 'fulfilled' && !result.value.partial) {
        providerSnapshots.set(provider, result.value.rows);
        return result.value.rows;
      }
      warnings.push(provider);
      const cached = (providerSnapshots.get(provider) || []).filter((fixture) => withinWindow(fixture.date, range));
      return result.status === 'fulfilled' ? [...cached, ...result.value.rows] : cached;
    });
    status.lastError = warnings.length ? `Some fixtures could not refresh (${warnings.join(', ')}).` : null;
    if (results.some((result) => result.status === 'fulfilled')) status.lastSync = Date.now();

    const DATA = window.FIREBALL_DATA;
    const mapped = [...new Map(fixtures.map((fixture) => [fixture.id, fixture])).values()].map(storeFixture);
    const previous = new Map(DATA.matches.map((match) => [match.id, match]));
    const order = { live: 0, upcoming: 1, finished: 2 };
    mapped.sort((a, b) => order[a.status] - order[b.status]
      || (a.status === 'finished' ? b.startTime - a.startTime : a.startTime - b.startTime));
    mapped.forEach((match, index) => {
      const old = previous.get(match.id);
      if (old?.events.length || old?.lineups.home.length || old?.stats?.possession?.[0] != null
          || old?.stats?.fgPct?.[0] != null) {
        match.events = old.events;
        match.stats = old.stats;
        match.lineups = old.lineups;
      }
      match.featured = index === 0;
    });
    DATA.matches = DATA.matches.filter((match) => match.sport !== sport || (match.isApi && !match.fixtureFeed));
    const byId = new Map(DATA.matches.map((match) => [match.id, match]));
    mapped.forEach((match) => byId.set(match.id, match));
    DATA.matches = [...byId.values()];
    return true;
  }

  async function syncFixtures(sport, force = false) {
    if (!status.enabled) return false;
    const active = fixtureRequests.get(sport);
    if (active) return active;
    if (!force && Date.now() - (fixtureSnapshots.get(sport) || 0) < liveRefresh) return false;
    fixtureSnapshots.set(sport, Date.now());
    status.syncing = true;
    const request = updateFixtures(sport, force);
    fixtureRequests.set(sport, request);
    try {
      return await request;
    } finally {
      fixtureRequests.delete(sport);
      status.syncing = fixtureRequests.size > 0;
    }
  }

  // --- Fetch Current-Season Standings (2026-27 via ESPN Public API, fallback API-Sports) ---
  async function fetchEspnStandings(leagueId, meta) {
    if (!meta.espn) return [];
    const json = await publicJson(
      `https://site.api.espn.com/apis/v2/sports/${meta.espn}/standings`,
      `/feeds/espn/${meta.espn}/standings`
    );
    const children = json.children || [];
    const entries = children.flatMap((c) => c.standings?.entries || []);
    if (!entries.length) return [];

    const statVal = (stats, names) => {
      const found = (stats || []).find((s) => names.includes(s.name) || names.includes(s.shortDisplayName));
      return found ? found.displayValue : '0';
    };

    if (meta.sport === 'soccer') {
      const mapped = entries.map((e, i) => {
        const teamName = e.team?.displayName || e.team?.name || 'Team';
        const logo = e.team?.logos?.[0]?.href || '';
        const teamId = ensureTeamInStore({
          providerId: `espn-${e.team?.id || i}`,
          name: teamName,
          code: e.team?.abbreviation,
          logo,
          sport: 'soccer',
          leagueId,
          primaryLeague: !['ucl', 'uel', 'uecl', 'wc'].includes(leagueId)
        });
        const p = Number(statVal(e.stats, ['gamesPlayed', 'GP'])) || 0;
        const w = Number(statVal(e.stats, ['wins', 'W'])) || 0;
        const d = Number(statVal(e.stats, ['ties', 'draws', 'D'])) || 0;
        const l = Number(statVal(e.stats, ['losses', 'L'])) || 0;
        const gd = statVal(e.stats, ['pointDifferential', 'GD']);
        const pts = Number(statVal(e.stats, ['points', 'P'])) || 0;
        const rank = Number(statVal(e.stats, ['rank'])) || i + 1;
        return { pos: rank, teamId, name: teamName, p, w, d, l, gd: String(gd), pts };
      });
      mapped.sort((a, b) => b.pts - a.pts || (parseInt(b.gd, 10) || 0) - (parseInt(a.gd, 10) || 0));
      return mapped.map((r, idx) => ({ ...r, pos: idx + 1 }));
    } else {
      const mapped = entries.map((e, i) => {
        const teamName = e.team?.displayName || e.team?.name || 'Team';
        const logo = e.team?.logos?.[0]?.href || '';
        const teamId = ensureTeamInStore({
          providerId: `espn-${e.team?.id || i}`,
          name: teamName,
          code: e.team?.abbreviation,
          logo,
          sport: 'basketball',
          leagueId,
          primaryLeague: !['ucl', 'uel', 'uecl', 'wc'].includes(leagueId)
        });
        const w = Number(statVal(e.stats, ['wins', 'W'])) || 0;
        const l = Number(statVal(e.stats, ['losses', 'L'])) || 0;
        const pct = statVal(e.stats, ['winPercent', 'PCT']);
        const streak = statVal(e.stats, ['streak', 'STRK']);
        return { pos: i + 1, teamId, name: teamName, w, l, pct: String(pct), streak: String(streak) };
      });
      mapped.sort((a, b) => parseFloat(b.pct) - parseFloat(a.pct) || b.w - a.w);
      return mapped.map((r, idx) => ({ ...r, pos: idx + 1 }));
    }
  }

  const loadedStandings = new Map();

  async function syncStandings(leagueId, force = false) {
    if (!status.enabled) return false;
    const meta = LEAGUE_MAP[leagueId];
    if (!meta) return false;

    const loadedAt = loadedStandings.get(leagueId);
    if (!force && loadedAt && Date.now() - loadedAt < TTL.standings) return false;
    let rows;
    status.syncing = true;
    try {
      // 1) Try 2026-27 live standings from ESPN first (free, no quota cost)
      rows = await fetchEspnStandings(leagueId, meta).catch(() => []);

      // 2) Fallback to API-Sports (2024 season on Free plan) for leagues ESPN doesn't cover
      if (!rows.length) {
        if (meta.sport === 'soccer') {
          const res = await apiFetch(FOOTBALL_BASE, `/standings?league=${meta.apiId}&season=${meta.fallbackSeason}`);
          const table = res?.[0]?.league?.standings?.[0] || [];
          rows = table.map((item) => {
            const teamId = ensureTeamInStore({
              apiId: item.team.id,
              name: item.team.name,
              logo: item.team.logo,
              sport: 'soccer',
              leagueId
            });
            const gdNum = item.goalsDiff ?? 0;
            return {
              pos: item.rank,
              teamId,
              name: item.team.name,
              p: item.all?.played ?? 0,
              w: item.all?.win ?? 0,
              d: item.all?.draw ?? 0,
              l: item.all?.lose ?? 0,
              gd: gdNum > 0 ? `+${gdNum}` : String(gdNum),
              pts: item.points ?? 0
            };
          });
        } else {
          const res = await apiFetch(BASKETBALL_BASE, `/standings?league=${meta.apiId}&season=${meta.fallbackSeason}`);
          const table = Array.isArray(res?.[0]) ? res[0] : res || [];
          rows = table.slice(0, 20).map((item) => {
            const teamId = ensureTeamInStore({
              apiId: item.team.id,
              name: item.team.name,
              logo: item.team.logo,
              sport: 'basketball',
              leagueId
            });
            const w = item.games?.win?.total ?? 0;
            const l = item.games?.lose?.total ?? 0;
            const pct = item.games?.win?.percentage || (w + l ? (w / (w + l)).toFixed(3).replace(/^0/, '') : '.000');
            return {
              pos: item.position,
              teamId,
              name: item.team.name,
              w,
              l,
              pct: String(pct),
              streak: item.form ? item.form.slice(-1) : '-'
            };
          });
        }
      }
      if (rows.length) {
        status.lastSync = Date.now();
        status.lastError = null;
      }
    } catch (err) {
      status.lastError = err.message;
      status.syncing = false;
      return false;
    }
    status.syncing = false;

    if (Array.isArray(rows) && rows.length) {
      window.FIREBALL_DATA.standings[leagueId] = rows;
      loadedStandings.set(leagueId, Date.now());
      return true;
    }
    return false;
  }

  async function loadEspnMatch(matchId, force) {
    const [, sport, id] = /^espn-(soccer|basketball)-(\d+)$/.exec(matchId);
    const DATA = window.FIREBALL_DATA;
    const current = DATA.matches.find((match) => match.id === matchId);
    const cacheKey = `summary_${matchId}`;
    const cached = !force && readCache(cacheKey, TTL.matchDetailDone);
    const completed = cached?.header?.competitions?.[0]?.status?.type?.completed;
    const path = `${sport}/${sport === 'soccer' ? 'all' : 'nba'}`;
    const data = (current?.status !== 'live' && completed && cached)
      || (!force && readCache(cacheKey, 45 * 1000))
      || await publicJson(`${espnBase}/${path}/summary?event=${id}`, `/feeds/espn/${path}/matches/${id}`);
    if (!data.header?.competitions?.length) return false;
    if (data !== cached) writeCache(cacheKey, data);

    const fixture = normalizeEspn(data.header, sport, data.header.league);
    if (!fixture?.date) return false;
    fixture.venue = data.gameInfo?.venue?.fullName || current?.venue || fixture.venue;
    const fetched = storeFixture(fixture);
    const match = DATA.matches.find((item) => item.id === matchId);
    const detail = match || { ...fetched, fixtureFeed: false, teamFeed: true };
    if (!match) DATA.matches.push(detail);

    const soccer = sport === 'soccer';
    const game = data.header.competitions[0];
    const sides = ['home', 'away'];
    const club = (side) => game.competitors?.find((competitor) => competitor.homeAway === side);
    if (!match || detail.status !== 'finished' || fetched.status === 'finished') {
      for (const key of ['status', 'time', 'periodLabel', 'homeScore', 'awayScore', 'venue']) {
        detail[key] = fetched[key];
      }
    }

    const statNames = soccer
      ? { possession: 'possessionPct', shots: 'totalShots', shotsOnTarget: 'shotsOnTarget', passes: 'totalPasses', corners: 'wonCorners' }
      : { fgPct: 'fieldGoalPct', threePtPct: 'threePointFieldGoalPct', rebounds: 'totalRebounds', assists: 'assists', turnovers: 'turnovers' };
    if (soccer || detail.status !== 'upcoming') {
      const statsBySide = sides.map((side) => data.boxscore?.teams?.find((entry) =>
        entry.homeAway === side || String(entry.team?.id) === String(club(side)?.id))?.statistics || []);
      for (const [key, name] of Object.entries(statNames)) {
        detail.stats[key] = statsBySide.map((stats) => {
          const value = stats.find((stat) => stat.name === name)?.displayValue;
          const number = Number.parseFloat(value);
          return Number.isFinite(number) ? number : null;
        });
      }
    }

    for (const side of sides) {
      const teamId = String(club(side)?.team?.id);
      const squad = data.rosters?.find((entry) => entry.homeAway === side || String(entry.team?.id) === teamId);
      const players = soccer ? squad?.roster : data.boxscore?.players
        ?.find((entry) => String(entry.team?.id) === teamId)?.statistics?.[0]?.athletes;
      detail.lineups[`${side}Formation`] = squad?.formation || '';
      detail.lineups[side] = (players || []).filter((player) => player.starter && player.athlete)
        .map((player) => ({
          name: player.athlete.displayName || player.athlete.fullName,
          num: player.jersey ?? player.athlete.jersey,
          position: player.position?.abbreviation || player.athlete.position?.abbreviation
        }));
    }

    detail.events = (soccer ? data.keyEvents || [] : (data.plays || []).slice(-30)).map((event) => {
      const description = event.type?.text || '';
      const type = /own.?goal|goal scored|^goal$/i.test(description) ? 'goal'
        : /red card/i.test(description) ? 'card-red'
          : /yellow card/i.test(description) ? 'card-yellow'
            : /substitution/i.test(description) ? 'sub' : '';
      return {
        clock: soccer ? event.clock?.displayValue
          : [event.period?.displayValue || (event.period?.number ? `Q${event.period.number}` : ''), event.clock?.displayValue].filter(Boolean).join(' '),
        type, player: description, detail: event.text || event.shortText || ''
      };
    });
    return true;
  }

  async function loadEuroMatch(matchId, force) {
    const [, season, game] = /^euro-([EU]\d{4})-(\d+)$/.exec(matchId);
    const match = window.FIREBALL_DATA.matches.find((item) => item.id === matchId);
    if (!match) return false;
    const cacheKey = `euro_detail_${matchId}`;
    const ttl = match.status === 'finished' ? TTL.matchDetailDone : 45 * 1000;
    let detail = !force && readCache(cacheKey, ttl);
    if (!detail) {
      const path = `/feeds/euro/${season}/${game}`;
      const [box, playByPlay] = await Promise.all([
        publicJson(`https://api-live.euroleague.net/v2/competitions/${season[0]}/seasons/${season}/games/${game}/stats`, `${path}/stats`).catch(() => null),
        publicJson(`https://live.euroleague.net/api/PlayByPlay?gamecode=${game}&seasoncode=${season}`, `${path}/plays`).catch(() => null)
      ]);
      if (!box && !playByPlay) return false;
      detail = { box, playByPlay };
      if (box && playByPlay) writeCache(cacheKey, detail);
    }

    if (detail.box) {
      const sides = [detail.box.local, detail.box.road];
      const pct = (made, attempts) => Number.isFinite(made) && attempts > 0 ? Math.round(1000 * made / attempts) / 10 : null;
      const stat = (name) => sides.map((side) => side?.total?.[name] ?? null);
      match.stats = {
        fgPct: sides.map((side) => pct(side?.total?.fieldGoalsMadeTotal, side?.total?.fieldGoalsAttemptedTotal)),
        threePtPct: sides.map((side) => pct(side?.total?.fieldGoalsMade3, side?.total?.fieldGoalsAttempted3)),
        rebounds: stat('totalRebounds'), assists: stat('assistances'), turnovers: stat('turnovers')
      };
      for (const [index, side] of ['home', 'away'].entries()) {
        match.lineups[side] = (sides[index]?.players || []).filter(({ stats }) => stats?.startFive === true)
          .map(({ player, stats }) => ({
            name: [player?.person?.passportName, player?.person?.passportSurname].filter(Boolean).join(' ')
              || player?.person?.name || 'Player',
            num: stats.dorsal ?? player?.dorsal, position: player?.positionName
          }));
      }
    }

    if (detail.playByPlay) {
      const periods = ['FirstQuarter', 'SecondQuarter', 'ThirdQuarter', 'ForthQuarter', 'ExtraTime'];
      match.events = periods.flatMap((period, index) => (detail.playByPlay[period] || []).map((play) => ({
        clock: [index < 4 ? `Q${index + 1}` : 'OT', play.MARKERTIME].filter(Boolean).join(' '),
        player: play.PLAYER?.trim() || '', detail: play.PLAYINFO || ''
      }))).filter((event) => event.detail).slice(-30);
    }
    return true;
  }

  // --- Fetch Match Detail (Events, Stats, Lineups) ---
  async function syncMatchDetail(matchId, force = false) {
    if (/^espn-(soccer|basketball)-\d+$/.test(matchId)) {
      return loadEspnMatch(matchId, force).catch(() => false);
    }
    if (/^euro-[EU]\d{4}-\d+$/.test(matchId)) {
      return loadEuroMatch(matchId, force).catch(() => false);
    }
    const match = window.FIREBALL_DATA.matches.find((m) => m.id === matchId);
    if (!match?.apiId || !status.enabled) return false;

    const ttl = match.status === 'finished' ? TTL.matchDetailDone : TTL.matchDetailLive;
    const cacheKey = `match_${match.id}`;
    let detail = !force ? readCache(cacheKey, ttl) : null;

    if (!detail) {
      status.syncing = true;
      try {
        if (match.sport === 'soccer') {
          const [events, stats, lineups] = await Promise.all([
            apiFetch(FOOTBALL_BASE, `/fixtures/events?fixture=${match.apiId}`).catch(() => []),
            apiFetch(FOOTBALL_BASE, `/fixtures/statistics?fixture=${match.apiId}`).catch(() => []),
            apiFetch(FOOTBALL_BASE, `/fixtures/lineups?fixture=${match.apiId}`).catch(() => [])
          ]);
          detail = { events, stats, lineups };
        } else {
          const stats = await apiFetch(BASKETBALL_BASE, `/games/statistics/teams?id=${match.apiId}`).catch(() => []);
          detail = { stats };
        }
        writeCache(cacheKey, detail);
      } catch (err) {
        status.lastError = err.message;
        status.syncing = false;
        return false;
      }
      status.syncing = false;
    }

    if (match.sport === 'soccer' && detail) {
      if (Array.isArray(detail.events)) {
        match.events = detail.events.map((ev) => ({
          minute: ev.time?.elapsed || 0,
          type: ev.type === 'Goal' ? 'goal' : ev.type === 'Card' ? 'card-yellow' : 'sub',
          team: 'home',
          player: ev.player?.name || 'Player',
          detail: ev.detail || ev.type
        }));
      }
      if (Array.isArray(detail.stats) && detail.stats.length >= 2) {
        const getStat = (idx, name) => {
          const s = detail.stats[idx]?.statistics?.find((x) => x.type === name)?.value;
          const value = Number.parseFloat(s);
          return Number.isFinite(value) ? value : null;
        };
        match.stats = {
          possession: [getStat(0, 'Ball Possession'), getStat(1, 'Ball Possession')],
          shots: [getStat(0, 'Total Shots'), getStat(1, 'Total Shots')],
          shotsOnTarget: [getStat(0, 'Shots on Goal'), getStat(1, 'Shots on Goal')],
          passes: [getStat(0, 'Total passes'), getStat(1, 'Total passes')],
          corners: [getStat(0, 'Corner Kicks'), getStat(1, 'Corner Kicks')]
        };
      }
      if (Array.isArray(detail.lineups) && detail.lineups.length >= 2) {
        const teams = window.FIREBALL_DATA.teams;
        const side = (id) => detail.lineups.find((entry) => String(entry.team?.id) === String(teams.find((team) => team.id === id)?.apiId));
        const home = side(match.homeTeamId);
        const away = side(match.awayTeamId);
        const starters = (entry) => (entry?.startXI || []).filter((item) => item.player?.name)
          .map(({ player }) => ({ name: player.name, num: player.number, position: player.pos }));
        match.lineups = {
          homeFormation: home?.formation || '', awayFormation: away?.formation || '',
          home: starters(home), away: starters(away)
        };
      }
    }
    return true;
  }

  // --- Fetch Team Roster (Lazy per Team) ---
  async function syncTeamRoster(teamId, force = false) {
    const team = window.FIREBALL_DATA.teams.find((t) => t.id === teamId);
    if (!team || !team.apiId || !status.enabled) return false;
    if (team.providerRoster && !force) return false;

    const cacheKey = `roster_${team.sport}_${team.apiId}`;
    let players = !force ? readCache(cacheKey, TTL.teams) : null;

    if (!players) {
      status.syncing = true;
      try {
        const meta = LEAGUE_MAP[team.leagueId] || (team.sport === 'soccer' ? LEAGUE_MAP.pl : LEAGUE_MAP.nba);
        if (team.sport === 'soccer') {
          let res;
          try {
            res = await apiFetch(FOOTBALL_BASE, `/players?team=${team.apiId}&season=${meta.season}`);
          } catch {
            res = await apiFetch(FOOTBALL_BASE, `/players?team=${team.apiId}&season=${meta.fallbackSeason}`);
          }
          players = res.slice(0, 9).map((p) => {
            const st = p.statistics?.[0] || {};
            return {
              id: `api-p-${p.player.id}`,
              name: p.player.name,
              number: st.games?.number || '-',
              position: (st.games?.position || 'MF').slice(0, 2).toUpperCase(),
              nationality: (p.player.nationality || 'INT').slice(0, 3).toUpperCase(),
              goals: st.goals?.total ?? 0,
              assists: st.goals?.assists ?? 0,
              cleanSheets: st.goals?.conceded === 0 ? 1 : 0
            };
          });
        } else {
          let res;
          try {
            res = await apiFetch(BASKETBALL_BASE, `/players?team=${team.apiId}&season=${meta.season}`);
          } catch {
            res = await apiFetch(BASKETBALL_BASE, `/players?team=${team.apiId}&season=${meta.fallbackSeason}`);
          }
          players = res.slice(0, 9).map((p) => ({
            id: `api-bp-${p.id}`,
            name: p.name,
            number: p.number || '-',
            position: p.position || 'G',
            nationality: (p.country || 'USA').slice(0, 3).toUpperCase(),
            ppg: '-',
            rpg: '-',
            apg: '-'
          }));
        }
        if (players.length) writeCache(cacheKey, players);
      } catch (err) {
        status.lastError = err.message;
        status.syncing = false;
        return false;
      }
      status.syncing = false;
    }

    if (Array.isArray(players) && players.length) {
      team.roster = players;
      team.providerRoster = players;
      return true;
    }
    return false;
  }

  // --- Fetch Soccer Transfers (Lazy) ---
  async function syncTransfers(force = false) {
    if (!status.enabled) return false;
    const cacheKey = 'transfers_top';
    let items = !force ? readCache(cacheKey, TTL.transfers) : null;

    if (!items) {
      status.syncing = true;
      try {
        // Fetch transfers for Arsenal (42) or Real Madrid (541) as live feed sample
        const res = await apiFetch(FOOTBALL_BASE, `/transfers?team=42`);
        items = res.slice(0, 10).map((r, i) => {
          const latest = r.transfers?.[0] || {};
          return {
            id: `api-t-${i}`,
            player: r.player?.name || 'Player',
            position: 'FW',
            age: '-',
            fromClub: latest.teams?.out?.name || 'Previous Club',
            fromColor: '#64748b',
            toClub: latest.teams?.in?.name || 'New Club',
            toColor: '#00e676',
            fee: latest.type || 'Undisclosed',
            status: 'Confirmed',
            date: latest.date || 'Recent'
          };
        });
        if (items.length) writeCache(cacheKey, items);
      } catch (err) {
        status.lastError = err.message;
        status.syncing = false;
        return false;
      }
      status.syncing = false;
    }

    if (Array.isArray(items) && items.length) {
      window.FIREBALL_DATA.transfers = items;
      return true;
    }
    return false;
  }

  // --- Fetch Next & Old Matches for a Specific Team (Lazy per Team) ---
  async function syncTeamMatches(teamId, force = false) {
    const team = window.FIREBALL_DATA.teams.find((t) => t.id === teamId);
    if (!team || !status.enabled) return false;

    const cacheKey = `team_matches_${team.sport}_${team.id}`;
    let rows = !force ? readCache(cacheKey, TTL.standings) : null;

    if (!rows) {
      status.syncing = true;
      try {
        // Resolve apiId if this is a static team without apiId yet
        if (!team.apiId) {
          const base = team.sport === 'soccer' ? FOOTBALL_BASE : BASKETBALL_BASE;
          const found = await apiFetch(base, `/teams?search=${encodeURIComponent(team.name)}`).catch(() => []);
          const first = found?.[0];
          const resolvedId = team.sport === 'soccer' ? first?.team?.id : first?.id;
          const resolvedLogo = team.sport === 'soccer' ? first?.team?.logo : first?.logo;
          if (resolvedId) {
            team.apiId = resolvedId;
            if (resolvedLogo && !team.logo) team.logo = resolvedLogo;
          }
        }

        if (!team.apiId) {
          status.syncing = false;
          return false;
        }

        if (team.sport === 'soccer') {
          const [nextRows, lastRows] = await Promise.all([
            apiFetch(FOOTBALL_BASE, `/fixtures?team=${team.apiId}&next=5`).catch(() => []),
            apiFetch(FOOTBALL_BASE, `/fixtures?team=${team.apiId}&last=5`).catch(() => [])
          ]);
          rows = [...nextRows, ...lastRows];
        } else {
          const meta = LEAGUE_MAP[team.leagueId] || LEAGUE_MAP.nba;
          let g = await apiFetch(BASKETBALL_BASE, `/games?team=${team.apiId}&season=${meta.season}`).catch(() => []);
          if (!g.length) {
            g = await apiFetch(BASKETBALL_BASE, `/games?team=${team.apiId}&season=${meta.fallbackSeason}`).catch(() => []);
          }
          rows = g.slice(-10);
        }

        if (rows.length) writeCache(cacheKey, rows);
      } catch (err) {
        status.lastError = err.message;
        status.syncing = false;
        return false;
      }
      status.syncing = false;
    }

    if (!Array.isArray(rows) || !rows.length) return false;
    const DATA = window.FIREBALL_DATA;
    const existingIds = new Set(DATA.matches.map((m) => m.id));

    rows.forEach((r) => {
      if (team.sport === 'soccer') {
        const id = `api-f-${r.fixture.id}`;
        if (existingIds.has(id)) return;
        existingIds.add(id);
        const leagueId = API_TO_LEAGUE_ID[`soccer:${r.league?.id}`] || team.leagueId || 'pl';
        const shortSt = r.fixture?.status?.short || 'NS';
        const isLive = ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'LIVE'].includes(shortSt);
        const isDone = ['FT', 'AET', 'PEN'].includes(shortSt);
        const mStatus = isLive ? 'live' : isDone ? 'finished' : 'upcoming';
        const dt = r.fixture?.date ? new Date(r.fixture.date) : null;
        const label = dt ? `${dt.toLocaleDateString([], { month: 'short', day: 'numeric' })} • ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'TBD';

        const homeTeamId = ensureTeamInStore({
          apiId: r.teams.home.id,
          name: r.teams.home.name,
          logo: r.teams.home.logo,
          sport: 'soccer',
          leagueId,
          venue: r.fixture?.venue?.name
        });
        const awayTeamId = ensureTeamInStore({
          apiId: r.teams.away.id,
          name: r.teams.away.name,
          logo: r.teams.away.logo,
          sport: 'soccer',
          leagueId
        });

        DATA.matches.push({
          id,
          apiId: r.fixture.id,
          isApi: true,
          teamFeed: true,
          sport: 'soccer',
          leagueId,
          leagueNameOverride: r.league?.name,
          status: mStatus,
          startTime: dt?.getTime(),
          dateLabel: dt ? dt.toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Match',
          time: isLive ? 'LIVE' : isDone ? 'FT' : label,
          minute: r.fixture?.status?.elapsed || 0,
          periodLabel: isLive ? `${r.fixture?.status?.elapsed || 1}'` : isDone ? `${dt ? dt.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' • ' : ''}${shortSt}` : label,
          homeTeamId,
          awayTeamId,
          homeScore: r.goals?.home ?? 0,
          awayScore: r.goals?.away ?? 0,
          venue: r.fixture?.venue?.name || 'Stadium',
          featured: false,
          events: [],
          stats: { possession: [50, 50], shots: [0, 0], shotsOnTarget: [0, 0], passes: [0, 0], corners: [0, 0] },
          lineups: { homeFormation: '4-3-3', awayFormation: '4-3-3', home: [], away: [] }
        });
      } else {
        const id = `api-b-${r.id}`;
        if (existingIds.has(id)) return;
        existingIds.add(id);
        const leagueId = API_TO_LEAGUE_ID[`basketball:${r.league?.id}`] || team.leagueId || 'nba';
        const shortSt = r.status?.short || 'NS';
        const isLive = ['Q1', 'Q2', 'Q3', 'Q4', 'OT', 'HT', 'BT'].includes(shortSt);
        const isDone = ['FT', 'AOT'].includes(shortSt);
        const mStatus = isLive ? 'live' : isDone ? 'finished' : 'upcoming';
        const dt = r.date ? new Date(r.date) : null;
        const label = dt ? `${dt.toLocaleDateString([], { month: 'short', day: 'numeric' })} • ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'TBD';

        const homeTeamId = ensureTeamInStore({
          apiId: r.teams.home.id,
          name: r.teams.home.name,
          logo: r.teams.home.logo,
          sport: 'basketball',
          leagueId,
          venue: r.venue
        });
        const awayTeamId = ensureTeamInStore({
          apiId: r.teams.away.id,
          name: r.teams.away.name,
          logo: r.teams.away.logo,
          sport: 'basketball',
          leagueId
        });

        DATA.matches.push({
          id,
          apiId: r.id,
          isApi: true,
          teamFeed: true,
          sport: 'basketball',
          leagueId,
          leagueNameOverride: r.league?.name,
          status: mStatus,
          startTime: dt?.getTime(),
          dateLabel: dt ? dt.toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Game',
          time: isLive ? 'LIVE' : isDone ? 'FINAL' : label,
          minute: isLive ? 24 : isDone ? 48 : 0,
          periodLabel: isLive ? `${shortSt} ${r.status?.timer || ''}`.trim() : isDone ? `${dt ? dt.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' • ' : ''}FINAL` : label,
          homeTeamId,
          awayTeamId,
          homeScore: r.scores?.home?.total ?? 0,
          awayScore: r.scores?.away?.total ?? 0,
          venue: r.venue || 'Arena',
          featured: false,
          events: [],
          stats: { fgPct: [0, 0], threePtPct: [0, 0], rebounds: [0, 0], assists: [0, 0], turnovers: [0, 0] },
          lineups: { homeFormation: 'Starters', awayFormation: 'Starters', home: [], away: [] }
        });
      }
    });
    return true;
  }

  async function loadTeamFeed(path, ttl, force) {
    const key = `profile:${path}`;
    const cached = !force && readCache(key, ttl);
    if (cached) return cached;
    const data = await publicJson(`${espnBase}/${path}`, `/feeds/espn/${path}`);
    writeCache(key, data);
    return data;
  }

  async function syncTeamProfile(teamId, force = false) {
    const DATA = window.FIREBALL_DATA;
    const team = DATA.teams.find((item) => item.id === teamId);
    if (!team) return false;
    const espnId = team.providerIds?.find((id) => /^espn-\d+$/.test(id))?.slice(5);
    const competition = LEAGUE_MAP[team.leagueId]?.espn;
    if (!espnId || (team.sport === 'basketball' && team.leagueId !== 'nba')) {
      if (!await useApiSports()) return false;
      const schedule = await syncTeamMatches(teamId, force);
      return await syncTeamRoster(teamId, force) || schedule;
    }

    const base = team.sport === 'soccer' ? 'soccer/all' : 'basketball/nba';
    const schedulePath = `${base}/teams/${espnId}/schedule`;
    const rosterPath = `${competition || base}/teams/${espnId}/roster`;
    const [results, upcoming, roster] = await Promise.all([
      loadTeamFeed(schedulePath, TTL.standings, force).catch(() => null),
      loadTeamFeed(`${schedulePath}?fixture=true`, TTL.standings, force).catch(() => null),
      loadTeamFeed(rosterPath, TTL.teams, force).catch(() => null)
    ]);

    const rows = [...(results?.events || []), ...(upcoming?.events || [])]
      .map((event) => normalizeEspn(event, team.sport)).filter((match) => match && Number.isFinite(Date.parse(match.date)));
    const unique = [...new Map(rows.map((row) => [row.id, row])).values()];
    const recent = unique.filter((row) => row.status === 'finished')
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5);
    const next = unique.filter((row) => row.status !== 'finished')
      .sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).slice(0, 5);
    const existing = new Map(DATA.matches.map((match) => [match.id, match]));
    for (const row of [...recent, ...next]) {
      if (!existing.get(row.id)?.fixtureFeed) {
        existing.set(row.id, { ...storeFixture(row), fixtureFeed: false, teamFeed: true });
      }
    }
    DATA.matches = [...existing.values()];
    if (Array.isArray(roster?.athletes)) {
      team.providerRoster = roster.athletes.flatMap((entry) => entry.items || [entry])
        .filter((player) => player.displayName)
        .map((player) => ({
          name: player.displayName, position: player.position?.displayName || player.position?.name,
          nationality: player.citizenship, number: player.jersey
        }));
    }
    if (typeof roster?.coach === 'string') team.providerCoach = roster.coach;
    return Boolean(results || upcoming || roster);
  }

  return {
    status,
    syncFixtures,
    syncStandings,
    syncMatchDetail,
    loadedStandings,
    syncTeamProfile,
    syncTransfers
  };
})();
