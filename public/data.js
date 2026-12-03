/**
 * fireball — Mock Sports Data Store
 * ---------------------------------------------------------------------------
 * Structured as normalized JSON-ready objects so each section can be swapped
 * cleanly with live REST/GraphQL APIs later:
 *   - Soccer:     API-Football (v3.football.api-sports.io) -> /fixtures, /standings, /players, /transfers
 *   - Basketball: balldontlie (api.balldontlie.io/v1)      -> /games, /standings, /players, /season_averages
 */

window.FIREBALL_DATA = {
  leagues: [
    // Soccer Leagues (European + International)
    { id: 'pl', name: 'Premier League', short: 'EPL', sport: 'soccer', country: 'England', badgeColor: '#3d195b' },
    { id: 'laliga', name: 'La Liga', short: 'LAL', sport: 'soccer', country: 'Spain', badgeColor: '#ee8707' },
    { id: 'seriea', name: 'Serie A', short: 'SA', sport: 'soccer', country: 'Italy', badgeColor: '#024494' },
    { id: 'bundesliga', name: 'Bundesliga', short: 'BUN', sport: 'soccer', country: 'Germany', badgeColor: '#d20515' },
    { id: 'ligue1', name: 'Ligue 1', short: 'L1', sport: 'soccer', country: 'France', badgeColor: '#091c3e' },
    { id: 'eredivisie', name: 'Eredivisie', short: 'ERE', sport: 'soccer', country: 'Netherlands', badgeColor: '#e4002b' },
    { id: 'ligaportugal', name: 'Primeira Liga', short: 'POR', sport: 'soccer', country: 'Portugal', badgeColor: '#006600' },
    { id: 'scottish', name: 'Scottish Premiership', short: 'SPL', sport: 'soccer', country: 'Scotland', badgeColor: '#003087' },
    { id: 'superlig', name: 'Süper Lig', short: 'TSL', sport: 'soccer', country: 'Turkey', badgeColor: '#e30a17' },
    { id: 'ucl', name: 'Champions League', short: 'UCL', sport: 'soccer', country: 'Europe', badgeColor: '#0e1e5b' },
    { id: 'uel', name: 'Europa League', short: 'UEL', sport: 'soccer', country: 'Europe', badgeColor: '#f37021' },
    { id: 'uecl', name: 'Conference League', short: 'UECL', sport: 'soccer', country: 'Europe', badgeColor: '#00b140' },
    { id: 'wc', name: 'World Cup', short: 'WC', sport: 'soccer', country: 'International', badgeColor: '#8a1538' },
    // Basketball Leagues (NBA + European)
    { id: 'nba', name: 'NBA', short: 'NBA', sport: 'basketball', country: 'USA', badgeColor: '#1d428a' },
    { id: 'euroleague', name: 'EuroLeague', short: 'EL', sport: 'basketball', country: 'Europe', badgeColor: '#f37021' },
    { id: 'eurocup', name: 'EuroCup', short: 'EC', sport: 'basketball', country: 'Europe', badgeColor: '#005596' },
    { id: 'acb', name: 'Liga ACB', short: 'ACB', sport: 'basketball', country: 'Spain', badgeColor: '#e30613' },
    { id: 'bbl', name: 'BBL Germany', short: 'BBL', sport: 'basketball', country: 'Germany', badgeColor: '#111111' },
    { id: 'lba', name: 'LBA Serie A', short: 'LBA', sport: 'basketball', country: 'Italy', badgeColor: '#004b93' },
    { id: 'bsl', name: 'BSL Turkey', short: 'BSL', sport: 'basketball', country: 'Turkey', badgeColor: '#c8102e' }
  ],

  teams: [
    // --- SOCCER TEAMS ---
    {
      id: 'ars',
      name: 'Arsenal',
      shortName: 'ARS',
      sport: 'soccer',
      leagueId: 'pl',
      primaryColor: '#EF0107',
      secondaryColor: '#FFFFFF',
      venue: 'Emirates Stadium',
      coach: 'Mikel Arteta',
      form: ['W', 'W', 'D', 'W', 'W'],
      stats: { played: 15, goalsFor: 34, goalsAgainst: 12, cleanSheets: 7, possessionAvg: 61 },
      roster: [
        { id: 'p-saka', name: 'Bukayo Saka', number: 7, position: 'RW', nationality: 'ENG', goals: 9, assists: 8, cleanSheets: 0 },
        { id: 'p-ode', name: 'Martin Odegaard', number: 8, position: 'AM', nationality: 'NOR', goals: 5, assists: 7, cleanSheets: 0 },
        { id: 'p-rice', name: 'Declan Rice', number: 41, position: 'DM', nationality: 'ENG', goals: 3, assists: 4, cleanSheets: 0 },
        { id: 'p-saliba', name: 'William Saliba', number: 2, position: 'CB', nationality: 'FRA', goals: 2, assists: 1, cleanSheets: 7 },
        { id: 'p-raya', name: 'David Raya', number: 22, position: 'GK', nationality: 'ESP', goals: 0, assists: 0, cleanSheets: 7 }
      ]
    },
    {
      id: 'mci',
      name: 'Manchester City',
      shortName: 'MCI',
      sport: 'soccer',
      leagueId: 'pl',
      primaryColor: '#6CABDD',
      secondaryColor: '#1C2C5B',
      venue: 'Etihad Stadium',
      coach: 'Pep Guardiola',
      form: ['W', 'D', 'W', 'W', 'L'],
      stats: { played: 15, goalsFor: 36, goalsAgainst: 15, cleanSheets: 5, possessionAvg: 66 },
      roster: [
        { id: 'p-haaland', name: 'Erling Haaland', number: 9, position: 'ST', nationality: 'NOR', goals: 15, assists: 2, cleanSheets: 0 },
        { id: 'p-foden', name: 'Phil Foden', number: 47, position: 'AM', nationality: 'ENG', goals: 6, assists: 5, cleanSheets: 0 },
        { id: 'p-kdb', name: 'Kevin De Bruyne', number: 17, position: 'CM', nationality: 'BEL', goals: 3, assists: 9, cleanSheets: 0 },
        { id: 'p-dias', name: 'Ruben Dias', number: 3, position: 'CB', nationality: 'POR', goals: 1, assists: 0, cleanSheets: 5 },
        { id: 'p-ederson', name: 'Ederson', number: 31, position: 'GK', nationality: 'BRA', goals: 0, assists: 1, cleanSheets: 5 }
      ]
    },
    {
      id: 'liv',
      name: 'Liverpool',
      shortName: 'LIV',
      sport: 'soccer',
      leagueId: 'pl',
      primaryColor: '#C8102E',
      secondaryColor: '#00B2A9',
      venue: 'Anfield',
      coach: 'Arne Slot',
      form: ['W', 'W', 'W', 'D', 'W'],
      stats: { played: 15, goalsFor: 35, goalsAgainst: 11, cleanSheets: 8, possessionAvg: 58 },
      roster: [
        { id: 'p-salah', name: 'Mohamed Salah', number: 11, position: 'RW', nationality: 'EGY', goals: 13, assists: 9, cleanSheets: 0 },
        { id: 'p-diaz', name: 'Luis Diaz', number: 7, position: 'LW', nationality: 'COL', goals: 7, assists: 3, cleanSheets: 0 },
        { id: 'p-mac', name: 'Alexis Mac Allister', number: 10, position: 'CM', nationality: 'ARG', goals: 3, assists: 5, cleanSheets: 0 },
        { id: 'p-vvd', name: 'Virgil van Dijk', number: 4, position: 'CB', nationality: 'NED', goals: 2, assists: 1, cleanSheets: 8 },
        { id: 'p-alisson', name: 'Alisson Becker', number: 1, position: 'GK', nationality: 'BRA', goals: 0, assists: 0, cleanSheets: 8 }
      ]
    },
    {
      id: 'rma',
      name: 'Real Madrid',
      shortName: 'RMA',
      sport: 'soccer',
      leagueId: 'laliga',
      primaryColor: '#FEBE10',
      secondaryColor: '#00529F',
      venue: 'Santiago Bernabeu',
      coach: 'Carlo Ancelotti',
      form: ['W', 'W', 'L', 'W', 'W'],
      stats: { played: 15, goalsFor: 33, goalsAgainst: 13, cleanSheets: 6, possessionAvg: 59 },
      roster: [
        { id: 'p-vini', name: 'Vinicius Jr.', number: 7, position: 'LW', nationality: 'BRA', goals: 11, assists: 6, cleanSheets: 0 },
        { id: 'p-mbappe', name: 'Kylian Mbappe', number: 9, position: 'ST', nationality: 'FRA', goals: 10, assists: 3, cleanSheets: 0 },
        { id: 'p-bellingham', name: 'Jude Bellingham', number: 5, position: 'AM', nationality: 'ENG', goals: 6, assists: 5, cleanSheets: 0 },
        { id: 'p-rudiger', name: 'Antonio Rudiger', number: 22, position: 'CB', nationality: 'GER', goals: 2, assists: 0, cleanSheets: 6 },
        { id: 'p-courtois', name: 'Thibaut Courtois', number: 1, position: 'GK', nationality: 'BEL', goals: 0, assists: 0, cleanSheets: 6 }
      ]
    },
    {
      id: 'fcb',
      name: 'FC Barcelona',
      shortName: 'BAR',
      sport: 'soccer',
      leagueId: 'laliga',
      primaryColor: '#A50044',
      secondaryColor: '#004D98',
      venue: 'Estadi Olimpic',
      coach: 'Hansi Flick',
      form: ['W', 'W', 'W', 'W', 'D'],
      stats: { played: 15, goalsFor: 41, goalsAgainst: 14, cleanSheets: 5, possessionAvg: 65 },
      roster: [
        { id: 'p-lewa', name: 'Robert Lewandowski', number: 9, position: 'ST', nationality: 'POL', goals: 14, assists: 2, cleanSheets: 0 },
        { id: 'p-yamal', name: 'Lamine Yamal', number: 19, position: 'RW', nationality: 'ESP', goals: 6, assists: 10, cleanSheets: 0 },
        { id: 'p-pedri', name: 'Pedri', number: 8, position: 'CM', nationality: 'ESP', goals: 4, assists: 6, cleanSheets: 0 },
        { id: 'p-cubarsi', name: 'Pau Cubarsi', number: 2, position: 'CB', nationality: 'ESP', goals: 0, assists: 1, cleanSheets: 5 },
        { id: 'p-pena', name: 'Inaki Pena', number: 13, position: 'GK', nationality: 'ESP', goals: 0, assists: 0, cleanSheets: 5 }
      ]
    },
    {
      id: 'int',
      name: 'Inter Milan',
      shortName: 'INT',
      sport: 'soccer',
      leagueId: 'seriea',
      primaryColor: '#010E80',
      secondaryColor: '#000000',
      venue: 'San Siro',
      coach: 'Simone Inzaghi',
      form: ['W', 'D', 'W', 'W', 'W'],
      stats: { played: 14, goalsFor: 32, goalsAgainst: 13, cleanSheets: 7, possessionAvg: 57 },
      roster: [
        { id: 'p-lautaro', name: 'Lautaro Martinez', number: 10, position: 'ST', nationality: 'ARG', goals: 9, assists: 3, cleanSheets: 0 },
        { id: 'p-thuram', name: 'Marcus Thuram', number: 9, position: 'ST', nationality: 'FRA', goals: 10, assists: 4, cleanSheets: 0 },
        { id: 'p-barella', name: 'Nicolo Barella', number: 23, position: 'CM', nationality: 'ITA', goals: 3, assists: 6, cleanSheets: 0 },
        { id: 'p-bastoni', name: 'Alessandro Bastoni', number: 95, position: 'CB', nationality: 'ITA', goals: 1, assists: 3, cleanSheets: 7 },
        { id: 'p-sommer', name: 'Yann Sommer', number: 1, position: 'GK', nationality: 'SUI', goals: 0, assists: 0, cleanSheets: 7 }
      ]
    },
    {
      id: 'bay',
      name: 'Bayern Munich',
      shortName: 'BAY',
      sport: 'soccer',
      leagueId: 'bundesliga',
      primaryColor: '#DC052D',
      secondaryColor: '#0066B2',
      venue: 'Allianz Arena',
      coach: 'Vincent Kompany',
      form: ['W', 'W', 'W', 'D', 'W'],
      stats: { played: 13, goalsFor: 39, goalsAgainst: 10, cleanSheets: 7, possessionAvg: 67 },
      roster: [
        { id: 'p-kane', name: 'Harry Kane', number: 9, position: 'ST', nationality: 'ENG', goals: 14, assists: 6, cleanSheets: 0 },
        { id: 'p-musiala', name: 'Jamal Musiala', number: 42, position: 'AM', nationality: 'GER', goals: 8, assists: 4, cleanSheets: 0 },
        { id: 'p-olise', name: 'Michael Olise', number: 17, position: 'RW', nationality: 'FRA', goals: 6, assists: 5, cleanSheets: 0 },
        { id: 'p-kimmich', name: 'Joshua Kimmich', number: 6, position: 'DM', nationality: 'GER', goals: 1, assists: 6, cleanSheets: 0 },
        { id: 'p-neuer', name: 'Manuel Neuer', number: 1, position: 'GK', nationality: 'GER', goals: 0, assists: 0, cleanSheets: 7 }
      ]
    },
    {
      id: 'arg',
      name: 'Argentina',
      shortName: 'ARG',
      sport: 'soccer',
      leagueId: 'wc',
      primaryColor: '#75AADB',
      secondaryColor: '#FFFFFF',
      venue: 'Estadio Monumental',
      coach: 'Lionel Scaloni',
      form: ['W', 'W', 'L', 'W', 'W'],
      stats: { played: 6, goalsFor: 14, goalsAgainst: 4, cleanSheets: 4, possessionAvg: 60 },
      roster: [
        { id: 'p-messi', name: 'Lionel Messi', number: 10, position: 'RW', nationality: 'ARG', goals: 6, assists: 4, cleanSheets: 0 },
        { id: 'p-alvarez', name: 'Julian Alvarez', number: 9, position: 'ST', nationality: 'ARG', goals: 4, assists: 2, cleanSheets: 0 },
        { id: 'p-enzo', name: 'Enzo Fernandez', number: 24, position: 'CM', nationality: 'ARG', goals: 1, assists: 3, cleanSheets: 0 },
        { id: 'p-romero', name: 'Cristian Romero', number: 13, position: 'CB', nationality: 'ARG', goals: 1, assists: 0, cleanSheets: 4 },
        { id: 'p-emi', name: 'Emiliano Martinez', number: 23, position: 'GK', nationality: 'ARG', goals: 0, assists: 0, cleanSheets: 4 }
      ]
    },
    {
      id: 'mil',
      name: 'AC Milan',
      shortName: 'MIL',
      sport: 'soccer',
      leagueId: 'seriea',
      primaryColor: '#FB090B',
      secondaryColor: '#000000',
      venue: 'San Siro',
      coach: 'Paulo Fonseca',
      form: ['W', 'D', 'W', 'W', 'L'],
      stats: { played: 14, goalsFor: 24, goalsAgainst: 15, cleanSheets: 5, possessionAvg: 56 },
      roster: [
        { id: 'p-leao', name: 'Rafael Leao', number: 10, position: 'LW', nationality: 'POR', goals: 6, assists: 5, cleanSheets: 0 },
        { id: 'p-pulisic', name: 'Christian Pulisic', number: 11, position: 'RW', nationality: 'USA', goals: 8, assists: 6, cleanSheets: 0 },
        { id: 'p-reijnders', name: 'Tijjani Reijnders', number: 14, position: 'CM', nationality: 'NED', goals: 5, assists: 3, cleanSheets: 0 },
        { id: 'p-theo', name: 'Theo Hernandez', number: 19, position: 'LB', nationality: 'FRA', goals: 2, assists: 3, cleanSheets: 5 },
        { id: 'p-maignan', name: 'Mike Maignan', number: 16, position: 'GK', nationality: 'FRA', goals: 0, assists: 0, cleanSheets: 5 }
      ]
    },
    {
      id: 'nap',
      name: 'Napoli',
      shortName: 'NAP',
      sport: 'soccer',
      leagueId: 'seriea',
      primaryColor: '#0087D1',
      secondaryColor: '#003C6C',
      venue: 'Stadio Diego Armando Maradona',
      coach: 'Antonio Conte',
      form: ['W', 'W', 'L', 'W', 'W'],
      stats: { played: 14, goalsFor: 26, goalsAgainst: 10, cleanSheets: 8, possessionAvg: 55 },
      roster: [
        { id: 'p-lukaku', name: 'Romelu Lukaku', number: 11, position: 'ST', nationality: 'BEL', goals: 7, assists: 5, cleanSheets: 0 },
        { id: 'p-kvara', name: 'Khvicha Kvaratskhelia', number: 77, position: 'LW', nationality: 'GEO', goals: 6, assists: 4, cleanSheets: 0 },
        { id: 'p-mctominay', name: 'Scott McTominay', number: 8, position: 'CM', nationality: 'SCO', goals: 4, assists: 2, cleanSheets: 0 },
        { id: 'p-buongiorno', name: 'Alessandro Buongiorno', number: 4, position: 'CB', nationality: 'ITA', goals: 1, assists: 0, cleanSheets: 8 },
        { id: 'p-meret', name: 'Alex Meret', number: 1, position: 'GK', nationality: 'ITA', goals: 0, assists: 0, cleanSheets: 8 }
      ]
    },
    {
      id: 'juv',
      name: 'Juventus',
      shortName: 'JUV',
      sport: 'soccer',
      leagueId: 'seriea',
      primaryColor: '#111111',
      secondaryColor: '#FFFFFF',
      venue: 'Allianz Stadium',
      coach: 'Thiago Motta',
      form: ['D', 'W', 'D', 'W', 'D'],
      stats: { played: 14, goalsFor: 22, goalsAgainst: 9, cleanSheets: 9, possessionAvg: 59 },
      roster: [
        { id: 'p-vlahovic', name: 'Dusan Vlahovic', number: 9, position: 'ST', nationality: 'SRB', goals: 9, assists: 1, cleanSheets: 0 },
        { id: 'p-yildiz', name: 'Kenan Yildiz', number: 10, position: 'LW', nationality: 'TUR', goals: 4, assists: 3, cleanSheets: 0 },
        { id: 'p-koop', name: 'Teun Koopmeiners', number: 8, position: 'AM', nationality: 'NED', goals: 3, assists: 4, cleanSheets: 0 },
        { id: 'p-cambiaso', name: 'Andrea Cambiaso', number: 27, position: 'RB', nationality: 'ITA', goals: 2, assists: 3, cleanSheets: 9 },
        { id: 'p-digregorio', name: 'Michele Di Gregorio', number: 29, position: 'GK', nationality: 'ITA', goals: 0, assists: 0, cleanSheets: 9 }
      ]
    },
    {
      id: 'psg',
      name: 'Paris Saint-Germain',
      shortName: 'PSG',
      sport: 'soccer',
      leagueId: 'ligue1',
      primaryColor: '#004170',
      secondaryColor: '#DA291C',
      venue: 'Parc des Princes',
      coach: 'Luis Enrique',
      form: ['W', 'W', 'D', 'W', 'W'],
      stats: { played: 14, goalsFor: 38, goalsAgainst: 12, cleanSheets: 6, possessionAvg: 68 },
      roster: [
        { id: 'p-barcola', name: 'Bradley Barcola', number: 29, position: 'LW', nationality: 'FRA', goals: 10, assists: 3, cleanSheets: 0 },
        { id: 'p-dembele', name: 'Ousmane Dembele', number: 10, position: 'RW', nationality: 'FRA', goals: 6, assists: 6, cleanSheets: 0 },
        { id: 'p-vitinha', name: 'Vitinha', number: 17, position: 'CM', nationality: 'POR', goals: 3, assists: 4, cleanSheets: 0 },
        { id: 'p-hakimi', name: 'Achraf Hakimi', number: 2, position: 'RB', nationality: 'MAR', goals: 2, assists: 5, cleanSheets: 6 },
        { id: 'p-donnarumma', name: 'Gianluigi Donnarumma', number: 1, position: 'GK', nationality: 'ITA', goals: 0, assists: 0, cleanSheets: 6 }
      ]
    },

    // --- BASKETBALL TEAMS ---
    {
      id: 'bos',
      name: 'Boston Celtics',
      shortName: 'BOS',
      sport: 'basketball',
      leagueId: 'nba',
      primaryColor: '#007A33',
      secondaryColor: '#BA9653',
      venue: 'TD Garden',
      coach: 'Joe Mazzulla',
      form: ['W', 'W', 'W', 'L', 'W'],
      stats: { played: 21, ppg: 120.4, oppg: 109.8, fgPct: 47.6, threePtPct: 38.4 },
      roster: [
        { id: 'p-tatum', name: 'Jayson Tatum', number: 0, position: 'SF', nationality: 'USA', ppg: 28.4, rpg: 8.6, apg: 5.8 },
        { id: 'p-brown', name: 'Jaylen Brown', number: 7, position: 'SG', nationality: 'USA', ppg: 24.9, rpg: 6.1, apg: 4.5 },
        { id: 'p-white', name: 'Derrick White', number: 9, position: 'PG', nationality: 'USA', ppg: 18.2, rpg: 4.4, apg: 5.0 },
        { id: 'p-porzingis', name: 'Kristaps Porzingis', number: 8, position: 'C', nationality: 'LAT', ppg: 20.1, rpg: 7.4, apg: 2.0 },
        { id: 'p-holiday', name: 'Jrue Holiday', number: 4, position: 'PG', nationality: 'USA', ppg: 12.6, rpg: 4.8, apg: 4.2 }
      ]
    },
    {
      id: 'lal',
      name: 'Los Angeles Lakers',
      shortName: 'LAL',
      sport: 'basketball',
      leagueId: 'nba',
      primaryColor: '#552583',
      secondaryColor: '#FDB927',
      venue: 'Crypto.com Arena',
      coach: 'JJ Redick',
      form: ['W', 'L', 'W', 'W', 'L'],
      stats: { played: 21, ppg: 115.2, oppg: 114.6, fgPct: 48.1, threePtPct: 35.9 },
      roster: [
        { id: 'p-lebron', name: 'LeBron James', number: 23, position: 'SF', nationality: 'USA', ppg: 24.2, rpg: 8.1, apg: 9.4 },
        { id: 'p-ad', name: 'Anthony Davis', number: 3, position: 'C', nationality: 'USA', ppg: 27.8, rpg: 11.9, apg: 3.3 },
        { id: 'p-reaves', name: 'Austin Reaves', number: 15, position: 'SG', nationality: 'USA', ppg: 17.5, rpg: 4.1, apg: 5.2 },
        { id: 'p-hachimura', name: 'Rui Hachimura', number: 28, position: 'PF', nationality: 'JPN', ppg: 12.8, rpg: 5.0, apg: 1.5 },
        { id: 'p-dlo', name: "D'Angelo Russell", number: 1, position: 'PG', nationality: 'USA', ppg: 12.4, rpg: 2.9, apg: 4.9 }
      ]
    },
    {
      id: 'gsw',
      name: 'Golden State Warriors',
      shortName: 'GSW',
      sport: 'basketball',
      leagueId: 'nba',
      primaryColor: '#1D428A',
      secondaryColor: '#FFC72C',
      venue: 'Chase Center',
      coach: 'Steve Kerr',
      form: ['L', 'W', 'W', 'L', 'W'],
      stats: { played: 21, ppg: 116.8, oppg: 110.9, fgPct: 46.2, threePtPct: 37.9 },
      roster: [
        { id: 'p-curry', name: 'Stephen Curry', number: 30, position: 'PG', nationality: 'USA', ppg: 25.6, rpg: 5.1, apg: 6.7 },
        { id: 'p-wiggins', name: 'Andrew Wiggins', number: 22, position: 'SF', nationality: 'CAN', ppg: 17.2, rpg: 4.6, apg: 2.3 },
        { id: 'p-kuminga', name: 'Jonathan Kuminga', number: 0, position: 'PF', nationality: 'COD', ppg: 15.8, rpg: 4.9, apg: 2.1 },
        { id: 'p-draymond', name: 'Draymond Green', number: 23, position: 'PF', nationality: 'USA', ppg: 8.9, rpg: 6.2, apg: 6.1 },
        { id: 'p-hield', name: 'Buddy Hield', number: 7, position: 'SG', nationality: 'BAH', ppg: 15.1, rpg: 3.5, apg: 1.8 }
      ]
    },
    {
      id: 'den',
      name: 'Denver Nuggets',
      shortName: 'DEN',
      sport: 'basketball',
      leagueId: 'nba',
      primaryColor: '#0E2240',
      secondaryColor: '#FEC524',
      venue: 'Ball Arena',
      coach: 'Michael Malone',
      form: ['W', 'W', 'L', 'W', 'W'],
      stats: { played: 20, ppg: 118.1, oppg: 114.2, fgPct: 49.0, threePtPct: 37.1 },
      roster: [
        { id: 'p-jokic', name: 'Nikola Jokic', number: 15, position: 'C', nationality: 'SRB', ppg: 30.1, rpg: 13.0, apg: 10.4 },
        { id: 'p-murray', name: 'Jamal Murray', number: 27, position: 'PG', nationality: 'CAN', ppg: 19.4, rpg: 4.1, apg: 6.2 },
        { id: 'p-mpj', name: 'Michael Porter Jr.', number: 1, position: 'SF', nationality: 'USA', ppg: 18.6, rpg: 7.0, apg: 2.4 },
        { id: 'p-gordon', name: 'Aaron Gordon', number: 32, position: 'PF', nationality: 'USA', ppg: 14.9, rpg: 6.1, apg: 3.2 },
        { id: 'p-braun', name: 'Christian Braun', number: 0, position: 'SG', nationality: 'USA', ppg: 15.2, rpg: 5.1, apg: 2.2 }
      ]
    },
    {
      id: 'pao',
      name: 'Panathinaikos',
      shortName: 'PAO',
      sport: 'basketball',
      leagueId: 'euroleague',
      primaryColor: '#007A3D',
      secondaryColor: '#FFFFFF',
      venue: 'OAKA Altion',
      coach: 'Ergin Ataman',
      form: ['W', 'W', 'D', 'W', 'W'],
      stats: { played: 14, ppg: 86.5, oppg: 79.4, fgPct: 48.9, threePtPct: 39.2 },
      roster: [
        { id: 'p-nunn', name: 'Kendrick Nunn', number: 25, position: 'SG', nationality: 'USA', ppg: 19.8, rpg: 3.4, apg: 4.1 },
        { id: 'p-lessort', name: 'Mathias Lessort', number: 26, position: 'C', nationality: 'FRA', ppg: 14.2, rpg: 7.6, apg: 1.9 },
        { id: 'p-sloukas', name: 'Kostas Sloukas', number: 10, position: 'PG', nationality: 'GRE', ppg: 11.4, rpg: 2.8, apg: 6.5 },
        { id: 'p-juancho', name: 'Juancho Hernangomez', number: 41, position: 'PF', nationality: 'ESP', ppg: 9.8, rpg: 5.5, apg: 1.4 },
        { id: 'p-grant', name: 'Jerian Grant', number: 22, position: 'PG', nationality: 'USA', ppg: 8.7, rpg: 2.4, apg: 3.6 }
      ]
    },
    {
      id: 'rmb',
      name: 'Real Madrid Baloncesto',
      shortName: 'RMB',
      sport: 'basketball',
      leagueId: 'euroleague',
      primaryColor: '#00529F',
      secondaryColor: '#FEBE10',
      venue: 'WiZink Center',
      coach: 'Chus Mateo',
      form: ['W', 'L', 'W', 'W', 'L'],
      stats: { played: 14, ppg: 84.8, oppg: 81.2, fgPct: 47.4, threePtPct: 36.8 },
      roster: [
        { id: 'p-campazzo', name: 'Facundo Campazzo', number: 7, position: 'PG', nationality: 'ARG', ppg: 14.1, rpg: 3.1, apg: 7.8 },
        { id: 'p-hezonja', name: 'Mario Hezonja', number: 11, position: 'SF', nationality: 'CRO', ppg: 15.6, rpg: 5.4, apg: 1.8 },
        { id: 'p-tavares', name: 'Walter Tavares', number: 22, position: 'C', nationality: 'CPV', ppg: 11.2, rpg: 8.4, apg: 1.3 },
        { id: 'p-musa', name: 'Dzanan Musa', number: 31, position: 'SG', nationality: 'BIH', ppg: 13.8, rpg: 3.0, apg: 2.5 },
        { id: 'p-deck', name: 'Gabriel Deck', number: 14, position: 'PF', nationality: 'ARG', ppg: 10.4, rpg: 4.5, apg: 1.9 }
      ]
    }
  ],

  matches: [
    // --- LIVE SOCCER ---
    {
      id: 'm-ars-liv',
      sport: 'soccer',
      leagueId: 'pl',
      status: 'live',
      dateLabel: 'Today',
      time: 'LIVE',
      minute: 67,
      periodLabel: "67'",
      homeTeamId: 'ars',
      awayTeamId: 'liv',
      homeScore: 2,
      awayScore: 2,
      venue: 'Emirates Stadium',
      featured: true,
      events: [
        { minute: 12, type: 'goal', team: 'home', player: 'Bukayo Saka', detail: 'Left-footed finish inside the box' },
        { minute: 28, type: 'goal', team: 'away', player: 'Virgil van Dijk', detail: 'Header from corner kick' },
        { minute: 41, type: 'card-yellow', team: 'away', player: 'Alexis Mac Allister', detail: 'Tactical foul' },
        { minute: 44, type: 'goal', team: 'home', player: 'Martin Odegaard', detail: 'Curled strike from 20 yards' },
        { minute: 58, type: 'sub', team: 'away', player: 'Cody Gakpo -> Luis Diaz', detail: 'Tactical substitution' },
        { minute: 63, type: 'goal', team: 'away', player: 'Mohamed Salah', detail: 'Counter-attack finish' }
      ],
      stats: {
        possession: [54, 46],
        shots: [14, 11],
        shotsOnTarget: [6, 5],
        passes: [442, 378],
        corners: [7, 4]
      },
      lineups: {
        homeFormation: '4-3-3',
        awayFormation: '4-2-3-1',
        home: [
          { name: 'Raya', num: 22, x: 8, y: 50 },
          { name: 'White', num: 4, x: 24, y: 18 },
          { name: 'Saliba', num: 2, x: 22, y: 39 },
          { name: 'Gabriel', num: 6, x: 22, y: 61 },
          { name: 'Timber', num: 12, x: 24, y: 82 },
          { name: 'Rice', num: 41, x: 40, y: 50 },
          { name: 'Odegaard', num: 8, x: 48, y: 30 },
          { name: 'Merino', num: 23, x: 48, y: 70 },
          { name: 'Saka', num: 7, x: 72, y: 20 },
          { name: 'Havertz', num: 29, x: 78, y: 50 },
          { name: 'Martinelli', num: 11, x: 72, y: 80 }
        ],
        away: [
          { name: 'Alisson', num: 1, x: 92, y: 50 },
          { name: 'TAA', num: 66, x: 76, y: 18 },
          { name: 'Konate', num: 5, x: 78, y: 39 },
          { name: 'van Dijk', num: 4, x: 78, y: 61 },
          { name: 'Robertson', num: 26, x: 76, y: 82 },
          { name: 'Gravenberch', num: 38, x: 60, y: 38 },
          { name: 'Mac Allister', num: 10, x: 60, y: 62 },
          { name: 'Salah', num: 11, x: 34, y: 20 },
          { name: 'Szoboszlai', num: 8, x: 42, y: 50 },
          { name: 'Gakpo', num: 18, x: 34, y: 80 },
          { name: 'Nunez', num: 9, x: 22, y: 50 }
        ]
      }
    },
    {
      id: 'm-rma-fcb',
      sport: 'soccer',
      leagueId: 'laliga',
      status: 'live',
      dateLabel: 'Today',
      time: 'LIVE',
      minute: 78,
      periodLabel: "78'",
      homeTeamId: 'rma',
      awayTeamId: 'fcb',
      homeScore: 1,
      awayScore: 2,
      venue: 'Santiago Bernabeu',
      featured: false,
      events: [
        { minute: 19, type: 'goal', team: 'away', player: 'Robert Lewandowski', detail: 'Low finish near post' },
        { minute: 35, type: 'goal', team: 'home', player: 'Vinicius Jr.', detail: 'Solo run and chip' },
        { minute: 52, type: 'card-yellow', team: 'home', player: 'Antonio Rudiger', detail: 'Late challenge' },
        { minute: 71, type: 'goal', team: 'away', player: 'Lamine Yamal', detail: 'Top corner curler' }
      ],
      stats: {
        possession: [45, 55],
        shots: [13, 16],
        shotsOnTarget: [5, 8],
        passes: [390, 488],
        corners: [5, 6]
      },
      lineups: {
        homeFormation: '4-3-3',
        awayFormation: '4-2-3-1',
        home: [
          { name: 'Courtois', num: 1, x: 8, y: 50 },
          { name: 'Vazquez', num: 17, x: 24, y: 18 },
          { name: 'Militao', num: 3, x: 22, y: 39 },
          { name: 'Rudiger', num: 22, x: 22, y: 61 },
          { name: 'Mendy', num: 23, x: 24, y: 82 },
          { name: 'Valverde', num: 8, x: 44, y: 30 },
          { name: 'Tchouameni', num: 14, x: 40, y: 50 },
          { name: 'Bellingham', num: 5, x: 44, y: 70 },
          { name: 'Rodrygo', num: 11, x: 72, y: 22 },
          { name: 'Mbappe', num: 9, x: 78, y: 50 },
          { name: 'Vinicius', num: 7, x: 72, y: 78 }
        ],
        away: [
          { name: 'Pena', num: 13, x: 92, y: 50 },
          { name: 'Kounde', num: 23, x: 76, y: 18 },
          { name: 'Cubarsi', num: 2, x: 78, y: 39 },
          { name: 'Martinez', num: 5, x: 78, y: 61 },
          { name: 'Balde', num: 3, x: 76, y: 82 },
          { name: 'Casado', num: 17, x: 60, y: 38 },
          { name: 'Pedri', num: 8, x: 60, y: 62 },
          { name: 'Yamal', num: 19, x: 34, y: 20 },
          { name: 'Olmo', num: 20, x: 42, y: 50 },
          { name: 'Raphinha', num: 11, x: 34, y: 80 },
          { name: 'Lewandowski', num: 9, x: 22, y: 50 }
        ]
      }
    },
    {
      id: 'm-int-bay',
      sport: 'soccer',
      leagueId: 'ucl',
      status: 'upcoming',
      dateLabel: 'Today',
      time: '21:00',
      minute: 0,
      periodLabel: '21:00',
      homeTeamId: 'int',
      awayTeamId: 'bay',
      homeScore: 0,
      awayScore: 0,
      venue: 'San Siro',
      featured: false,
      events: [],
      stats: { possession: [50, 50], shots: [0, 0], shotsOnTarget: [0, 0], passes: [0, 0], corners: [0, 0] },
      lineups: { homeFormation: '3-5-2', awayFormation: '4-2-3-1', home: [], away: [] }
    },
    {
      id: 'm-mci-ars',
      sport: 'soccer',
      leagueId: 'pl',
      status: 'finished',
      dateLabel: 'Yesterday',
      time: 'FT',
      minute: 90,
      periodLabel: 'FT',
      homeTeamId: 'mci',
      awayTeamId: 'ars',
      homeScore: 1,
      awayScore: 1,
      venue: 'Etihad Stadium',
      featured: false,
      events: [
        { minute: 9, type: 'goal', team: 'home', player: 'Erling Haaland', detail: 'Through ball finish' },
        { minute: 45, type: 'goal', team: 'away', player: 'Gabriel', detail: 'Header at the back post' }
      ],
      stats: { possession: [63, 37], shots: [19, 8], shotsOnTarget: [7, 3], passes: [610, 342], corners: [8, 3] },
      lineups: { homeFormation: '4-2-3-1', awayFormation: '4-4-2', home: [], away: [] }
    },
    {
      id: 'm-bay-int-bl',
      sport: 'soccer',
      leagueId: 'bundesliga',
      status: 'finished',
      dateLabel: 'Dec 1',
      time: 'FT',
      minute: 90,
      periodLabel: 'FT',
      homeTeamId: 'bay',
      awayTeamId: 'rma',
      homeScore: 3,
      awayScore: 1,
      venue: 'Allianz Arena',
      featured: false,
      events: [
        { minute: 22, type: 'goal', team: 'home', player: 'Harry Kane', detail: 'Penalty kick' },
        { minute: 54, type: 'goal', team: 'home', player: 'Jamal Musiala', detail: 'Dribble and low shot' },
        { minute: 68, type: 'goal', team: 'away', player: 'Kylian Mbappe', detail: 'Fast break' },
        { minute: 85, type: 'goal', team: 'home', player: 'Michael Olise', detail: 'Free kick' }
      ],
      stats: { possession: [58, 42], shots: [17, 10], shotsOnTarget: [8, 4], passes: [540, 398], corners: [6, 4] },
      lineups: { homeFormation: '4-2-3-1', awayFormation: '4-3-3', home: [], away: [] }
    },
    {
      id: 'm-arg-wc',
      sport: 'soccer',
      leagueId: 'wc',
      status: 'upcoming',
      dateLabel: 'Tomorrow',
      time: '20:00',
      minute: 0,
      periodLabel: '20:00',
      homeTeamId: 'arg',
      awayTeamId: 'fcb',
      homeScore: 0,
      awayScore: 0,
      venue: 'Estadio Monumental',
      featured: false,
      events: [],
      stats: { possession: [50, 50], shots: [0, 0], shotsOnTarget: [0, 0], passes: [0, 0], corners: [0, 0] },
      lineups: { homeFormation: '4-3-3', awayFormation: '4-3-3', home: [], away: [] }
    },

    // --- LIVE & UPCOMING BASKETBALL ---
    {
      id: 'm-bos-lal',
      sport: 'basketball',
      leagueId: 'nba',
      status: 'live',
      dateLabel: 'Today',
      time: 'LIVE',
      minute: 38,
      periodLabel: 'Q4 04:18',
      homeTeamId: 'bos',
      awayTeamId: 'lal',
      homeScore: 108,
      awayScore: 104,
      venue: 'TD Garden',
      featured: true,
      events: [
        { minute: 10, type: 'score', team: 'home', player: 'Jayson Tatum', detail: 'Step-back 3PT (Q1)' },
        { minute: 21, type: 'score', team: 'away', player: 'LeBron James', detail: 'Driving layup +1 (Q2)' },
        { minute: 31, type: 'score', team: 'away', player: 'Anthony Davis', detail: 'Alley-oop dunk (Q3)' },
        { minute: 36, type: 'score', team: 'home', player: 'Jaylen Brown', detail: 'Corner 3PT (Q4)' },
        { minute: 38, type: 'timeout', team: 'away', player: 'Lakers Timeout', detail: 'Full timeout called' }
      ],
      stats: {
        fgPct: [49, 47],
        threePtPct: [40, 34],
        rebounds: [41, 38],
        assists: [27, 25],
        turnovers: [9, 12]
      },
      lineups: {
        homeFormation: '5-Out',
        awayFormation: 'Spread PnR',
        home: [
          { name: 'Holiday', num: 4, x: 24, y: 24 },
          { name: 'White', num: 9, x: 24, y: 76 },
          { name: 'Brown', num: 7, x: 38, y: 18 },
          { name: 'Tatum', num: 0, x: 38, y: 82 },
          { name: 'Porzingis', num: 8, x: 18, y: 50 }
        ],
        away: [
          { name: 'Russell', num: 1, x: 76, y: 24 },
          { name: 'Reaves', num: 15, x: 76, y: 76 },
          { name: 'James', num: 23, x: 62, y: 20 },
          { name: 'Hachimura', num: 28, x: 62, y: 80 },
          { name: 'Davis', num: 3, x: 82, y: 50 }
        ]
      }
    },
    {
      id: 'm-gsw-den',
      sport: 'basketball',
      leagueId: 'nba',
      status: 'live',
      dateLabel: 'Today',
      time: 'LIVE',
      minute: 22,
      periodLabel: 'Q2 02:45',
      homeTeamId: 'gsw',
      awayTeamId: 'den',
      homeScore: 58,
      awayScore: 61,
      venue: 'Chase Center',
      featured: false,
      events: [
        { minute: 8, type: 'score', team: 'home', player: 'Stephen Curry', detail: 'Deep 3PT from 31 ft (Q1)' },
        { minute: 17, type: 'score', team: 'away', player: 'Nikola Jokic', detail: 'Hook shot in the paint (Q2)' },
        { minute: 21, type: 'score', team: 'away', player: 'Jamal Murray', detail: 'Pull-up midrange (Q2)' }
      ],
      stats: {
        fgPct: [46, 51],
        threePtPct: [41, 38],
        rebounds: [22, 26],
        assists: [16, 18],
        turnovers: [6, 5]
      },
      lineups: { homeFormation: 'Motion', awayFormation: 'Two-Man', home: [], away: [] }
    },
    {
      id: 'm-pao-rmb',
      sport: 'basketball',
      leagueId: 'euroleague',
      status: 'upcoming',
      dateLabel: 'Today',
      time: '20:15',
      minute: 0,
      periodLabel: '20:15',
      homeTeamId: 'pao',
      awayTeamId: 'rmb',
      homeScore: 0,
      awayScore: 0,
      venue: 'OAKA Altion',
      featured: false,
      events: [],
      stats: { fgPct: [0, 0], threePtPct: [0, 0], rebounds: [0, 0], assists: [0, 0], turnovers: [0, 0] },
      lineups: { homeFormation: 'PnR', awayFormation: 'Drop', home: [], away: [] }
    },
    {
      id: 'm-den-lal-prev',
      sport: 'basketball',
      leagueId: 'nba',
      status: 'finished',
      dateLabel: 'Yesterday',
      time: 'FT',
      minute: 48,
      periodLabel: 'FINAL',
      homeTeamId: 'den',
      awayTeamId: 'lal',
      homeScore: 124,
      awayScore: 116,
      venue: 'Ball Arena',
      featured: false,
      events: [
        { minute: 45, type: 'score', team: 'home', player: 'Nikola Jokic', detail: 'Triple-double clinching assist (Q4)' }
      ],
      stats: { fgPct: [52, 48], threePtPct: [39, 36], rebounds: [46, 39], assists: [32, 26], turnovers: [10, 14] },
      lineups: { homeFormation: 'Two-Man', awayFormation: 'Spread', home: [], away: [] }
    }
  ],

  standings: {
    // Soccer tables: P, W, D, L, GD, Pts
    pl: [
      { pos: 1, teamId: 'liv', name: 'Liverpool', p: 15, w: 11, d: 3, l: 1, gd: '+24', pts: 36 },
      { pos: 2, teamId: 'ars', name: 'Arsenal', p: 15, w: 10, d: 4, l: 1, gd: '+22', pts: 34 },
      { pos: 3, teamId: 'mci', name: 'Manchester City', p: 15, w: 9, d: 4, l: 2, gd: '+21', pts: 31 },
      { pos: 4, teamId: 'che', name: 'Chelsea', p: 15, w: 8, d: 4, l: 3, gd: '+15', pts: 28 },
      { pos: 5, teamId: 'avl', name: 'Aston Villa', p: 15, w: 7, d: 4, l: 4, gd: '+6', pts: 25 }
    ],
    laliga: [
      { pos: 1, teamId: 'fcb', name: 'FC Barcelona', p: 15, w: 12, d: 1, l: 2, gd: '+27', pts: 37 },
      { pos: 2, teamId: 'rma', name: 'Real Madrid', p: 15, w: 10, d: 3, l: 2, gd: '+20', pts: 33 },
      { pos: 3, teamId: 'atm', name: 'Atletico Madrid', p: 15, w: 9, d: 4, l: 2, gd: '+16', pts: 31 },
      { pos: 4, teamId: 'ath', name: 'Athletic Club', p: 15, w: 8, d: 4, l: 3, gd: '+10', pts: 28 }
    ],
    seriea: [
      { pos: 1, teamId: 'int', name: 'Inter Milan', p: 14, w: 10, d: 3, l: 1, gd: '+19', pts: 33 },
      { pos: 2, teamId: 'nap', name: 'Napoli', p: 14, w: 10, d: 2, l: 2, gd: '+14', pts: 32 },
      { pos: 3, teamId: 'ata', name: 'Atalanta', p: 14, w: 9, d: 2, l: 3, gd: '+18', pts: 29 },
      { pos: 4, teamId: 'juv', name: 'Juventus', p: 14, w: 7, d: 7, l: 0, gd: '+13', pts: 28 }
    ],
    bundesliga: [
      { pos: 1, teamId: 'bay', name: 'Bayern Munich', p: 13, w: 10, d: 3, l: 0, gd: '+29', pts: 33 },
      { pos: 2, teamId: 'lev', name: 'Bayer Leverkusen', p: 13, w: 8, d: 4, l: 1, gd: '+15', pts: 28 },
      { pos: 3, teamId: 'sge', name: 'Eintracht Frankfurt', p: 13, w: 8, d: 3, l: 2, gd: '+14', pts: 27 },
      { pos: 4, teamId: 'bvb', name: 'Borussia Dortmund', p: 13, w: 7, d: 3, l: 3, gd: '+8', pts: 24 }
    ],
    ucl: [
      { pos: 1, teamId: 'liv', name: 'Liverpool', p: 6, w: 6, d: 0, l: 0, gd: '+12', pts: 18 },
      { pos: 2, teamId: 'fcb', name: 'FC Barcelona', p: 6, w: 5, d: 0, l: 1, gd: '+14', pts: 15 },
      { pos: 3, teamId: 'ars', name: 'Arsenal', p: 6, w: 4, d: 1, l: 1, gd: '+9', pts: 13 },
      { pos: 4, teamId: 'int', name: 'Inter Milan', p: 6, w: 4, d: 1, l: 1, gd: '+6', pts: 13 },
      { pos: 5, teamId: 'bay', name: 'Bayern Munich', p: 6, w: 4, d: 0, l: 2, gd: '+9', pts: 12 },
      { pos: 6, teamId: 'rma', name: 'Real Madrid', p: 6, w: 3, d: 0, l: 3, gd: '+2', pts: 9 }
    ],
    wc: [
      { pos: 1, teamId: 'arg', name: 'Argentina', p: 6, w: 5, d: 0, l: 1, gd: '+10', pts: 15 },
      { pos: 2, teamId: 'esp', name: 'Spain', p: 6, w: 4, d: 2, l: 0, gd: '+9', pts: 14 },
      { pos: 3, teamId: 'fra', name: 'France', p: 6, w: 4, d: 1, l: 1, gd: '+7', pts: 13 },
      { pos: 4, teamId: 'bra', name: 'Brazil', p: 6, w: 3, d: 1, l: 2, gd: '+3', pts: 10 }
    ],
    ligue1: [
      { pos: 1, teamId: 'psg', name: 'Paris Saint-Germain', p: 14, w: 11, d: 3, l: 0, gd: '+26', pts: 36 },
      { pos: 2, teamId: 'om', name: 'Marseille', p: 14, w: 9, d: 2, l: 3, gd: '+14', pts: 29 },
      { pos: 3, teamId: 'asm', name: 'AS Monaco', p: 14, w: 9, d: 2, l: 3, gd: '+12', pts: 29 },
      { pos: 4, teamId: 'lil', name: 'Lille', p: 14, w: 7, d: 5, l: 2, gd: '+9', pts: 26 }
    ],
    eredivisie: [
      { pos: 1, teamId: 'psv', name: 'PSV Eindhoven', p: 14, w: 13, d: 0, l: 1, gd: '+38', pts: 39 },
      { pos: 2, teamId: 'ajx', name: 'Ajax', p: 14, w: 10, d: 2, l: 2, gd: '+18', pts: 32 },
      { pos: 3, teamId: 'fey', name: 'Feyenoord', p: 14, w: 8, d: 5, l: 1, gd: '+17', pts: 29 }
    ],
    ligaportugal: [
      { pos: 1, teamId: 'scp', name: 'Sporting CP', p: 13, w: 11, d: 0, l: 2, gd: '+31', pts: 33 },
      { pos: 2, teamId: 'ben', name: 'Benfica', p: 12, w: 10, d: 1, l: 1, gd: '+24', pts: 31 },
      { pos: 3, teamId: 'fcp', name: 'FC Porto', p: 13, w: 10, d: 0, l: 3, gd: '+20', pts: 30 }
    ],
    scottish: [
      { pos: 1, teamId: 'cel', name: 'Celtic', p: 15, w: 13, d: 2, l: 0, gd: '+37', pts: 41 },
      { pos: 2, teamId: 'abe', name: 'Aberdeen', p: 15, w: 10, d: 3, l: 2, gd: '+14', pts: 33 },
      { pos: 3, teamId: 'ran', name: 'Rangers', p: 15, w: 9, d: 2, l: 4, gd: '+15', pts: 29 }
    ],
    superlig: [
      { pos: 1, teamId: 'gal', name: 'Galatasaray', p: 14, w: 12, d: 2, l: 0, gd: '+23', pts: 38 },
      { pos: 2, teamId: 'fen', name: 'Fenerbahce', p: 14, w: 10, d: 2, l: 2, gd: '+21', pts: 32 },
      { pos: 3, teamId: 'bjk', name: 'Besiktas', p: 14, w: 7, d: 4, l: 3, gd: '+7', pts: 25 }
    ],
    uel: [
      { pos: 1, teamId: 'laz', name: 'Lazio', p: 5, w: 4, d: 1, l: 0, gd: '+9', pts: 13 },
      { pos: 2, teamId: 'ath', name: 'Athletic Club', p: 5, w: 4, d: 1, l: 0, gd: '+7', pts: 13 },
      { pos: 3, teamId: 'eint', name: 'Eintracht Frankfurt', p: 5, w: 4, d: 1, l: 0, gd: '+5', pts: 13 }
    ],
    uecl: [
      { pos: 1, teamId: 'che', name: 'Chelsea', p: 4, w: 4, d: 0, l: 0, gd: '+15', pts: 12 },
      { pos: 2, teamId: 'fio', name: 'Fiorentina', p: 4, w: 3, d: 0, l: 1, gd: '+5', pts: 9 }
    ],

    // Basketball tables: W, L, Win %, Streak
    nba: [
      { pos: 1, teamId: 'bos', name: 'Boston Celtics', w: 17, l: 4, pct: '.810', streak: 'W3' },
      { pos: 2, teamId: 'cle', name: 'Cleveland Cavaliers', w: 17, l: 4, pct: '.810', streak: 'W2' },
      { pos: 3, teamId: 'okc', name: 'Oklahoma City Thunder', w: 16, l: 5, pct: '.762', streak: 'W4' },
      { pos: 4, teamId: 'den', name: 'Denver Nuggets', w: 13, l: 7, pct: '.650', streak: 'W2' },
      { pos: 5, teamId: 'gsw', name: 'Golden State Warriors', w: 13, l: 8, pct: '.619', streak: 'W1' },
      { pos: 6, teamId: 'lal', name: 'Los Angeles Lakers', w: 12, l: 9, pct: '.571', streak: 'L1' }
    ],
    euroleague: [
      { pos: 1, teamId: 'pao', name: 'Panathinaikos', w: 10, l: 4, pct: '.714', streak: 'W3' },
      { pos: 2, teamId: 'oly', name: 'Olympiacos', w: 9, l: 5, pct: '.643', streak: 'W1' },
      { pos: 3, teamId: 'fen', name: 'Fenerbahce', w: 9, l: 5, pct: '.643', streak: 'L1' },
      { pos: 4, teamId: 'rmb', name: 'Real Madrid Baloncesto', w: 8, l: 6, pct: '.571', streak: 'L1' }
    ],
    eurocup: [
      { pos: 1, teamId: 'val', name: 'Valencia Basket', w: 9, l: 1, pct: '.900', streak: 'W5' },
      { pos: 2, teamId: 'bcl', name: 'Bahcesehir Koleji', w: 8, l: 2, pct: '.800', streak: 'W3' },
      { pos: 3, teamId: 'hapoel', name: 'Hapoel Tel Aviv', w: 7, l: 3, pct: '.700', streak: 'W1' }
    ],
    acb: [
      { pos: 1, teamId: 'uni', name: 'Unicaja Malaga', w: 8, l: 2, pct: '.800', streak: 'W2' },
      { pos: 2, teamId: 'rmb', name: 'Real Madrid Baloncesto', w: 7, l: 3, pct: '.700', streak: 'W1' },
      { pos: 3, teamId: 'val', name: 'Valencia Basket', w: 7, l: 3, pct: '.700', streak: 'L1' }
    ],
    bbl: [
      { pos: 1, teamId: 'bayb', name: 'Bayern Munich Basketball', w: 8, l: 2, pct: '.800', streak: 'W4' },
      { pos: 2, teamId: 'ulm', name: 'ratiopharm Ulm', w: 7, l: 3, pct: '.700', streak: 'W1' }
    ],
    lba: [
      { pos: 1, teamId: 'tre', name: 'Dolomiti Energia Trento', w: 9, l: 1, pct: '.900', streak: 'W3' },
      { pos: 2, teamId: 'vir', name: 'Virtus Bologna', w: 8, l: 2, pct: '.800', streak: 'W2' }
    ],
    bsl: [
      { pos: 1, teamId: 'fenb', name: 'Fenerbahce Beko', w: 8, l: 1, pct: '.889', streak: 'W6' },
      { pos: 2, teamId: 'efes', name: 'Anadolu Efes', w: 7, l: 2, pct: '.778', streak: 'W2' }
    ]
  },

  news: [
    {
      id: 'n1',
      sport: 'soccer',
      category: 'Premier League',
      headline: 'Title Race Thriller: Arsenal and Liverpool Trade Blows in Four-Goal Classic',
      summary: 'Bukayo Saka and Mohamed Salah headline a breathless clash at the Emirates as both title contenders refuse to blink.',
      timePosted: '14m ago',
      readTime: '4 min read',
      featured: true,
      accent: '#00ff87',
      body: [
        'Under the floodlights in North London, Arsenal and Liverpool delivered the kind of high-wire tactical battle that defines modern Premier League title races.',
        'Bukayo Saka opened the scoring inside 12 minutes with a crisp near-post finish, before Virgil van Dijk leveled from a towering set-piece header.',
        'Martin Odegaard restored the Gunners lead just before halftime, only for Mohamed Salah to finish a clinical counter-attack past the hour mark.'
      ]
    },
    {
      id: 'n2',
      sport: 'basketball',
      category: 'NBA',
      headline: 'Celtics vs. Lakers Goes Down to the Wire as Tatum and LeBron Duel',
      summary: 'Boston leans on five-out spacing while Los Angeles attacks the rim behind Anthony Davis in a statement fourth quarter.',
      timePosted: '28m ago',
      readTime: '3 min read',
      featured: true,
      accent: '#ff6b1a',
      body: [
        'TD Garden was electric from the opening tip as the Boston Celtics and Los Angeles Lakers renewed their storied rivalry.',
        'Jayson Tatum knocked down key perimeter jumpers early, while LeBron James orchestrated the Lakers half-court offense with surgical precision.',
        'With under five minutes remaining in the fourth quarter, every possession has carried playoff intensity.'
      ]
    },
    {
      id: 'n3',
      sport: 'soccer',
      category: 'La Liga',
      headline: 'Lamine Yamal Inspires Barcelona Comeback at the Bernabeu',
      summary: 'The teenage winger curled home a sensational second-half strike to tilt El Clasico in Barcelona’s favor.',
      timePosted: '1h ago',
      readTime: '5 min read',
      featured: false,
      accent: '#00ff87',
      body: [
        'Barcelona showed remarkable composure on the road, absorbing Real Madrid’s transition threat before striking twice through Robert Lewandowski and Lamine Yamal.',
        'Hansi Flick’s high defensive line forced seven offsides while Pedri dictated the tempo in midfield.'
      ]
    },
    {
      id: 'n4',
      sport: 'basketball',
      category: 'NBA',
      headline: 'Nikola Jokic Posts Another 30-Point Triple-Double as Nuggets Surge',
      summary: 'Denver’s MVP center continues to bend defenses with effortless playmaking and 52% team shooting.',
      timePosted: '3h ago',
      readTime: '3 min read',
      featured: false,
      accent: '#ff6b1a',
      body: [
        'Nikola Jokic finished with 30 points, 13 rebounds, and 10 assists in Denver’s latest victory, picking apart double-teams with laser cross-court passes.',
        'Jamal Murray added 19 points as the Nuggets climbed firmly into the Western Conference top four.'
      ]
    },
    {
      id: 'n5',
      sport: 'soccer',
      category: 'Champions League',
      headline: 'San Siro Braces for Heavyweight Clash Between Inter and Bayern',
      summary: 'Simone Inzaghi’s three-back structure meets Harry Kane and Jamal Musiala in a pivotal European night.',
      timePosted: '5h ago',
      readTime: '4 min read',
      featured: false,
      accent: '#00ff87',
      body: [
        'Both Inter Milan and Bayern Munich enter tonight’s Champions League showdown in top domestic form.',
        'Watch for the midfield battle between Nicolo Barella and Joshua Kimmich as both clubs look to lock down automatic knockout qualification.'
      ]
    },
    {
      id: 'n6',
      sport: 'basketball',
      category: 'EuroLeague',
      headline: 'Panathinaikos Riding Three-Game Win Streak Ahead of Real Madrid Visit',
      summary: 'Kendrick Nunn’s perimeter scoring has turned OAKA into one of the toughest road venues in Europe.',
      timePosted: '7h ago',
      readTime: '3 min read',
      featured: false,
      accent: '#ff6b1a',
      body: [
        'Panathinaikos sit atop the EuroLeague standings at 10-4 behind Kendrick Nunn’s 19.8 points per game and Mathias Lessort’s dominance in the paint.',
        'Real Madrid Baloncesto arrives in Athens looking to snap their road skid behind Facundo Campazzo.'
      ]
    }
  ],

  transfers: [
    {
      id: 't1',
      player: 'Florian Wirtz',
      position: 'AM',
      age: 21,
      fromClub: 'Bayer Leverkusen',
      fromColor: '#E32221',
      toClub: 'Bayern Munich',
      toColor: '#DC052D',
      fee: '€120M',
      status: 'Rumor',
      date: '2h ago'
    },
    {
      id: 't2',
      player: 'Viktor Gyokeres',
      position: 'ST',
      age: 26,
      fromClub: 'Sporting CP',
      fromColor: '#008057',
      toClub: 'Arsenal',
      toColor: '#EF0107',
      fee: '€85M',
      status: 'Advanced',
      date: '5h ago'
    },
    {
      id: 't3',
      player: 'Trent Alexander-Arnold',
      position: 'RB',
      age: 26,
      fromClub: 'Liverpool',
      fromColor: '#C8102E',
      toClub: 'Real Madrid',
      toColor: '#FEBE10',
      fee: 'Free',
      status: 'Rumor',
      date: '1d ago'
    },
    {
      id: 't4',
      player: 'Omar Marmoush',
      position: 'FW',
      age: 25,
      fromClub: 'Eintracht Frankfurt',
      fromColor: '#E1000F',
      toClub: 'Manchester City',
      toColor: '#6CABDD',
      fee: '€65M',
      status: 'Confirmed',
      date: '2d ago'
    },
    {
      id: 't5',
      player: 'Nico Williams',
      position: 'LW',
      age: 22,
      fromClub: 'Athletic Club',
      fromColor: '#EE2523',
      toClub: 'FC Barcelona',
      toColor: '#A50044',
      fee: '€58M',
      status: 'Advanced',
      date: '3d ago'
    }
  ]
};
