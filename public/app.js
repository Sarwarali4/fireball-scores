/**
 * fireball — Single-Page Application Controller
 * ---------------------------------------------------------------------------
 * Handles:
 *  - Hash routing (#home, #scores, #standings, #news, #teams, #match/:id, #transfers, #about)
 *  - Global Soccer/Basketball toggle (site-wide accent & content)
 *  - Dark/Light mode toggle & Favorite Team persistence (localStorage)
 *  - Live scoreboards and team profiles
 *  - Global search across teams, players, and news
 */

(() => {
  const DATA = window.FIREBALL_DATA;

  // --- Persistent State ---
  const state = {
    sport: localStorage.getItem('fb_sport') || 'soccer',
    theme: localStorage.getItem('fb_theme') || 'dark',
    favoriteTeamId: localStorage.getItem('fb_fav_team') || 'ars',
    scoresStatus: 'all',
    scoresLeague: 'all',
    homeScheduleTab: 'all',
    standingsLeague: null,
    selectedTeamId: null,
    newsFilter: 'all',
    transferFilter: 'all'
  };

  // --- DOM References ---
  const $root = document.documentElement;
  const $main = document.getElementById('app-main');
  const $ticker = document.getElementById('ticker-track');
  const $searchInput = document.getElementById('global-search');
  const $searchResults = document.getElementById('search-results');
  const $themeToggle = document.getElementById('theme-toggle');
  const $themeIcon = document.getElementById('theme-icon');
  const $favBtn = document.getElementById('fav-team-btn');
  const $favLabel = document.getElementById('fav-team-label');
  const $menuToggle = document.getElementById('menu-toggle');
  const $mobileDrawer = document.getElementById('mobile-drawer');
  const $modal = document.getElementById('app-modal');
  const $modalTitle = document.getElementById('modal-title');
  const $modalBody = document.getElementById('modal-body');
  const $modalClose = document.getElementById('modal-close');
  const $toast = document.getElementById('app-toast');

  // --- Helpers ---
  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const getTeam = (id) => DATA.teams.find((t) => t.id === id);
  const getLeague = (id) => DATA.leagues.find((l) => l.id === id);
  const getSportLeagues = (sport = state.sport) => DATA.leagues.filter((l) => l.sport === sport && !l.fixtureOnly);

  function showToast(msg) {
    $toast.textContent = msg;
    $toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      $toast.hidden = true;
    }, 2600);
  }

  function renderCrest(team, size = 38) {
    if (!team) return '';
    const img = team.logo
      ? `<img src="${escapeHTML(team.logo)}" alt="${escapeHTML(team.name)} logo" loading="lazy" onerror="this.remove()" />`
      : '';
    return `
      <span class="team-crest" style="--crest-size:${size}px;background:linear-gradient(135deg,${team.primaryColor},${team.secondaryColor})" aria-hidden="true">
        ${escapeHTML(team.shortName)}
        ${img}
      </span>
    `;
  }

  function renderStandingCrest(row) {
    const team = getTeam(row.teamId);
    if (team) return renderCrest(team, 28);
    const short = row.name.slice(0, 3).toUpperCase();
    return `<span class="team-crest" style="--crest-size:28px;background:linear-gradient(135deg,#334155,#1e293b)" aria-hidden="true">${escapeHTML(short)}</span>`;
  }

  function renderArticleArt(article) {
    const isSoccer = article.sport === 'soccer';
    const c1 = isSoccer ? '#00e676' : '#ff6b1a';
    const c2 = isSoccer ? '#063d24' : '#3d1905';
    return `
      <div class="news-art" role="img" aria-label="${escapeHTML(article.category)} — ${escapeHTML(article.headline)}">
        <svg viewBox="0 0 400 225" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="g-${article.id}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${c2}"/>
              <stop offset="100%" stop-color="#0b101b"/>
            </linearGradient>
          </defs>
          <rect width="400" height="225" fill="url(#g-${article.id})"/>
          <circle cx="320" cy="60" r="90" fill="${c1}" fill-opacity="0.16"/>
          <circle cx="95" cy="180" r="65" fill="${c1}" fill-opacity="0.1"/>
          ${
            isSoccer
              ? `<rect x="24" y="24" width="352" height="177" rx="10" fill="none" stroke="${c1}" stroke-opacity="0.35" stroke-width="2"/>
                 <line x1="200" y1="24" x2="200" y2="201" stroke="${c1}" stroke-opacity="0.35" stroke-width="2"/>
                 <circle cx="200" cy="112" r="34" fill="none" stroke="${c1}" stroke-opacity="0.45" stroke-width="2"/>`
              : `<rect x="24" y="24" width="352" height="177" rx="10" fill="none" stroke="${c1}" stroke-opacity="0.35" stroke-width="2"/>
                 <path d="M24 65 Q120 112 24 160" fill="none" stroke="${c1}" stroke-opacity="0.45" stroke-width="2"/>
                 <circle cx="200" cy="112" r="30" fill="none" stroke="${c1}" stroke-opacity="0.45" stroke-width="2"/>`
          }
          <text x="36" y="190" fill="#ffffff" fill-opacity="0.85" font-family="Outfit, sans-serif" font-weight="800" font-size="16">${escapeHTML(article.category.toUpperCase())}</text>
        </svg>
      </div>
    `;
  }

  // --- Theme & Sport Sync ---
  function applyTheme(theme) {
    state.theme = theme;
    localStorage.setItem('fb_theme', theme);
    $root.setAttribute('data-theme', theme);
    $themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function applySport(sport, rerender = true) {
    state.sport = sport;
    localStorage.setItem('fb_sport', sport);
    $root.setAttribute('data-sport', sport);

    document.querySelectorAll('[data-sport-switch]').forEach((btn) => {
      const active = btn.dataset.sportSwitch === sport;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Ensure standings/scores/team defaults stay valid for the selected sport
    const sportLeagues = getSportLeagues(sport);
    if (!sportLeagues.some((l) => l.id === state.standingsLeague)) {
      state.standingsLeague = sportLeagues[0].id;
    }
    if (state.scoresLeague !== 'all' && !DATA.leagues.some((l) => l.id === state.scoresLeague && l.sport === sport)) {
      state.scoresLeague = 'all';
    }
    const sportTeams = DATA.teams.filter((t) => t.sport === sport);
    if (!sportTeams.some((t) => t.id === state.selectedTeamId)) {
      state.selectedTeamId = sportTeams[0].id;
    }

    renderTicker();
    if (rerender) renderRoute();
  }

  function updateFavButton() {
    const team = getTeam(state.favoriteTeamId);
    if (team) {
      $favLabel.textContent = team.shortName;
      $favBtn.classList.add('has-fav');
    } else {
      $favLabel.textContent = 'Fav Team';
      $favBtn.classList.remove('has-fav');
    }
  }

  // --- Live Ticker & Simulation ---
  function renderTicker() {
    if (!$ticker) return;
    let tickerMatches = DATA.matches.filter((m) => !m.teamFeed && m.status === 'live');
    if (!tickerMatches.length) {
      tickerMatches = DATA.matches.filter((m) => !m.teamFeed && m.status === 'upcoming').slice(0, 8);
    }
    // Put current sport matches first
    tickerMatches.sort((a, b) => (a.sport === state.sport ? -1 : 1) - (b.sport === state.sport ? -1 : 1));
    $ticker.innerHTML = tickerMatches
      .map((m) => {
        const home = getTeam(m.homeTeamId);
        const away = getTeam(m.awayTeamId);
        const icon = m.sport === 'soccer' ? '⚽' : '🏀';
        const scoreTxt = m.status === 'upcoming' ? 'vs' : `${m.homeScore} - ${m.awayScore}`;
        return `
          <a href="#match/${m.id}" class="ticker-item" aria-label="${escapeHTML(home.name)} vs ${escapeHTML(away.name)} ${escapeHTML(m.periodLabel)}">
            <span aria-hidden="true">${icon}</span>
            <span>${escapeHTML(home.shortName)}</span>
            <span class="ticker-score">${scoreTxt}</span>
            <span>${escapeHTML(away.shortName)}</span>
            <span class="ticker-min">${escapeHTML(m.periodLabel)}</span>
          </a>
        `;
      })
      .join('');
  }

  function renderMatchCard(m) {
    const home = getTeam(m.homeTeamId);
    const away = getTeam(m.awayTeamId);
    const league = getLeague(m.leagueId);
    const leagueName = m.leagueNameOverride || (league ? league.name : 'League');
    const isLive = m.status === 'live';
    const isUpcoming = m.status === 'upcoming';
    const homeLead = !isUpcoming && m.homeScore > m.awayScore;
    const awayLead = !isUpcoming && m.awayScore > m.homeScore;

    return `
      <article
        class="card card-interactive match-card ${isLive ? 'is-live' : isUpcoming ? 'is-upcoming' : ''}"
        tabindex="0"
        role="button"
        aria-label="${escapeHTML(home.name)} vs ${escapeHTML(away.name)} — view match details"
        data-nav="#match/${m.id}"
      >
        <div class="match-meta">
          <span>${escapeHTML(leagueName)}</span>
          <span class="tag ${isLive ? 'tag-live' : ''}">${isLive ? `● ${escapeHTML(m.periodLabel)}` : escapeHTML(m.periodLabel)}</span>
        </div>
        <div class="match-teams">
          <div class="match-row">
            <div class="match-team-info team-link" role="button" tabindex="0" data-open-team="${home.id}" aria-label="Open ${escapeHTML(home.name)} team details">
              ${renderCrest(home, 32)}
              <span>${escapeHTML(home.name)}</span>
            </div>
            <span class="match-score ${homeLead ? 'leading' : ''}">${isUpcoming ? '-' : m.homeScore}</span>
          </div>
          <div class="match-row">
            <div class="match-team-info team-link" role="button" tabindex="0" data-open-team="${away.id}" aria-label="Open ${escapeHTML(away.name)} team details">
              ${renderCrest(away, 32)}
              <span>${escapeHTML(away.name)}</span>
            </div>
            <span class="match-score ${awayLead ? 'leading' : ''}">${isUpcoming ? '-' : m.awayScore}</span>
          </div>
        </div>
        <div class="match-footer">
          <span>${escapeHTML(m.venue)}</span>
          <span>Match Center &rarr;</span>
        </div>
      </article>
    `;
  }

  // --- PAGE 1: HOME ---
  function renderHome() {
    const sportMatches = DATA.matches.filter((m) => m.sport === state.sport && !m.teamFeed);
    const featured = sportMatches.find((m) => m.status === 'live') || sportMatches.find((m) => m.featured) || sportMatches[0];
    if (!featured) {
      return `<div class="card"><h1 class="section-title">No ${state.sport === 'soccer' ? 'football matches' : 'basketball games'} loaded</h1><p class="section-sub"><a href="#scores">Check Scores &amp; Fixtures</a> for feed status.</p></div>`;
    }
    const home = getTeam(featured.homeTeamId);
    const away = getTeam(featured.awayTeamId);
    const league = getLeague(featured.leagueId);
    const leagueName = featured.leagueNameOverride || (league ? league.name : 'League');
    const sideMatches = sportMatches.filter((m) => m.id !== featured.id).slice(0, 2);
    const isFeaturedLive = featured.status === 'live';
    const isFeaturedUpcoming = featured.status === 'upcoming';

    let homeSchedule;
    if (state.homeScheduleTab === 'all') {
      const order = { live: 0, upcoming: 1, finished: 2 };
      homeSchedule = sportMatches.slice().sort((a, b) => order[a.status] - order[b.status]);
    } else {
      homeSchedule = sportMatches.filter((m) => m.status === state.homeScheduleTab);
    }

    return `
      <section class="hero-grid" aria-label="Featured match and live action">
        <div class="hero-card ${isFeaturedLive ? 'is-live' : ''}">
          <div class="hero-kicker">
            <span class="tag">${escapeHTML(leagueName)}</span>
            <span class="tag ${isFeaturedLive ? 'tag-live' : ''}">
              ${isFeaturedLive ? `● LIVE ${escapeHTML(featured.periodLabel)}` : escapeHTML(featured.periodLabel)}
            </span>
          </div>
          <div>
            <h1 class="hero-title">${escapeHTML(home.name)} vs ${escapeHTML(away.name)}</h1>
            <p class="section-sub">${escapeHTML(featured.venue)} &bull; ${isFeaturedLive ? 'Live Action' : isFeaturedUpcoming ? 'Upcoming Spotlight' : 'Final Result'}</p>
          </div>
          <div class="hero-scoreboard">
            <div class="hero-team team-link" role="button" tabindex="0" data-open-team="${home.id}" aria-label="Open ${escapeHTML(home.name)} team details">
              ${renderCrest(home, 56)}
              <div>
                <div class="hero-team-name">${escapeHTML(home.name)}</div>
                <div class="section-sub">Home</div>
              </div>
            </div>
            <div class="hero-score-box">
              ${
                isFeaturedUpcoming
                  ? `<div class="hero-vs">VS</div><div class="hero-minute upcoming">${escapeHTML(featured.periodLabel)}</div>`
                  : `<div class="hero-score">${featured.homeScore} : ${featured.awayScore}</div><div class="hero-minute ${isFeaturedLive ? '' : 'upcoming'}">${escapeHTML(featured.periodLabel)}</div>`
              }
            </div>
            <div class="hero-team away team-link" role="button" tabindex="0" data-open-team="${away.id}" aria-label="Open ${escapeHTML(away.name)} team details">
              ${renderCrest(away, 56)}
              <div>
                <div class="hero-team-name">${escapeHTML(away.name)}</div>
                <div class="section-sub">Away</div>
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;">
            <div class="sport-toggle" role="group" aria-label="Switch hero sport">
              <button type="button" class="sport-btn ${state.sport === 'soccer' ? 'active' : ''}" data-sport-switch="soccer">⚽ Soccer</button>
              <button type="button" class="sport-btn ${state.sport === 'basketball' ? 'active' : ''}" data-sport-switch="basketball">🏀 Basketball</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="#scores" class="btn btn-secondary">All Fixtures</a>
              <a href="#match/${featured.id}" class="btn btn-primary">Match Center &rarr;</a>
            </div>
          </div>
        </div>

        <div class="hero-side">
          ${sideMatches.map(renderMatchCard).join('')}
        </div>
      </section>

      <section style="margin-bottom:34px;" aria-label="Live and upcoming games">
        <div class="section-head">
          <div>
            <h2 class="section-title">Live &amp; Upcoming ${state.sport === 'soccer' ? 'Matches' : 'Games'}</h2>
            <p class="section-sub">Live scores, recent results, and upcoming games.</p>
          </div>
          <div class="pill-tabs" style="margin:0;" role="tablist" aria-label="Home schedule filter">
            ${[
              ['all', 'All'],
              ['live', '● Live'],
              ['upcoming', 'Upcoming'],
              ['finished', 'Results']
            ]
              .map(([v, l]) => `<button type="button" class="pill-tab ${state.homeScheduleTab === v ? 'active' : ''}" data-home-tab="${v}">${l}</button>`)
              .join('')}
          </div>
        </div>
        ${
          homeSchedule.length
            ? `<div class="grid-3">${homeSchedule.map(renderMatchCard).join('')}</div>`
            : `<div class="card"><p class="section-sub">No ${escapeHTML(state.homeScheduleTab)} games right now. Check <a href="#scores" style="color:var(--accent);text-decoration:underline;">Scores &amp; Fixtures</a> or switch tabs.</p></div>`
        }
      </section>
    `;
  }

  // --- PAGE 2: SCORES & FIXTURES ---
  function renderScores() {
    const sportMatches = DATA.matches.filter((match) => match.sport === state.sport && !match.teamFeed);
    const activeLeagueIds = new Set(sportMatches.map((match) => match.leagueId));
    const leagues = DATA.leagues.filter((league) => activeLeagueIds.has(league.id))
      .sort((a, b) => a.name.localeCompare(b.name));
    const priority = state.sport === 'soccer' ? ['pl', 'laliga', 'ucl', 'seriea', 'bundesliga', 'ligue1']
      : ['nba', 'euroleague', 'eurocup'];
    const featured = [...priority.map((id) => leagues.find((league) => league.id === id)).filter(Boolean),
      ...leagues.filter((league) => !priority.includes(league.id))].slice(0, state.sport === 'soccer' ? 5 : 3);
    const more = leagues.filter((league) => !featured.includes(league));
    const selected = activeLeagueIds.has(state.scoresLeague) ? state.scoresLeague : 'all';
    const leagueMatches = sportMatches.filter((match) => selected === 'all' || match.leagueId === selected);
    const order = { live: 0, upcoming: 1, finished: 2 };
    const filtered = leagueMatches
      .filter((match) => state.scoresStatus === 'all' || match.status === state.scoresStatus)
      .sort((a, b) => order[a.status] - order[b.status]);
    const counts = {
      all: leagueMatches.length,
      live: leagueMatches.filter((m) => m.status === 'live').length,
      upcoming: leagueMatches.filter((m) => m.status === 'upcoming').length,
      finished: leagueMatches.filter((m) => m.status === 'finished').length
    };

    return `
      <div class="section-head">
        <div>
          <h1 class="section-title">Scores &amp; Fixtures</h1>
          <p class="section-sub">Live scores, recent results, and upcoming ${state.sport === 'soccer' ? 'matches' : 'games'}.</p>
        </div>
      </div>

      <div class="pill-tabs" role="tablist" aria-label="Match status filter">
        ${[
          ['all', `All Games (${counts.all})`],
          ['live', `● Live Now (${counts.live})`],
          ['upcoming', `Upcoming (${counts.upcoming})`],
          ['finished', `Results (${counts.finished})`]
        ]
          .map(
            ([val, lbl]) =>
              `<button type="button" class="pill-tab ${state.scoresStatus === val ? 'active' : ''}" data-score-status="${val}">${lbl}</button>`
          )
          .join('')}
      </div>

      <div class="score-league-filter" role="group" aria-label="Competition">
        ${[{ id: 'all', name: 'All Leagues' }, ...featured].map((league) => `
          <button type="button" class="pill-tab ${selected === league.id ? 'active' : ''}"
            data-score-league="${escapeHTML(league.id)}" aria-pressed="${selected === league.id}">
            ${escapeHTML(league.name)}
          </button>
        `).join('')}
        ${more.length ? `
          <select id="score-league" aria-label="More competitions">
            <option value="">More leagues</option>
            ${more.map((league) => `
              <option value="${escapeHTML(league.id)}" ${selected === league.id ? 'selected' : ''}>
                ${escapeHTML(league.name)}
              </option>
            `).join('')}
          </select>
        ` : ''}
      </div>
      ${API?.status.enabled && API.status.lastError
        ? `<p class="section-sub" role="status">${escapeHTML(API.status.lastError)}
          ${location.protocol === 'file:' ? 'Start the app with Start-Fireball.cmd to load live scores.' : ''}</p>` : ''}

      ${
        filtered.length
          ? `<div class="grid-3">${filtered.map(renderMatchCard).join('')}</div>`
          : `<div class="card"><p class="section-sub">No fixtures match this filter right now. Try selecting "All Leagues" or "All Games".</p></div>`
      }
    `;
  }

  // --- PAGE 3: STANDINGS ---
  function renderStandingTeam(row, isFavorite) {
    const contents = `${renderStandingCrest(row)}<span>${escapeHTML(row.name)}</span>
      ${isFavorite ? '<span class="fav-star" title="Highlighted Team">★</span>' : ''}`;
    return getTeam(row.teamId)
      ? `<a class="team-cell team-link" href="#teams/${encodeURIComponent(row.teamId)}">${contents}</a>`
      : `<div class="team-cell">${contents}</div>`;
  }

  function renderStandingsTable(leagueId, highlightTeamId) {
    const rows = DATA.standings[leagueId] || [];
    const league = getLeague(leagueId);
    const isSoccer = (league ? league.sport : state.sport) === 'soccer';
    if (!rows.length) {
      return `<div class="card"><p class="section-sub">Standings for this competition are syncing or unavailable.</p></div>`;
    }
    return `
      <div class="table-wrap">
        <table class="standings-table">
          <thead>
            ${
              isSoccer
                ? `<tr><th>#</th><th>Team</th><th class="num">P</th><th class="num">W</th><th class="num">D</th><th class="num">L</th><th class="num">GD</th><th class="num">Pts</th></tr>`
                : `<tr><th>#</th><th>Team</th><th class="num">W</th><th class="num">L</th><th class="num">Win %</th><th class="num">Streak</th></tr>`
            }
          </thead>
          <tbody>
            ${rows
              .map((r) => {
                const isFav = r.teamId === highlightTeamId || r.teamId === state.favoriteTeamId;
                return isSoccer
                  ? `<tr class="${isFav ? 'fav-row' : ''}">
                      <td>${r.pos}</td>
                      <td>${renderStandingTeam(r, isFav)}</td>
                      <td class="num">${r.p}</td>
                      <td class="num">${r.w}</td>
                      <td class="num">${r.d}</td>
                      <td class="num">${r.l}</td>
                      <td class="num">${escapeHTML(r.gd)}</td>
                      <td class="num"><strong>${r.pts}</strong></td>
                    </tr>`
                  : `<tr class="${isFav ? 'fav-row' : ''}">
                      <td>${r.pos}</td>
                      <td>${renderStandingTeam(r, isFav)}</td>
                      <td class="num">${r.w}</td>
                      <td class="num">${r.l}</td>
                      <td class="num"><strong>${escapeHTML(r.pct)}</strong></td>
                      <td class="num">${escapeHTML(r.streak)}</td>
                    </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderStandings() {
    const leagues = getSportLeagues();
    const activeId = leagues.some((l) => l.id === state.standingsLeague) ? state.standingsLeague : leagues[0].id;
    const favTeam = getTeam(state.favoriteTeamId);

    return `
      <div class="section-head">
        <div>
          <h1 class="section-title">League Standings</h1>
          <p class="section-sub">
            ${favTeam ? `Your favorite team (${escapeHTML(favTeam.name)}) is highlighted when present.` : 'Select a favorite team in the header to highlight them.'}
          </p>
        </div>
      </div>

      <div class="pill-tabs" role="tablist" aria-label="Competition standings">
        ${leagues
          .map(
            (l) =>
              `<button type="button" class="pill-tab ${activeId === l.id ? 'active' : ''}" data-standing-league="${l.id}">${escapeHTML(l.name)}</button>`
          )
          .join('')}
      </div>

      ${renderStandingsTable(activeId, state.favoriteTeamId)}
    `;
  }

  // --- PAGE 4: NEWS ---
  function renderNews() {
    const items = DATA.news.filter((n) => state.newsFilter === 'all' || n.sport === state.newsFilter);
    const featured = items[0];
    const rest = items.slice(1);

    return `
      <div class="section-head">
        <div>
          <h1 class="section-title">Sports Newsroom</h1>
          <p class="section-sub">In-depth stories, match reports, and analysis.</p>
        </div>
        <div class="pill-tabs" style="margin:0;">
          ${[
            ['all', 'All'],
            ['soccer', '⚽ Soccer'],
            ['basketball', '🏀 Basketball']
          ]
            .map(([v, l]) => `<button type="button" class="pill-tab ${state.newsFilter === v ? 'active' : ''}" data-news-filter="${v}">${l}</button>`)
            .join('')}
        </div>
      </div>

      ${
        featured
          ? `<article class="card card-interactive featured-news" tabindex="0" role="button" data-article-id="${featured.id}">
              ${renderArticleArt(featured)}
              <div>
                <span class="tag">${escapeHTML(featured.category)} &bull; Featured</span>
                <h3>${escapeHTML(featured.headline)}</h3>
                <p class="section-sub">${escapeHTML(featured.summary)}</p>
                <div class="news-meta">
                  <span>${escapeHTML(featured.timePosted)}</span>
                  <span>${escapeHTML(featured.readTime)} &bull; Read full story &rarr;</span>
                </div>
              </div>
            </article>`
          : ''
      }

      <div class="grid-3">
        ${rest
          .map(
            (n) => `
            <article class="card card-interactive news-card" tabindex="0" role="button" data-article-id="${n.id}">
              <div>
                ${renderArticleArt(n)}
                <span class="tag">${escapeHTML(n.category)}</span>
                <h3>${escapeHTML(n.headline)}</h3>
                <p>${escapeHTML(n.summary)}</p>
              </div>
              <div class="news-meta">
                <span>${escapeHTML(n.timePosted)}</span>
                <span>${escapeHTML(n.readTime)}</span>
              </div>
            </article>
          `
          )
          .join('')}
      </div>
    `;
  }

  // --- PAGE 5: TEAMS & PLAYERS ---
  function renderTeamProfile(teamId) {
    const activeTeam = getTeam(teamId);
    if (!activeTeam) return '<div class="card"><a class="btn btn-secondary" href="#standings">← View Standings</a></div>';
    const teamMatches = activeTeam
      ? DATA.matches.filter((match) => match.homeTeamId === activeTeam.id || match.awayTeamId === activeTeam.id)
      : [];
    const nextList = teamMatches.filter((match) => match.status !== 'finished')
      .sort((a, b) => (a.status === 'live' ? 0 : 1) - (b.status === 'live' ? 0 : 1) || a.startTime - b.startTime);
    const oldList = teamMatches.filter((match) => match.status === 'finished')
      .sort((a, b) => b.startTime - a.startTime);
    const nextMatch = nextList[0];
    const form = oldList.filter((match) => Number.isFinite(match.homeScore) && Number.isFinite(match.awayScore))
      .slice(0, 5).map((match) => {
        const margin = (match.homeScore - match.awayScore) * (match.homeTeamId === activeTeam.id ? 1 : -1);
        return margin > 0 ? 'W' : margin < 0 ? 'L' : 'D';
      });
    const roster = activeTeam?.providerRoster || [];
    const isFav = activeTeam && state.favoriteTeamId === activeTeam.id;

    return `
      <div class="section-head">
        <a class="btn btn-secondary" href="#standings">← Back to Standings</a>
      </div>
          <div class="card" style="margin-bottom:22px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
              <div style="display:flex;align-items:center;gap:14px;">
                ${renderCrest(activeTeam, 58)}
                <div>
                  <h2 style="margin:0;font-family:var(--font-display);font-size:1.6rem;">${escapeHTML(activeTeam.name)}</h2>
                  <p class="section-sub">${escapeHTML(getLeague(activeTeam.leagueId)?.name || '')}${activeTeam.providerCoach ? ` &bull; Coach: ${escapeHTML(activeTeam.providerCoach)}` : ''}</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                <div>
                  <div class="stat-lbl" style="margin-bottom:4px;">Recent Form</div>
                  <div class="form-badges">
                    ${form.map((result) => `<span class="form-badge form-${result}">${result}</span>`).join('') || 'Unavailable'}
                  </div>
                </div>
                <button type="button" class="btn ${isFav ? 'btn-primary' : 'btn-secondary'}" data-toggle-fav="${activeTeam.id}">
                  ${isFav ? '★ Favorited' : '☆ Set Favorite'}
                </button>
              </div>
            </div>

            ${
              nextMatch
                ? `<div style="margin-top:14px;padding:10px 14px;border-radius:12px;background:var(--surface-2);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                    <span><strong>Next Match:</strong> ${escapeHTML(getTeam(nextMatch.homeTeamId).name)} vs ${escapeHTML(getTeam(nextMatch.awayTeamId).name)} (${escapeHTML(nextMatch.dateLabel)} ${escapeHTML(nextMatch.periodLabel)})</span>
                    <a href="#match/${nextMatch.id}" class="tag">Match Center &rarr;</a>
                  </div>`
                : ''
            }
          </div>

          <h2 class="section-title" style="margin:26px 0 12px;">Next &amp; Live Matches</h2>
          ${
            (() => {
              const leagueObj = getLeague(activeTeam.leagueId);
              return `
                ${
                  nextList.length
                    ? `<div class="grid-3" style="margin-bottom:26px;">${nextList.map(renderMatchCard).join('')}</div>`
                    : `<div class="card" style="margin-bottom:26px;"><p class="section-sub">No upcoming fixtures loaded yet for ${escapeHTML(activeTeam.name)}.</p></div>`
                }

                <h2 class="section-title" style="margin:0 0 12px;">Recent / Old Matches</h2>
                ${
                  oldList.length
                    ? `<div class="grid-3" style="margin-bottom:26px;">${oldList.map(renderMatchCard).join('')}</div>`
                    : `<div class="card" style="margin-bottom:26px;"><p class="section-sub">No recent results loaded yet for ${escapeHTML(activeTeam.name)}.</p></div>`
                }

                <h2 class="section-title" style="margin:0 0 12px;">${escapeHTML(leagueObj ? leagueObj.name : 'League')} Standings</h2>
                <div style="margin-bottom:28px;">
                  ${API?.loadedStandings.has(activeTeam.leagueId)
                    ? renderStandingsTable(activeTeam.leagueId, activeTeam.id)
                    : '<div class="card"><p class="section-sub">Standings unavailable.</p></div>'}
                </div>
              `;
            })()
          }

          <h2 class="section-title" style="margin-bottom:14px;">Squad</h2>
          ${roster.length ? `<div class="grid-3">
            ${roster.map((player) => `
              <article class="card player-card">
                <div class="player-head">
                  <div>
                    <span class="tag">${[player.position, player.nationality].filter(Boolean).map(escapeHTML).join(' &bull; ')}</span>
                    <h3 style="margin:6px 0 0;font-family:var(--font-display);">${escapeHTML(player.name)}</h3>
                  </div>
                  ${player.number != null ? `<span class="player-num">#${escapeHTML(player.number)}</span>` : ''}
                </div>
              </article>
            `).join('')}
          </div>` : '<div class="card"><p class="section-sub">Squad data unavailable.</p></div>'}
    `;
  }

  // --- PAGE 6: MATCH DETAIL ---
  function renderStartingLineups(match, home, away) {
    const lineup = match.lineups;
    if (!lineup.home.length && !lineup.away.length) {
      return '<p class="section-sub">Starting lineups are unavailable from the feed.</p>';
    }
    return `<div class="starting-lineups">
      ${[['home', home], ['away', away]].map(([side, team]) => `
        <section>
          <h3 class="lineup-team">${renderCrest(team, 24)} ${escapeHTML(team.name)}
            ${lineup[`${side}Formation`] ? `<span class="tag">${escapeHTML(lineup[`${side}Formation`])}</span>` : ''}
          </h3>
          ${lineup[side].length ? `<ul>
            ${lineup[side].map((player) => `<li>
              <span class="lineup-number">${escapeHTML(player.num ?? '–')}</span>
              <span>${escapeHTML(player.name)}</span>
              ${player.position ? `<small>${escapeHTML(player.position)}</small>` : ''}
            </li>`).join('')}
          </ul>` : '<p class="section-sub">Starting lineup unavailable.</p>'}
        </section>
      `).join('')}
    </div>`;
  }

  function renderMatchDetail(matchId) {
    const match = DATA.matches.find((m) => m.id === matchId);
    if (!match) return '<div class="card"><h1 class="section-title">Match unavailable</h1><p class="section-sub"><a href="#scores">View Scores &amp; Fixtures</a></p></div>';
    const home = getTeam(match.homeTeamId);
    const away = getTeam(match.awayTeamId);
    const league = getLeague(match.leagueId);
    const isSoccer = match.sport === 'soccer';

    const statRows = isSoccer
      ? [
          ['Possession (%)', match.stats.possession[0], match.stats.possession[1]],
          ['Total Shots', match.stats.shots[0], match.stats.shots[1]],
          ['Shots on Target', match.stats.shotsOnTarget[0], match.stats.shotsOnTarget[1]],
          ['Passes', match.stats.passes[0], match.stats.passes[1]],
          ['Corners', match.stats.corners[0], match.stats.corners[1]]
        ]
      : [
          ['Field Goal %', match.stats.fgPct[0], match.stats.fgPct[1]],
          ['3-Point %', match.stats.threePtPct[0], match.stats.threePtPct[1]],
          ['Rebounds', match.stats.rebounds[0], match.stats.rebounds[1]],
          ['Assists', match.stats.assists[0], match.stats.assists[1]],
          ['Turnovers', match.stats.turnovers[0], match.stats.turnovers[1]]
        ];

    const iconForEvent = (type) => {
      if (type === 'goal') return '⚽';
      if (type === 'card-yellow') return '🟨';
      if (type === 'sub') return '🔄';
      if (type === 'score') return '🏀';
      return '⏱️';
    };

    return `
      <div style="margin-bottom:14px;">
        <a href="#scores" class="btn btn-secondary">&larr; Back to Scores</a>
      </div>

      <section class="card match-hero-detail">
        <div style="display:flex;justify-content:center;gap:10px;margin-bottom:12px;">
          <span class="tag">${escapeHTML(league.name)}</span>
          <span class="tag ${match.status === 'live' ? 'tag-live' : ''}">${escapeHTML(match.periodLabel)}</span>
        </div>
        <div class="hero-scoreboard" style="margin-bottom:10px;">
          <div class="hero-team team-link" role="button" tabindex="0" data-open-team="${home.id}" aria-label="Open ${escapeHTML(home.name)} team details">
            ${renderCrest(home, 54)}
            <div>
              <div class="hero-team-name">${escapeHTML(home.name)}</div>
              <div class="section-sub">${escapeHTML(match.lineups.homeFormation)}</div>
            </div>
          </div>
          <div class="hero-score-box">
            ${
              match.status === 'upcoming'
                ? `<div class="hero-vs">VS</div><div class="section-sub" style="margin-top:4px;">${escapeHTML(match.venue)}</div>`
                : `<div class="hero-score">${match.homeScore} : ${match.awayScore}</div><div class="section-sub">${escapeHTML(match.venue)}</div>`
            }
          </div>
          <div class="hero-team away team-link" role="button" tabindex="0" data-open-team="${away.id}" aria-label="Open ${escapeHTML(away.name)} team details">
            ${renderCrest(away, 54)}
            <div>
              <div class="hero-team-name">${escapeHTML(away.name)}</div>
              <div class="section-sub">${escapeHTML(match.lineups.awayFormation)}</div>
            </div>
          </div>
        </div>
      </section>

      <div class="match-detail-grid">
        <section class="card">
          <h2 class="section-title" style="font-size:1.2rem;margin-bottom:12px;">
            ${isSoccer ? 'Starting Lineups' : 'Starting Five'}
          </h2>
          ${renderStartingLineups(match, home, away)}

          <h2 class="section-title" style="font-size:1.2rem;margin:22px 0 12px;">Team Stat Comparison</h2>
          <div class="stat-compare-list">
            ${statRows
              .map(([label, hVal, aVal]) => {
                if (hVal == null || aVal == null) {
                  return `<div class="stat-compare-head"><span>–</span><span>${label}</span><span>–</span></div>`;
                }
                const total = hVal + aVal || 1;
                const hPct = Math.round((hVal / total) * 100);
                return `
                  <div>
                    <div class="stat-compare-head">
                      <span>${hVal}</span>
                      <span style="color:var(--text-muted);font-weight:600;">${label}</span>
                      <span>${aVal}</span>
                    </div>
                    <div class="stat-bar-track">
                      <div class="stat-bar-home" style="width:${hPct}%"></div>
                      <div class="stat-bar-away" style="width:${100 - hPct}%"></div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="card">
          <h2 class="section-title" style="font-size:1.2rem;margin-bottom:12px;">Event Timeline</h2>
          ${
            match.events.length
              ? `<div class="timeline">
                  ${match.events
                    .slice()
                    .reverse()
                    .map(
                      (ev) => `
                      <div class="timeline-item">
                        <span class="timeline-min">${escapeHTML(ev.clock || (ev.minute != null ? `${ev.minute}'` : ''))}</span>
                        <span aria-hidden="true">${ev.type ? iconForEvent(ev.type) : ''}</span>
                        <div>
                          <strong>${escapeHTML(ev.player)}</strong>
                          <div class="section-sub" style="margin:2px 0 0;">${escapeHTML(ev.detail)}</div>
                        </div>
                      </div>
                    `
                    )
                    .join('')}
                </div>`
              : `<p class="section-sub">No match events are available from the feed.</p>`
          }
        </section>
      </div>
    `;
  }

  // --- PAGE 7: TRANSFERS ---
  function renderTransfers() {
    const list = DATA.transfers.filter((t) => state.transferFilter === 'all' || t.status === state.transferFilter);
    return `
      <div class="section-head">
        <div>
          <h1 class="section-title">Soccer Transfer Center</h1>
          <p class="section-sub">Confirmed deals, advanced talks, and verified market rumors.</p>
        </div>
        <div class="pill-tabs" style="margin:0;">
          ${['all', 'Confirmed', 'Advanced', 'Rumor']
            .map((s) => `<button type="button" class="pill-tab ${state.transferFilter === s ? 'active' : ''}" data-transfer-filter="${s}">${s === 'all' ? 'All Deals' : s}</button>`)
            .join('')}
        </div>
      </div>

      <div style="display:grid;gap:12px;">
        ${list
          .map(
            (t) => `
            <article class="card transfer-row">
              <div>
                <span class="tag">${escapeHTML(t.position)} &bull; Age ${t.age}</span>
                <h2 style="margin:6px 0 0;font-family:var(--font-display);font-size:1.2rem;">${escapeHTML(t.player)}</h2>
              </div>
              <div class="transfer-clubs">
                <span style="color:${t.fromColor};">●</span>
                <span>${escapeHTML(t.fromClub)}</span>
                <span style="color:var(--accent);">&rarr;</span>
                <span style="color:${t.toColor};">●</span>
                <span>${escapeHTML(t.toClub)}</span>
              </div>
              <div class="transfer-fee">${escapeHTML(t.fee)}</div>
              <div style="text-align:right;">
                <span class="tag">${escapeHTML(t.status)}</span>
                <div class="section-sub" style="font-size:0.78rem;">${escapeHTML(t.date)}</div>
              </div>
            </article>
          `
          )
          .join('')}
      </div>
    `;
  }

  // --- PAGE 8: ABOUT / CONTACT ---
  function renderAbout() {
    return `
      <div class="section-head">
        <div>
          <h1 class="section-title">About fireball</h1>
          <p class="section-sub">Built for fans who live for stoppage-time winners and fourth-quarter runs.</p>
        </div>
      </div>

      <div class="grid-2">
        <section class="card">
          <h2 class="section-title" style="font-size:1.25rem;">Our Mission</h2>
          <p class="section-sub" style="margin-top:10px;">
            <strong>fireball</strong> brings together global soccer and premier basketball in one fast, distraction-free hub.
            Switch sports in one click to transform the entire interface, track your favorite club in live standings, and dive into match-day analytics.
          </p>
          <p class="section-sub" style="margin-top:10px;">
            Under the hood, our clean JSON data layer is ready to connect directly to live providers like API-Football and balldontlie.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
            <a href="#scores" class="btn btn-primary">Explore Live Scores</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">GitHub</a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">X / Twitter</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Instagram</a>
          </div>
        </section>

        <section class="card">
          <h2 class="section-title" style="font-size:1.25rem;">Daily Matchday Briefing</h2>
          <p class="section-sub" style="margin-top:8px;">
            Get morning fixtures, transfer alerts, and key NBA &amp; Champions League storylines straight to your inbox.
          </p>
          <form id="newsletter-form" class="newsletter-form">
            <label for="newsletter-email" class="sr-only">Email address</label>
            <input id="newsletter-email" type="email" required placeholder="you@example.com" />
            <button type="submit" class="btn btn-primary">Subscribe</button>
          </form>
          <p id="newsletter-msg" class="section-sub" style="margin-top:10px;"></p>
        </section>
      </div>
    `;
  }

  // --- API Sync Helpers ---
  const API = window.FIREBALL_API;

  async function syncActiveView(route, param, force = false) {
    if (!API || !API.status.enabled) return;
    let changed = false;

    if (route === 'home' || route === 'scores' || !route) {
      changed = await API.syncFixtures(state.sport, force);
    } else if (route === 'standings') {
      const leagues = getSportLeagues();
      const activeId = leagues.some((l) => l.id === state.standingsLeague) ? state.standingsLeague : leagues[0].id;
      changed = await API.syncStandings(activeId, force);
    } else if (route === 'match' && param) {
      const match = DATA.matches.find((item) => item.id === param);
      const sport = match?.sport || (/^(espn-basketball-|euro-|api-b-)/.test(param) ? 'basketball' : 'soccer');
      if (param.startsWith('espn-')) {
        changed = await API.syncMatchDetail(param, force);
      } else {
        changed = !match || match.fixtureFeed ? await API.syncFixtures(sport, force) : false;
        changed = await API.syncMatchDetail(param, force) || changed;
      }
    } else if (route === 'teams' && param) {
      const activeTeam = getTeam(param);
      if (activeTeam) {
        const standings = API.syncStandings(activeTeam.leagueId, force);
        if (!activeTeam.providerIds?.length && !activeTeam.apiId) await standings;
        const [profileChanged, standingsChanged] = await Promise.all([
          API.syncTeamProfile(activeTeam.id, force), standings
        ]);
        changed = profileChanged || standingsChanged;
      }
    } else if (route === 'transfers') {
      changed = await API.syncTransfers(force);
    }

    if (changed) {
      renderTicker();
      renderRoute({ preserveScroll: true, skipApi: true });
    }
  }

  // --- Router ---
  function renderRoute(opts = {}) {
    const scrollY = window.scrollY;
    const raw = (window.location.hash || '#home').slice(1);
    const [route, param] = raw.split('/');
    if (route === 'teams' && !param) {
      history.replaceState(null, '', '#standings');
      renderRoute(opts);
      return;
    }
    if (route === 'teams') {
      const team = getTeam(param);
      if (team && team.id !== state.selectedTeamId) {
        if (team.sport !== state.sport) applySport(team.sport, false);
        state.selectedTeamId = team.id;
      }
    }

    document.querySelectorAll('.main-nav a, .mobile-nav a').forEach((a) => {
      a.classList.toggle('active', a.dataset.route === route);
    });

    let html = '';
    if (route === 'scores') html = renderScores();
    else if (route === 'standings') html = renderStandings();
    else if (route === 'news') html = renderNews();
    else if (route === 'teams') html = renderTeamProfile(param);
    else if (route === 'match') html = renderMatchDetail(param);
    else if (route === 'transfers') html = renderTransfers();
    else if (route === 'about') html = renderAbout();
    else html = renderHome();

    $main.innerHTML = html;

    if (opts.preserveScroll) {
      window.scrollTo(0, scrollY);
    } else {
      window.scrollTo(0, 0);
    }

    if (!opts.skipApi) {
      syncActiveView(route || 'home', param);
    }
  }

  // --- Modals (Article Reader & Favorite Team Picker) ---
  function openModal(title, bodyHtml) {
    $modalTitle.textContent = title;
    $modalBody.innerHTML = bodyHtml;
    $modal.hidden = false;
    $modalClose.focus();
  }

  function closeModal() {
    $modal.hidden = true;
  }

  function openFavoriteTeamModal() {
    const html = `
      <p class="section-sub" style="margin-bottom:14px;">Pick your favorite team to highlight them in Standings and keep them one click away.</p>
      <div class="grid-2">
        ${DATA.teams
          .map((t) => {
            const selected = t.id === state.favoriteTeamId;
            return `
              <button type="button" class="card card-interactive" data-pick-fav="${t.id}" style="display:flex;align-items:center;gap:10px;text-align:left;${selected ? 'border-color:var(--accent);background:var(--accent-soft);' : ''}">
                ${renderCrest(t, 34)}
                <div>
                  <strong>${escapeHTML(t.name)}</strong>
                  <div class="section-sub" style="font-size:0.76rem;">${t.sport === 'soccer' ? '⚽' : '🏀'} ${escapeHTML(getLeague(t.leagueId).name)}</div>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
    openModal('Choose Favorite Team', html);
  }

  function openArticleModal(articleId) {
    const article = DATA.news.find((n) => n.id === articleId);
    if (!article) return;
    const html = `
      ${renderArticleArt(article)}
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <span class="tag">${escapeHTML(article.category)}</span>
        <span class="tag">${escapeHTML(article.timePosted)}</span>
      </div>
      <h3 style="font-family:var(--font-display);font-size:1.35rem;margin:0 0 12px;">${escapeHTML(article.headline)}</h3>
      ${article.body.map((p) => `<p style="color:var(--text-muted);margin:0 0 12px;">${escapeHTML(p)}</p>`).join('')}
    `;
    openModal('fireball Newsroom', html);
  }

  // --- Global Search ---
  function handleSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      $searchResults.hidden = true;
      $searchInput.setAttribute('aria-expanded', 'false');
      return;
    }

    const results = [];
    DATA.teams.forEach((t) => {
      if (t.name.toLowerCase().includes(q) || t.shortName.toLowerCase().includes(q)) {
        results.push({ type: 'Team', label: t.name, action: () => { applySport(t.sport, false); state.selectedTeamId = t.id; window.location.hash = `#teams/${encodeURIComponent(t.id)}`; } });
      }
      (t.providerRoster || []).forEach((p) => {
        if (p.name.toLowerCase().includes(q)) {
          results.push({ type: 'Player', label: `${p.name} (${t.shortName})`, action: () => { applySport(t.sport, false); state.selectedTeamId = t.id; window.location.hash = `#teams/${encodeURIComponent(t.id)}`; } });
        }
      });
    });
    DATA.news.forEach((n) => {
      if (n.headline.toLowerCase().includes(q)) {
        results.push({ type: 'News', label: n.headline, action: () => openArticleModal(n.id) });
      }
    });

    const sliced = results.slice(0, 7);
    $searchResults.innerHTML = sliced.length
      ? sliced
          .map(
            (r, i) => `
            <button type="button" class="search-item" data-search-idx="${i}">
              <span>${escapeHTML(r.label)}</span>
              <span class="search-item-type">${escapeHTML(r.type)}</span>
            </button>
          `
          )
          .join('')
      : `<div class="section-sub" style="padding:10px;">No matches for "${escapeHTML(query)}"</div>`;

    $searchResults._items = sliced;
    $searchResults.hidden = false;
    $searchInput.setAttribute('aria-expanded', 'true');
  }

  // --- Event Listeners ---
  document.addEventListener('click', (e) => {
    const sportBtn = e.target.closest('[data-sport-switch]');
    if (sportBtn) {
      applySport(sportBtn.dataset.sportSwitch);
      return;
    }

    const openTeamEl = e.target.closest('[data-open-team]');
    if (openTeamEl) {
      e.stopPropagation();
      const team = getTeam(openTeamEl.dataset.openTeam);
      if (team) {
        applySport(team.sport, false);
        state.selectedTeamId = team.id;
        window.location.hash = `#teams/${encodeURIComponent(team.id)}`;
      }
      return;
    }

    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      window.location.hash = navEl.dataset.nav;
      return;
    }

    const articleEl = e.target.closest('[data-article-id]');
    if (articleEl) {
      openArticleModal(articleEl.dataset.articleId);
      return;
    }

    const leagueButton = e.target.closest('[data-score-league]');
    if (leagueButton) {
      state.scoresLeague = leagueButton.dataset.scoreLeague;
      renderRoute({ preserveScroll: true, skipApi: true });
      $main.querySelector('[data-score-league].active')?.focus({ preventScroll: true });
      return;
    }

    const statusBtn = e.target.closest('[data-score-status]');
    if (statusBtn) {
      state.scoresStatus = statusBtn.dataset.scoreStatus;
      renderRoute();
      return;
    }

    const homeTab = e.target.closest('[data-home-tab]');
    if (homeTab) {
      state.homeScheduleTab = homeTab.dataset.homeTab;
      renderRoute({ preserveScroll: true, skipApi: true });
      return;
    }

    const standBtn = e.target.closest('[data-standing-league]');
    if (standBtn) {
      state.standingsLeague = standBtn.dataset.standingLeague;
      renderRoute();
      return;
    }

    const newsBtn = e.target.closest('[data-news-filter]');
    if (newsBtn) {
      state.newsFilter = newsBtn.dataset.newsFilter;
      renderRoute();
      return;
    }

    const toggleFav = e.target.closest('[data-toggle-fav]');
    if (toggleFav) {
      state.favoriteTeamId = toggleFav.dataset.toggleFav;
      localStorage.setItem('fb_fav_team', state.favoriteTeamId);
      updateFavButton();
      showToast(`Favorite team set to ${getTeam(state.favoriteTeamId).name}`);
      renderRoute();
      return;
    }

    const pickFav = e.target.closest('[data-pick-fav]');
    if (pickFav) {
      state.favoriteTeamId = pickFav.dataset.pickFav;
      localStorage.setItem('fb_fav_team', state.favoriteTeamId);
      updateFavButton();
      closeModal();
      showToast(`Favorite team set to ${getTeam(state.favoriteTeamId).name}`);
      renderRoute();
      return;
    }

    const transBtn = e.target.closest('[data-transfer-filter]');
    if (transBtn) {
      state.transferFilter = transBtn.dataset.transferFilter;
      renderRoute();
      return;
    }

    const searchItem = e.target.closest('[data-search-idx]');
    if (searchItem && $searchResults._items) {
      const item = $searchResults._items[Number(searchItem.dataset.searchIdx)];
      $searchResults.hidden = true;
      $searchInput.value = '';
      if (item) item.action();
      return;
    }

    if (!e.target.closest('.search-wrap')) {
      $searchResults.hidden = true;
    }
  });

  // Keyboard support for role="button" cards
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      $searchResults.hidden = true;
      $mobileDrawer.hidden = true;
      $menuToggle.setAttribute('aria-expanded', 'false');
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-nav], [role="button"][data-article-id], [role="button"][data-open-team]')) {
      e.preventDefault();
      e.target.click();
    }
  });

  $main.addEventListener('submit', (e) => {
    if (e.target.id === 'newsletter-form') {
      e.preventDefault();
      const email = document.getElementById('newsletter-email').value.trim();
      const msg = document.getElementById('newsletter-msg');
      if (email) {
        msg.textContent = `Subscribed ${email}! Welcome to the fireball briefing.`;
        msg.style.color = 'var(--accent)';
        e.target.reset();
        showToast('Subscribed to fireball Daily Briefing');
      }
    }
  });

  $main.addEventListener('change', (event) => {
    if (event.target.id !== 'score-league' || !event.target.value) return;
    state.scoresLeague = event.target.value;
    renderRoute({ preserveScroll: true, skipApi: true });
    document.getElementById('score-league')?.focus({ preventScroll: true });
  });

  $searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
  $themeToggle.addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $favBtn.addEventListener('click', openFavoriteTeamModal);
  $modalClose.addEventListener('click', closeModal);
  $modal.addEventListener('click', (e) => {
    if (e.target === $modal) closeModal();
  });

  $menuToggle.addEventListener('click', () => {
    const open = $mobileDrawer.hidden;
    $mobileDrawer.hidden = !open;
    $menuToggle.setAttribute('aria-expanded', String(open));
  });

  $mobileDrawer.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      $mobileDrawer.hidden = true;
      $menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('hashchange', () => renderRoute());

  // --- Boot ---
  applyTheme(state.theme);
  updateFavButton();
  applySport(state.sport, true);

  // Live scoreboards refresh every minute while the app is visible.
  setInterval(() => {
    const raw = (window.location.hash || '#home').slice(1);
    const [route, param] = raw.split('/');
    if (!document.hidden && ['home', 'scores', 'match'].includes(route || 'home')) {
      syncActiveView(route || 'home', param);
    }
  }, 60 * 1000);
})();
