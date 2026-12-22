import { useEffect, useState, useRef } from 'react';
import { supabase } from './lib/supabase';
import {
  Heart,
  Trophy,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  Calendar,
  Lock,
  PlusCircle,
  LogIn,
  LogOut,
  X,
  Menu,
  Pin,
  AlertCircle,
  Users,
  Trash2,
  Clock,
  LayoutGrid,
  RefreshCw,
  HelpCircle,
  MessageSquare,
  Send,
  Shield,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  Settings,
  UserMinus,
  ExternalLink,
  Copy,
  Check,
  Share2,
  Upload,
  Image as ImageIcon,
  Star
} from 'lucide-react';

const bleLogo = '/sponsors/ble.png';
const jacLogo = '/sponsors/jac.png';
const smiLogo = '/sponsors/smi.png';
const lcbLogo = '/sponsors/lcb.png';
const tkaLogo = '/sponsors/tka.png';

const BLENDSMITHS_URL =
  'https://www.blendsmiths.com/?srsltid=AY6E962gKLDxz1trkuFjGS9fqM6FM7oCoJiJV08frMifScCLGMsULT1Z';

const PENDING_JOIN_STORAGE_KEY = 'lms_pending_join_invite_code';
const LAST_LEAGUE_STORAGE_KEY = 'lms_last_active_league_id';

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage restrictions
  }
}

function safeRemoveStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

function parseExtraLifeRoundsInput(raw) {
  if (!raw) return [];
  const nums = String(raw)
    .split(/[\s,;]+/)
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 60);
  return Array.from(new Set(nums)).sort((a, b) => a - b);
}

function getSafeTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  } catch {
    return 'Local Time';
  }
}

function formatCountdown(targetDate, nowMs) {
  if (!targetDate || isNaN(targetDate.getTime())) return null;
  const diffMs = targetDate.getTime() - nowMs;
  if (diffMs <= 0) return null;

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return `${totalSec}s`;
}

function SportBallIcon({ sport, className = 'w-4 h-4' }) {
  if (sport === 'AFL') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="6"
          transform="rotate(-35 12 12)"
          fill="#DC2626"
          stroke="#FCA5A5"
          strokeWidth="1.5"
        />
        <path
          d="M8.5 14.5L15.5 9.5M10.5 11.2L11.8 13M12.5 9.8L13.8 11.6"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (sport === 'NRL') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <ellipse
          cx="12"
          cy="12"
          rx="9.5"
          ry="5.8"
          transform="rotate(-35 12 12)"
          fill="#D97706"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 15.2C10.5 14.8 13.5 12.8 16.5 8.8M9 11L13 13"
          stroke="#FFFBEB"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
      <polygon points="12,8.2 15.2,10.5 14,14.2 10,14.2 8.8,10.5" fill="#0F172A" />
      <path
        d="M12 3V8.2M20.5 9.2L15.2 10.5M17.5 19.2L14 14.2M6.5 19.2L10 14.2M3.5 9.2L8.8 10.5"
        stroke="#0F172A"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Eliminated Player Face with X Eyes
function EliminatedFaceIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill="#4C0519"
        stroke="#FB7185"
        strokeWidth="1.8"
      />
      <path
        d="M7.5 8.5L10.3 11.3M10.3 8.5L7.5 11.3"
        stroke="#FDA4AF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M13.7 8.5L16.5 11.3M16.5 8.5L13.7 11.3"
        stroke="#FDA4AF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M8.5 16H15.5"
        stroke="#FDA4AF"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Visual Hearts + Red Crosses (expands dynamically for bonus lives: 3 -> 4 -> 5)
function LivesDisplay({ remainingLives, totalLives, size = 'sm' }) {
  const safeTotal = Math.max(Number(totalLives || 1), Number(remainingLives || 0), 1);
  const safeRemaining = Math.max(0, Number(remainingLives || 0));
  const iconClass = size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5';
  const faceClass = size === 'xs' ? 'w-5 h-5' : 'w-6 h-6';

  if (safeRemaining <= 0) {
    return (
      <div className="inline-flex items-center justify-center" title="Eliminated (0 lives left)">
        <EliminatedFaceIcon className={faceClass} />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 flex-wrap justify-center" title={`${safeRemaining} lives left`}>
      {Array.from({ length: safeTotal }).map((_, i) =>
        i < safeRemaining ? (
          <Heart
            key={i}
            className={`${iconClass} fill-rose-500 text-rose-500 shrink-0`}
          />
        ) : (
          <span
            key={i}
            className="inline-flex items-center justify-center rounded-full bg-rose-950/90 border border-rose-500/70 p-0.5 shrink-0"
            title="Life Lost"
          >
            <X className="w-2.5 h-2.5 text-rose-400 stroke-[3]" />
          </span>
        )
      )}
    </div>
  );
}

const FALLBACK_TEAMS = {
  NRL: [
    { id: 'nrl-1', name: 'Brisbane Broncos', short_code: 'BRI', league: 'NRL' },
    { id: 'nrl-2', name: 'Canberra Raiders', short_code: 'CAN', league: 'NRL' },
    { id: 'nrl-3', name: 'Canterbury-Bankstown Bulldogs', short_code: 'CBY', league: 'NRL' },
    { id: 'nrl-4', name: 'Cronulla-Sutherland Sharks', short_code: 'CRO', league: 'NRL' },
    { id: 'nrl-5', name: 'Dolphins', short_code: 'DOL', league: 'NRL' },
    { id: 'nrl-6', name: 'Gold Coast Titans', short_code: 'GLD', league: 'NRL' },
    { id: 'nrl-7', name: 'Manly Warringah Sea Eagles', short_code: 'MAN', league: 'NRL' },
    { id: 'nrl-8', name: 'Melbourne Storm', short_code: 'MST', league: 'NRL' },
    { id: 'nrl-9', name: 'New Zealand Warriors', short_code: 'NZW', league: 'NRL' },
    { id: 'nrl-10', name: 'Newcastle Knights', short_code: 'NCL', league: 'NRL' },
    { id: 'nrl-11', name: 'North Queensland Cowboys', short_code: 'NQL', league: 'NRL' },
    { id: 'nrl-12', name: 'Parramatta Eels', short_code: 'PAR', league: 'NRL' },
    { id: 'nrl-13', name: 'Penrith Panthers', short_code: 'PEN', league: 'NRL' },
    { id: 'nrl-14', name: 'South Sydney Rabbitohs', short_code: 'SOU', league: 'NRL' },
    { id: 'nrl-15', name: 'St. George Illawarra Dragons', short_code: 'SGI', league: 'NRL' },
    { id: 'nrl-16', name: 'Sydney Roosters', short_code: 'SYR', league: 'NRL' },
    { id: 'nrl-17', name: 'Wests Tigers', short_code: 'WST', league: 'NRL' },
    { id: 'nrl-18', name: 'Perth Bears', short_code: 'PER', league: 'NRL' }
  ],
  AFL: [
    { id: 'afl-1', name: 'Adelaide Crows', short_code: 'ADE', league: 'AFL' },
    { id: 'afl-2', name: 'Brisbane Lions', short_code: 'BRL', league: 'AFL' },
    { id: 'afl-3', name: 'Carlton Blues', short_code: 'CAR', league: 'AFL' },
    { id: 'afl-4', name: 'Collingwood Magpies', short_code: 'COL', league: 'AFL' },
    { id: 'afl-5', name: 'Essendon Bombers', short_code: 'ESS', league: 'AFL' },
    { id: 'afl-6', name: 'Fremantle Dockers', short_code: 'FRE', league: 'AFL' },
    { id: 'afl-7', name: 'Geelong Cats', short_code: 'GEE', league: 'AFL' },
    { id: 'afl-8', name: 'Gold Coast Suns', short_code: 'GCS', league: 'AFL' },
    { id: 'afl-9', name: 'GWS Giants', short_code: 'GWS', league: 'AFL' },
    { id: 'afl-10', name: 'Hawthorn Hawks', short_code: 'HAW', league: 'AFL' },
    { id: 'afl-11', name: 'Melbourne Demons', short_code: 'MEL', league: 'AFL' },
    { id: 'afl-12', name: 'North Melbourne Kangaroos', short_code: 'NTH', league: 'AFL' },
    { id: 'afl-13', name: 'Port Adelaide Power', short_code: 'PTA', league: 'AFL' },
    { id: 'afl-14', name: 'Richmond Tigers', short_code: 'RIC', league: 'AFL' },
    { id: 'afl-15', name: 'St Kilda Saints', short_code: 'STK', league: 'AFL' },
    { id: 'afl-16', name: 'Sydney Swans', short_code: 'SYD', league: 'AFL' },
    { id: 'afl-17', name: 'West Coast Eagles', short_code: 'WCE', league: 'AFL' },
    { id: 'afl-18', name: 'Western Bulldogs', short_code: 'WBD', league: 'AFL' }
  ],
  EPL: [
    { id: 'epl-1', name: 'AFC Bournemouth', short_code: 'BOU', league: 'EPL' },
    { id: 'epl-2', name: 'Arsenal', short_code: 'ARS', league: 'EPL' },
    { id: 'epl-3', name: 'Aston Villa', short_code: 'AVL', league: 'EPL' },
    { id: 'epl-4', name: 'Brentford', short_code: 'BRE', league: 'EPL' },
    { id: 'epl-5', name: 'Brighton & Hove Albion', short_code: 'BHA', league: 'EPL' },
    { id: 'epl-6', name: 'Chelsea', short_code: 'CHE', league: 'EPL' },
    { id: 'epl-7', name: 'Coventry City', short_code: 'COV', league: 'EPL' },
    { id: 'epl-8', name: 'Crystal Palace', short_code: 'CRY', league: 'EPL' },
    { id: 'epl-9', name: 'Everton', short_code: 'EVE', league: 'EPL' },
    { id: 'epl-10', name: 'Fulham', short_code: 'FUL', league: 'EPL' },
    { id: 'epl-11', name: 'Hull City', short_code: 'HUL', league: 'EPL' },
    { id: 'epl-12', name: 'Ipswich Town', short_code: 'IPS', league: 'EPL' },
    { id: 'epl-13', name: 'Leeds United', short_code: 'LEE', league: 'EPL' },
    { id: 'epl-14', name: 'Liverpool', short_code: 'LIV', league: 'EPL' },
    { id: 'epl-15', name: 'Manchester City', short_code: 'MCI', league: 'EPL' },
    { id: 'epl-16', name: 'Manchester United', short_code: 'MUN', league: 'EPL' },
    { id: 'epl-17', name: 'Newcastle United', short_code: 'NEW', league: 'EPL' },
    { id: 'epl-18', name: 'Nottingham Forest', short_code: 'NFO', league: 'EPL' },
    { id: 'epl-19', name: 'Sunderland', short_code: 'SUN', league: 'EPL' },
    { id: 'epl-20', name: 'Tottenham Hotspur', short_code: 'TOT', league: 'EPL' }
  ]
};

function getActiveSeasonInfo(sportCode) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;

  if (sportCode === 'EPL') {
    const startYear = month >= 7 ? year : year - 1;
    const endShort = String(startYear + 1).slice(-2);
    return {
      label: `${startYear}-${endShort}`,
      sportsDbSeason: `${startYear}-${startYear + 1}`,
      footballDataSeason: String(startYear),
    };
  }

  const targetYear = month >= 11 ? year + 1 : year;
  return {
    label: String(targetYear),
    sportsDbSeason: String(targetYear),
  };
}

function detectCurrentLeagueRound(sportCode, fixturesList) {
  const nowMs = Date.now();
  const sportFixtures = (fixturesList || []).filter((f) => f.sport === sportCode);

  if (sportFixtures.length > 0) {
    const roundInfo = new Map();
    sportFixtures.forEach((f) => {
      const r = Number(f.round_number);
      const t = new Date(f.kickoff_utc).getTime();
      const finished = String(f.status || '').toUpperCase() === 'FINISHED';
      if (!isNaN(r) && !isNaN(t)) {
        const existing = roundInfo.get(r);
        if (!existing) {
          roundInfo.set(r, { earliest: t, anyFinished: finished });
        } else {
          if (t < existing.earliest) existing.earliest = t;
          if (finished) existing.anyFinished = true;
        }
      }
    });

    const sortedRounds = Array.from(roundInfo.entries()).sort((a, b) => a[0] - b[0]);
    const unstartedUpcoming = sortedRounds.find(
      ([, info]) => info.earliest > nowMs && !info.anyFinished
    );
    if (unstartedUpcoming) return unstartedUpcoming[0];

    const anyFuture = sortedRounds.find(([, info]) => info.earliest > nowMs);
    if (anyFuture) return anyFuture[0];

    if (sortedRounds.length > 0) {
      return sortedRounds[sortedRounds.length - 1][0] + 1;
    }
  }

  return 1;
}

const TEAM_NAME_ALIASES = {
  'brisbane broncos': 'BRI', 'broncos': 'BRI',
  'canberra raiders': 'CAN', 'raiders': 'CAN',
  'canterbury-bankstown bulldogs': 'CBY', 'canterbury bulldogs': 'CBY', 'bulldogs': 'CBY',
  'cronulla-sutherland sharks': 'CRO', 'cronulla sharks': 'CRO', 'sharks': 'CRO',
  'dolphins': 'DOL', 'redcliffe dolphins': 'DOL',
  'gold coast titans': 'GLD', 'titans': 'GLD',
  'manly warringah sea eagles': 'MAN', 'manly sea eagles': 'MAN', 'sea eagles': 'MAN',
  'melbourne storm': 'MST', 'storm': 'MST',
  'new zealand warriors': 'NZW', 'nz warriors': 'NZW', 'warriors': 'NZW',
  'newcastle knights': 'NCL', 'knights': 'NCL',
  'north queensland cowboys': 'NQL', 'cowboys': 'NQL',
  'parramatta eels': 'PAR', 'eels': 'PAR',
  'penrith panthers': 'PEN', 'panthers': 'PEN',
  'perth bears': 'PER', 'bears': 'PER', 'western bears': 'PER',
  'south sydney rabbitohs': 'SOU', 'rabbitohs': 'SOU',
  'st. george illawarra dragons': 'SGI', 'st george illawarra dragons': 'SGI', 'dragons': 'SGI',
  'sydney roosters': 'SYR', 'roosters': 'SYR',
  'wests tigers': 'WST', 'tigers': 'WST',

  'adelaide crows': 'ADE', 'adelaide': 'ADE',
  'brisbane lions': 'BRL', 'brisbane': 'BRL',
  'carlton blues': 'CAR', 'carlton': 'CAR',
  'collingwood magpies': 'COL', 'collingwood': 'COL',
  'essendon bombers': 'ESS', 'essendon': 'ESS',
  'fremantle dockers': 'FRE', 'fremantle': 'FRE',
  'geelong cats': 'GEE', 'geelong': 'GEE',
  'gold coast suns': 'GCS', 'gold coast': 'GCS',
  'gws giants': 'GWS', 'greater western sydney giants': 'GWS', 'greater western sydney': 'GWS', 'gws': 'GWS',
  'hawthorn hawks': 'HAW', 'hawthorn': 'HAW',
  'melbourne demons': 'MEL', 'melbourne': 'MEL',
  'north melbourne kangaroos': 'NTH', 'north melbourne': 'NTH',
  'port adelaide power': 'PTA', 'port adelaide': 'PTA',
  'richmond tigers': 'RIC', 'richmond': 'RIC',
  'st kilda saints': 'STK', 'st kilda': 'STK', 'st. kilda': 'STK',
  'sydney swans': 'SYD', 'sydney': 'SYD',
  'west coast eagles': 'WCE', 'west coast': 'WCE',
  'western bulldogs': 'WBD', 'footscray': 'WBD',

  'afc bournemouth': 'BOU', 'bournemouth': 'BOU', 'bou': 'BOU',
  'arsenal': 'ARS', 'arsenal fc': 'ARS', 'ars': 'ARS',
  'aston villa': 'AVL', 'aston villa fc': 'AVL', 'avl': 'AVL',
  'brentford': 'BRE', 'brentford fc': 'BRE', 'bre': 'BRE',
  'brighton & hove albion': 'BHA', 'brighton and hove albion': 'BHA',
  'brighton & hove albion fc': 'BHA', 'brighton hove albion': 'BHA', 'brighton': 'BHA', 'bha': 'BHA',
  'burnley': 'BUR', 'burnley fc': 'BUR', 'bur': 'BUR',
  'chelsea': 'CHE', 'chelsea fc': 'CHE', 'che': 'CHE',
  'coventry city': 'COV', 'coventry city fc': 'COV', 'coventry': 'COV', 'cov': 'COV',
  'crystal palace': 'CRY', 'crystal palace fc': 'CRY', 'cry': 'CRY',
  'everton': 'EVE', 'everton fc': 'EVE', 'eve': 'EVE',
  'fulham': 'FUL', 'fulham fc': 'FUL', 'ful': 'FUL',
  'hull city': 'HUL', 'hull city afc': 'HUL', 'hull': 'HUL', 'hul': 'HUL',
  'ipswich town': 'IPS', 'ipswich town fc': 'IPS', 'ipswich': 'IPS', 'ips': 'IPS',
  'leeds united': 'LEE', 'leeds united fc': 'LEE', 'leeds': 'LEE', 'lee': 'LEE',
  'leicester city': 'LEI', 'leicester city fc': 'LEI', 'leicester': 'LEI', 'lei': 'LEI',
  'liverpool': 'LIV', 'liverpool fc': 'LIV', 'liv': 'LIV',
  'manchester city': 'MCI', 'manchester city fc': 'MCI', 'man city': 'MCI', 'mci': 'MCI',
  'manchester united': 'MUN', 'manchester united fc': 'MUN', 'man united': 'MUN', 'man utd': 'MUN', 'mun': 'MUN',
  'newcastle united': 'NEW', 'newcastle united fc': 'NEW', 'newcastle': 'NEW', 'new': 'NEW',
  'nottingham forest': 'NFO', 'nottingham forest fc': 'NFO', 'nottingham': 'NFO', "nott'm forest": 'NFO', 'nfo': 'NFO',
  'sheffield united': 'SHU', 'sheffield united fc': 'SHU', 'sheffield utd': 'SHU', 'shu': 'SHU',
  'southampton': 'SOU', 'southampton fc': 'SOU',
  'sunderland': 'SUN', 'sunderland afc': 'SUN', 'sun': 'SUN',
  'tottenham hotspur': 'TOT', 'tottenham hotspur fc': 'TOT', 'tottenham': 'TOT', 'spurs': 'TOT', 'tot': 'TOT',
  'west ham united': 'WHU', 'west ham united fc': 'WHU', 'west ham': 'WHU', 'whu': 'WHU',
  'wolverhampton wanderers': 'WOL', 'wolverhampton wanderers fc': 'WOL', 'wolverhampton': 'WOL', 'wolves': 'WOL', 'wol': 'WOL',
};

function resolveTeamShortCode(rawName, teamsList) {
  if (!rawName) return null;
  const cleaned = String(rawName).trim().toLowerCase();
  if (TEAM_NAME_ALIASES[cleaned]) return TEAM_NAME_ALIASES[cleaned];

  const exactMatch = teamsList.find(
    (t) =>
      t.name.toLowerCase() === cleaned ||
      t.short_code.toLowerCase() === cleaned
  );
  if (exactMatch) return exactMatch.short_code;

  const partialMatch = teamsList.find(
    (t) =>
      cleaned.includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(cleaned)
  );
  return partialMatch ? partialMatch.short_code : null;
}

function formatLocalKickoff(dateObj) {
  if (!dateObj || isNaN(dateObj.getTime())) return 'TBD';
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(dateObj);
  } catch {
    return dateObj.toUTCString().slice(0, 22);
  }
}

function formatMessageTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

function getDefaultRoundKickoffUTC(sport, compRoundNumber, actualLeagueRound, dbSchedules) {
  const override = dbSchedules?.[Number(actualLeagueRound)];
  if (override) {
    return new Date(override);
  }

  const now = new Date();
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 15, 0, 0));
  const dayOfWeek = base.getUTCDay();
  const daysUntilSat = (6 - dayOfWeek + 7) % 7 || 7;
  base.setUTCDate(base.getUTCDate() + daysUntilSat + (Number(compRoundNumber) - 1) * 7);

  if (sport === 'NRL' || sport === 'AFL') {
    base.setUTCHours(9, 0, 0, 0);
  }

  return base;
}

function buildRoundMatchups(
  teamsList,
  sportCode,
  compRoundNumber,
  actualLeagueRound,
  dbFixtures
) {
  if (!teamsList || teamsList.length < 2) {
    return { matches: [], byeTeam: null, isReleased: false };
  }

  const byShortCode = new Map(teamsList.map((t) => [t.short_code, t]));
  const roundDbFixtures = (dbFixtures || []).filter(
    (f) => Number(f.round_number) === Number(actualLeagueRound)
  );

  if (roundDbFixtures.length === 0) {
    return { matches: [], byeTeam: null, isReleased: false };
  }

  const usedIds = new Set();
  const matches = [];

  roundDbFixtures.forEach((f, idx) => {
    const home = byShortCode.get(f.home_short_code);
    const away = byShortCode.get(f.away_short_code);
    if (home && away) {
      usedIds.add(String(home.id));
      usedIds.add(String(away.id));
      matches.push({
        id: f.id || `db-match-${actualLeagueRound}-${idx}`,
        home,
        away,
        kickoffUTC: new Date(f.kickoff_utc),
        status: f.status || 'SCHEDULED',
        winnerShortCode: f.winner_short_code || null,
        isDraw: Boolean(f.is_draw),
        homeScore: f.home_score ?? null,
        awayScore: f.away_score ?? null
      });
    }
  });

  const expectedMatchCount = Math.floor(teamsList.length / 2);
  const byeTeam =
    teamsList.length % 2 === 1 && matches.length >= expectedMatchCount
      ? teamsList.find((t) => !usedIds.has(String(t.id))) || null
      : null;

  matches.sort((a, b) => a.kickoffUTC - b.kickoffUTC);
  return { matches, byeTeam, isReleased: matches.length > 0 };
}

function findActiveCompRound(
  teamsList,
  sportCode,
  startLeagueRound,
  fixturesList,
  schedulesMap
) {
  const nowMs = Date.now();
  const maxRounds = Math.max((teamsList?.length || 20) * 2, 38);
  const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

  for (let compRnd = 1; compRnd <= maxRounds; compRnd++) {
    const actualRnd = Number(startLeagueRound || 1) + (compRnd - 1);
    const { matches } = buildRoundMatchups(
      teamsList,
      sportCode,
      compRnd,
      actualRnd,
      fixturesList
    );

    if (matches.length > 0) {
      const firstKickoffMs = matches[0].kickoffUTC.getTime();
      const lastKickoffMs = matches[matches.length - 1].kickoffUTC.getTime();
      if (nowMs <= lastKickoffMs + 3 * 3600 * 1000 || nowMs < firstKickoffMs) {
        return compRnd;
      }
    } else {
      const fallbackStart = getDefaultRoundKickoffUTC(
        sportCode,
        compRnd,
        actualRnd,
        schedulesMap
      ).getTime();
      if (nowMs <= fallbackStart + THREE_DAYS_MS) {
        return compRnd;
      }
    }
  }

  return 1;
}

function getCycleNumber(compRoundNumber, totalTeamsCount) {
  const poolSize = Math.max(Number(totalTeamsCount || 18), 1);
  return Math.floor((Math.max(Number(compRoundNumber || 1), 1) - 1) / poolSize) + 1;
}

function buildInviteUrl(inviteCode) {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://survivor-league-flax.vercel.app';
  return `${origin}/?join=${encodeURIComponent(String(inviteCode || '').trim().toUpperCase())}`;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [profile, setProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeModal, setActiveModal] = useState(null);
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [activeTab, setActiveTab] = useState('picks');

  const [copiedCode, setCopiedCode] = useState('');
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [myLeagues, setMyLeagues] = useState([]);
  const [lobbyTipStatus, setLobbyTipStatus] = useState({});

  const [activeEntry, setActiveEntry] = useState(null);
  const [setupStep, setSetupStep] = useState('league');
  const [selectedLeague, setSelectedLeague] = useState(null);

  // Champion Victory Popup State
  const [championPopupLeague, setChampionPopupLeague] = useState(null);

  // Create League Form State
  const [formCompName, setFormCompName] = useState('');
  const [formInviteCode, setFormInviteCode] = useState('');
  const [formSport, setFormSport] = useState('EPL');
  const [formLives, setFormLives] = useState(3);
  const [formGameMode, setFormGameMode] = useState('standard');
  const [formDrawShields, setFormDrawShields] = useState(1);
  const [formDoubleChances, setFormDoubleChances] = useState(1);
  const [formExtraLifeRoundsInput, setFormExtraLifeRoundsInput] = useState('');
  const [formLogoFile, setFormLogoFile] = useState(null);
  const [formLogoPreview, setFormLogoPreview] = useState('');
  const [creatingLeague, setCreatingLeague] = useState(false);
  const [formError, setFormError] = useState('');

  // Admin / League Management State
  const [adminBusy, setAdminBusy] = useState(false);
  const [confirmCloseComp, setConfirmCloseComp] = useState(false);
  const [uploadingLeagueLogo, setUploadingLeagueLogo] = useState(false);
  const [manageExtraLifeInput, setManageExtraLifeInput] = useState('');

  const [leagueMessages, setLeagueMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const chatBottomRef = useRef(null);

  const [teams, setTeams] = useState([]);
  const [dbFixtures, setDbFixtures] = useState([]);
  const [picks, setPicks] = useState([]);
  const [leagueMembers, setLeagueMembers] = useState([]);
  const [allLeaguePicks, setAllLeaguePicks] = useState([]);
  const [roundSchedules, setRoundSchedules] = useState({});
  const [currentRound, setCurrentRound] = useState(1);
  const [loading, setLoading] = useState(false);
  const [syncingFixtures, setSyncingFixtures] = useState(false);
  const [pickBusy, setPickBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const scoringRunningRef = useRef(false);

  const LEAGUE_CONFIG = {
    NRL: { name: 'National Rugby League', roundLabel: 'Round', shortRound: 'Rd' },
    AFL: { name: 'Australian Football League', roundLabel: 'Round', shortRound: 'Rd' },
    EPL: { name: 'English Premier League', roundLabel: 'Matchweek', shortRound: 'MW' },
  };

  const userTimeZone = getSafeTimeZone();

  const closeMobileSidebar = () => {
    setSidebarPinned(false);
    setSidebarHovered(false);
  };

  async function uploadLeagueLogoFile(file, ownerId) {
    if (!file || !ownerId) return null;
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const filePath = `${ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from('league-logos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadErr) {
      throw new Error(uploadErr.message);
    }

    const { data } = supabase.storage.from('league-logos').getPublicUrl(filePath);
    return data?.publicUrl || null;
  }

  const handleFormLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setFormError('Please choose an image smaller than 4 MB.');
      return;
    }
    setFormError('');
    setFormLogoFile(file);
    try {
      setFormLogoPreview(URL.createObjectURL(file));
    } catch {
      setFormLogoPreview('');
    }
  };

  const handleUpdateExistingLeagueLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isLeagueCreator || !activeEntry?.compId || uploadingLeagueLogo) return;
    if (file.size > 4 * 1024 * 1024) {
      setStatusMessage('Please choose a league logo image smaller than 4 MB.');
      return;
    }

    setUploadingLeagueLogo(true);
    try {
      const publicUrl = await uploadLeagueLogoFile(file, session.user.id);
      if (!publicUrl) return;

      const { error } = await supabase
        .from('leagues')
        .update({ logo_url: publicUrl })
        .eq('id', activeEntry.compId);

      if (error) {
        setStatusMessage(`Could not update league logo: ${error.message}`);
        return;
      }

      setActiveEntry((prev) => (prev ? { ...prev, logoUrl: publicUrl } : prev));
      await fetchUserProfileAndLeagues(session.user, false);
      setStatusMessage('League logo updated!');
    } catch (err) {
      setStatusMessage(`Logo upload failed: ${err?.message || 'Check storage bucket setup'}`);
    } finally {
      setUploadingLeagueLogo(false);
    }
  };

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const joinParam = params.get('join');
      if (joinParam && joinParam.trim()) {
        const cleanCode = joinParam.trim().toUpperCase();
        safeSetStorage(PENDING_JOIN_STORAGE_KEY, cleanCode);
        setFormInviteCode(cleanCode);
        const cleanUrl = `${window.location.origin}${window.location.pathname}`;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  const handleCopyInviteLink = async (inviteCode, compName = '') => {
    if (!inviteCode) return;
    const url = buildInviteUrl(inviteCode);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedCode(inviteCode);
      setStatusMessage(
        `Invite link copied${compName ? ` for ${compName}` : ''}! Share it with friends: ${url}`
      );
      setTimeout(() => {
        setCopiedCode((prev) => (prev === inviteCode ? '' : prev));
      }, 2500);
    } catch {
      setStatusMessage(`Invite Link: ${url}`);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!session?.user?.id || myLeagues.length === 0) {
      setLobbyTipStatus({});
      return;
    }
    let cancelled = false;

    async function loadLobbyTipIndicators() {
      try {
        const leagueIds = myLeagues.map((m) => m.league_id).filter(Boolean);
        if (leagueIds.length === 0) return;

        const [myPicksRes, allFixRes] = await Promise.all([
          supabase
            .from('picks')
            .select('league_id, round_number')
            .eq('user_id', session.user.id)
            .in('league_id', leagueIds),
          supabase.from('fixtures').select('sport, round_number, kickoff_utc, status')
        ]);

        if (cancelled) return;

        const fixList = allFixRes.data || [];
        const myPicksList = myPicksRes.data || [];
        const statusMap = {};

        myLeagues.forEach((m) => {
          const isElim = Number(m.lives) <= 0 || m.status === 'eliminated';
          if (isElim) {
            statusMap[m.league_id] = 'eliminated';
            return;
          }
          const sport = m.leagues?.sport || 'NRL';
          const startRnd = Number(m.leagues?.start_round || 1);
          const nextActualRnd = detectCurrentLeagueRound(sport, fixList);
          const compRnd = Math.max(1, nextActualRnd - startRnd + 1);
          const hasPick = myPicksList.some(
            (p) => p.league_id === m.league_id && Number(p.round_number) === compRnd
          );
          statusMap[m.league_id] = hasPick ? 'tipped' : 'needs_tip';
        });

        setLobbyTipStatus(statusMap);
      } catch {
        // Non-blocking indicator
      }
    }

    loadLobbyTipIndicators();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, myLeagues]);

  const startLeagueRound = Number(activeEntry?.startRound || 1);
  const getActualLeagueRound = (compRoundNum) =>
    startLeagueRound + (Number(compRoundNum) - 1);

  const getRoundBracketLabel = (compRoundNum, compact = false) => {
    const sportCode = activeEntry?.league || 'NRL';
    const word = compact
      ? LEAGUE_CONFIG[sportCode]?.shortRound || 'Rd'
      : LEAGUE_CONFIG[sportCode]?.roundLabel || 'Round';
    const actual = getActualLeagueRound(compRoundNum);
    return `${word} ${actual}`;
  };

  const actualCurrentLeagueRound = getActualLeagueRound(currentRound);

  const {
    matches: roundMatches,
    byeTeam: roundByeTeam,
    isReleased: areRoundFixturesReleased
  } = buildRoundMatchups(
    teams,
    activeEntry?.league || 'NRL',
    currentRound,
    actualCurrentLeagueRound,
    dbFixtures
  );

  const getRoundFirstKickoff = (compRoundNum) => {
    const sportCode = activeEntry?.league || 'NRL';
    const actualRound = getActualLeagueRound(compRoundNum);
    const { matches } = buildRoundMatchups(
      teams,
      sportCode,
      compRoundNum,
      actualRound,
      dbFixtures
    );
    if (matches.length > 0) {
      return matches[0].kickoffUTC;
    }
    return getDefaultRoundKickoffUTC(sportCode, compRoundNum, actualRound, roundSchedules);
  };

  const isRoundStarted = (compRoundNum) => {
    const sportCode = activeEntry?.league || 'NRL';
    const actualRound = getActualLeagueRound(compRoundNum);
    const { matches } = buildRoundMatchups(
      teams,
      sportCode,
      compRoundNum,
      actualRound,
      dbFixtures
    );
    if (matches.length === 0) return false;
    return nowTick >= matches[0].kickoffUTC.getTime();
  };

  const extraLifeRoundsList = Array.isArray(activeEntry?.extraLifeRounds)
    ? activeEntry.extraLifeRounds.map(Number)
    : [];
  const isCurrentRoundExtraLife = extraLifeRoundsList.includes(Number(currentRound));

  // NOTE: Auto-picks are handled exclusively server-side by Supabase pg_cron (`lms-auto-picks`).
  // Client browsers never auto-assign picks or penalize members on load.

  // =========================================================================
  // AUTOMATIC MATCH RESULTS, DRAW SHIELD & EXTRA LIFE ENGINE
  // =========================================================================
  useEffect(() => {
    if (
      !activeEntry?.compId ||
      !teams.length ||
      !leagueMembers.length ||
      !allLeaguePicks.length ||
      !dbFixtures.length ||
      loading ||
      scoringRunningRef.current
    ) {
      return;
    }

    const leagueCreatedMs = activeEntry.createdAt
      ? new Date(activeEntry.createdAt).getTime()
      : 0;

    // Fail-safe: never grade anything if createdAt is missing or invalid
    if (!leagueCreatedMs || isNaN(leagueCreatedMs)) {
      return;
    }

    const picksToEvaluate = allLeaguePicks.filter(
      (p) =>
        ((p.status === 'pending' || p.status === 'auto_pick') && !p.life_deducted) ||
        (p.status === 'loss' && Boolean(p.draw_shield_used))
    );

    if (picksToEvaluate.length === 0) return;

    async function settleFinishedFixtures() {
      scoringRunningRef.current = true;
      let anyUpdated = false;
      let myOutcomeNotice = '';

      try {
        const teamById = new Map(teams.map((t) => [String(t.id), t]));
        const memberLivesMap = new Map(
          leagueMembers.map((m) => [m.user_id, { id: m.id, lives: Number(m.lives) }])
        );

        for (const pick of picksToEvaluate) {
          const pickedTeam = teamById.get(String(pick.team_id));
          if (!pickedTeam) continue;

          const actualRnd = getActualLeagueRound(Number(pick.round_number));
          const fixture = dbFixtures.find(
            (f) =>
              f.sport === activeEntry.league &&
              Number(f.round_number) === actualRnd &&
              (f.home_short_code === pickedTeam.short_code ||
                f.away_short_code === pickedTeam.short_code)
          );

          if (!fixture || fixture.status !== 'FINISHED') continue;

          // Fail-safe: never grade fixtures that kicked off before the league existed
          const fixtureKickoffMs = new Date(fixture.kickoff_utc).getTime();
          if (!fixtureKickoffMs || isNaN(fixtureKickoffMs) || fixtureKickoffMs <= leagueCreatedMs) {
            continue;
          }

          const hasScores =
            fixture.home_score !== null &&
            fixture.home_score !== undefined &&
            fixture.away_score !== null &&
            fixture.away_score !== undefined;

          const hasCompleteResult =
            hasScores ||
            Boolean(fixture.winner_short_code) ||
            Boolean(fixture.is_draw);

          // If the API marked the game FINISHED before sending the score or winner,
          // wait for the next sync instead of treating it as a loss.
          if (!hasCompleteResult) {
            continue;
          }

          const fixtureIsDraw =
            Boolean(fixture.is_draw) ||
            (hasScores && Number(fixture.home_score) === Number(fixture.away_score));

          const resolvedWinner = !fixtureIsDraw
            ? fixture.winner_short_code ||
              (hasScores && Number(fixture.home_score) !== Number(fixture.away_score)
                ? Number(fixture.home_score) > Number(fixture.away_score)
                  ? fixture.home_short_code
                  : fixture.away_short_code
                : null)
            : null;

          const didTeamWin = !fixtureIsDraw && resolvedWinner === pickedTeam.short_code;
          const isProtectedDraw = fixtureIsDraw && Boolean(pick.draw_shield_used);
          const isExtraLifeRoundPick = extraLifeRoundsList.includes(Number(pick.round_number));

          if (pick.status === 'loss' && isProtectedDraw) {
            const { error: repairErr } = await supabase
              .from('picks')
              .update({ status: 'win', life_deducted: false })
              .eq('id', pick.id);

            if (!repairErr) {
              anyUpdated = true;
              const memberRec = memberLivesMap.get(pick.user_id);
              if (memberRec && pick.life_deducted) {
                const refundedLives = memberRec.lives + 1;
                memberRec.lives = refundedLives;
                await supabase
                  .from('league_members')
                  .update({
                    lives: refundedLives,
                    status: refundedLives > 0 ? 'active' : 'eliminated'
                  })
                  .eq('id', memberRec.id);
              }
              if (pick.user_id === session?.user?.id) {
                myOutcomeNotice = `Draw Shield restored! ${pickedTeam.name} drew in Round ${pick.round_number} — marked correct and your life was refunded.`;
              }
            }
            continue;
          }

          if (pick.status === 'loss') continue;

          if (didTeamWin || isProtectedDraw) {
            const shouldAwardExtraLife =
              didTeamWin && isExtraLifeRoundPick && !Boolean(pick.extra_life_awarded);

            const { error: winErr } = await supabase
              .from('picks')
              .update({
                status: 'win',
                life_deducted: false,
                ...(shouldAwardExtraLife ? { extra_life_awarded: true } : {})
              })
              .eq('id', pick.id);

            if (!winErr) {
              anyUpdated = true;
              if (shouldAwardExtraLife) {
                const memberRec = memberLivesMap.get(pick.user_id);
                if (memberRec) {
                  // Stacks above starting_lives (e.g., 3 -> 4 -> 5)
                  const boostedLives = memberRec.lives + 1;
                  memberRec.lives = boostedLives;
                  await supabase
                    .from('league_members')
                    .update({
                      lives: boostedLives,
                      status: 'active'
                    })
                    .eq('id', memberRec.id);

                  if (pick.user_id === session?.user?.id) {
                    myOutcomeNotice = `Extra Life Round Bonus! ${pickedTeam.name} won in Round ${pick.round_number} — +1 life earned (${boostedLives} lives now)!`;
                  }
                }
              } else if (pick.user_id === session?.user?.id && isProtectedDraw) {
                myOutcomeNotice = `Draw Shield activated! ${pickedTeam.name} drew in Round ${pick.round_number} and your life was saved.`;
              }
            }
          } else {
            const { error: lossErr } = await supabase
              .from('picks')
              .update({ status: 'loss', life_deducted: true })
              .eq('id', pick.id);

            if (!lossErr) {
              anyUpdated = true;
              const memberRec = memberLivesMap.get(pick.user_id);
              if (memberRec && memberRec.lives > 0) {
                const nextLives = Math.max(0, memberRec.lives - 1);
                memberRec.lives = nextLives;
                await supabase
                  .from('league_members')
                  .update({
                    lives: nextLives,
                    status: nextLives <= 0 ? 'eliminated' : 'active'
                  })
                  .eq('id', memberRec.id);

                if (pick.user_id === session?.user?.id) {
                  myOutcomeNotice = `${pickedTeam.name} ${
                    fixtureIsDraw ? 'drew' : 'lost'
                  } in Round ${pick.round_number} (${getRoundBracketLabel(
                    pick.round_number
                  )}) — 1 life deducted (${nextLives} remaining).`;
                }
              }
            }
          }
        }

        if (anyUpdated) {
          await refreshLeagueBoard(activeEntry.compId);
          await fetchUserProfileAndLeagues(session?.user, false);
          if (myOutcomeNotice) {
            setStatusMessage(myOutcomeNotice);
          }
        }
      } finally {
        scoringRunningRef.current = false;
      }
    }

    settleFinishedFixtures();
  }, [
    activeEntry?.compId,
    activeEntry?.createdAt,
    activeEntry?.league,
    activeEntry?.totalLives,
    activeEntry?.extraLifeRounds,
    teams.length,
    leagueMembers.length,
    allLeaguePicks.length,
    dbFixtures.length,
    loading
  ]);

  // =========================================================================
  // END-OF-ROUND CHAMPION CELEBRATION POPUP
  // =========================================================================
  useEffect(() => {
    if (
      !activeEntry?.compId ||
      !session?.user?.id ||
      loading ||
      leagueMembers.length < 2 ||
      roundMatches.length === 0
    ) {
      return;
    }

    const allRoundGamesFinished = roundMatches.every((m) => m.status === 'FINISHED');
    if (!allRoundGamesFinished) return;

    const unsettledInRound = allLeaguePicks.some(
      (p) =>
        Number(p.round_number) === Number(currentRound) &&
        (p.status === 'pending' || p.status === 'auto_pick')
    );
    if (unsettledInRound) return;

    const aliveMembers = leagueMembers.filter(
      (m) => Number(m.lives) > 0 && m.status !== 'eliminated'
    );

    if (aliveMembers.length === 1 && aliveMembers[0].user_id === session.user.id) {
      const seenKey = `lms_champion_celebrated_${activeEntry.compId}_${session.user.id}`;
      if (!safeGetStorage(seenKey)) {
        safeSetStorage(seenKey, '1');
        setChampionPopupLeague({
          compName: activeEntry.compName,
          sport: activeEntry.league,
          round: currentRound
        });
      }
    }
  }, [
    activeEntry?.compId,
    session?.user?.id,
    loading,
    leagueMembers,
    roundMatches,
    allLeaguePicks,
    currentRound
  ]);

  // =========================================================================
  // LEAGUE MESSAGE BOARD
  // =========================================================================
  async function fetchLeagueMessages(leagueId) {
    if (!leagueId) return;
    const { data, error } = await supabase
      .from('league_messages')
      .select('*, profiles(username)')
      .eq('league_id', leagueId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (!error && data) {
      setLeagueMessages(data);
    }
  }

  useEffect(() => {
    const leagueId = activeEntry?.compId;
    if (!leagueId) {
      setLeagueMessages([]);
      return;
    }

    fetchLeagueMessages(leagueId);

    const channel = supabase
      .channel(`league-chat-${leagueId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'league_messages',
          filter: `league_id=eq.${leagueId}`,
        },
        () => {
          fetchLeagueMessages(leagueId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeEntry?.compId]);

  useEffect(() => {
    if (activeTab === 'chat' && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [leagueMessages.length, activeTab]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = newMessageText.trim();
    if (!trimmed || !activeEntry?.compId || !session?.user?.id || sendingMessage) return;

    setSendingMessage(true);
    try {
      const { error } = await supabase.from('league_messages').insert([
        {
          league_id: activeEntry.compId,
          user_id: session.user.id,
          message: trimmed,
        },
      ]);

      if (error) {
        setStatusMessage(`Could not post message: ${error.message}`);
        return;
      }

      setNewMessageText('');
      await fetchLeagueMessages(activeEntry.compId);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!activeEntry?.compId) return;
    await supabase.from('league_messages').delete().eq('id', messageId);
    setLeagueMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  // =========================================================================
  // OFFICIAL FIXTURES & RESULTS SYNC
  // =========================================================================
  const syncLiveFixtures = async (sportOverride, teamsOverride, silent = true) => {
    const sportCode = sportOverride || activeEntry?.league || 'EPL';
    const activeTeamsList = teamsOverride || teams;
    const seasonInfo = getActiveSeasonInfo(sportCode);

    if (syncingFixtures || !activeTeamsList.length) return null;

    setSyncingFixtures(true);
    try {
      const endpointBySport = {
        EPL: '/api/epl-fixtures',
        AFL: `/api/afl-fixtures?year=${encodeURIComponent(seasonInfo.label)}`,
        NRL: `/api/nrl-fixtures?season=${encodeURIComponent(seasonInfo.label)}`
      };

      const proxyUrl = endpointBySport[sportCode];
      if (!proxyUrl) return null;

      const proxyRes = await fetch(proxyUrl);
      const proxyJson = await proxyRes.json();

      if (!proxyRes.ok || proxyJson?.ok === false) {
        if (!silent) {
          setStatusMessage(
            `${sportCode} Sync Error: ${proxyJson?.error || `HTTP ${proxyRes.status}`}`
          );
        }
        return null;
      }

      const rowsMap = new Map();

      (proxyJson.fixtures || []).forEach((m) => {
        const roundNum = Number(m.round_number);
        if (!roundNum || !m.kickoff_utc) return;

        const homeCode =
          resolveTeamShortCode(m.home_name, activeTeamsList) ||
          resolveTeamShortCode(m.home_short, activeTeamsList) ||
          resolveTeamShortCode(m.home_tla, activeTeamsList);
        const awayCode =
          resolveTeamShortCode(m.away_name, activeTeamsList) ||
          resolveTeamShortCode(m.away_short, activeTeamsList) ||
          resolveTeamShortCode(m.away_tla, activeTeamsList);

        if (!homeCode || !awayCode || homeCode === awayCode) return;

        const parsed = new Date(m.kickoff_utc);
        if (isNaN(parsed.getTime())) return;

        const rawStatus = String(m.status || '').toUpperCase();
        const isFinished = ['FINISHED', 'COMPLETED', 'FINAL', 'FT'].includes(rawStatus);

        const parsedHomeScore =
          m.home_score !== undefined && m.home_score !== null && m.home_score !== ''
            ? Number(m.home_score)
            : null;
        const parsedAwayScore =
          m.away_score !== undefined && m.away_score !== null && m.away_score !== ''
            ? Number(m.away_score)
            : null;

        const isDraw =
          Boolean(m.is_draw) ||
          (isFinished &&
            (m.winner_side === 'DRAW' ||
              (parsedHomeScore !== null &&
                parsedAwayScore !== null &&
                parsedHomeScore === parsedAwayScore)));

        let winnerShortCode = null;
        if (isFinished && !isDraw) {
          if (m.winner_short_code) {
            winnerShortCode =
              resolveTeamShortCode(m.winner_short_code, activeTeamsList) ||
              m.winner_short_code;
          } else if (m.winner_side === 'HOME_TEAM') {
            winnerShortCode = homeCode;
          } else if (m.winner_side === 'AWAY_TEAM') {
            winnerShortCode = awayCode;
          } else if (m.winner) {
            winnerShortCode = resolveTeamShortCode(m.winner, activeTeamsList);
          } else if (parsedHomeScore !== null && parsedAwayScore !== null) {
            winnerShortCode = parsedHomeScore > parsedAwayScore ? homeCode : awayCode;
          }
        }

        rowsMap.set(`${sportCode}-${roundNum}-${homeCode}`, {
          sport: sportCode,
          round_number: roundNum,
          home_short_code: homeCode,
          away_short_code: awayCode,
          kickoff_utc: parsed.toISOString(),
          status: isFinished ? 'FINISHED' : 'SCHEDULED',
          winner_short_code: winnerShortCode,
          is_draw: isDraw,
          home_score: Number.isFinite(parsedHomeScore) ? parsedHomeScore : null,
          away_score: Number.isFinite(parsedAwayScore) ? parsedAwayScore : null
        });
      });

      const upsertRows = Array.from(rowsMap.values());

      if (upsertRows.length === 0) {
        return null;
      }

      const { error } = await supabase
        .from('fixtures')
        .upsert(upsertRows, { onConflict: 'sport,round_number,home_short_code' });

      if (error) {
        return null;
      }

      const { data: freshFixtures } = await supabase
        .from('fixtures')
        .select('*')
        .eq('sport', sportCode);

      if (freshFixtures) {
        setDbFixtures(freshFixtures);
      }

      return freshFixtures || null;
    } catch {
      return null;
    } finally {
      setSyncingFixtures(false);
    }
  };

  useEffect(() => {
    if (!activeEntry?.league || !teams.length) return;
    const pollId = setInterval(() => {
      syncLiveFixtures(activeEntry.league, teams, true);
    }, 120000);
    return () => clearInterval(pollId);
  }, [activeEntry?.league, teams.length]);

  const openSavedLeague = (membership, playerName) => {
    if (!membership?.leagues) return;
    const sportCode = membership.leagues.sport || 'NRL';
    safeSetStorage(LAST_LEAGUE_STORAGE_KEY, membership.league_id);
    setStatusMessage('');
    setActiveTab('picks');
    closeMobileSidebar();
    const extraRounds = Array.isArray(membership.leagues.extra_life_rounds)
      ? membership.leagues.extra_life_rounds
      : [];
    setManageExtraLifeInput(extraRounds.join(', '));
    setActiveEntry({
      league: sportCode,
      season: membership.leagues.season || getActiveSeasonInfo(sportCode).label,
      startRound: Number(membership.leagues.start_round || 1),
      createdAt: membership.leagues.created_at || null,
      totalLives: membership.leagues.starting_lives || 1,
      remainingLives: membership.lives,
      memberStatus: membership.status || (Number(membership.lives) <= 0 ? 'eliminated' : 'active'),
      gameMode: membership.leagues.game_mode || 'standard',
      drawShieldsAllowed: Number(membership.leagues.draw_shields_allowed || 0),
      doubleChancesAllowed: Number(membership.leagues.double_chances_allowed || 0),
      extraLifeRounds: extraRounds,
      compName: membership.leagues.name,
      logoUrl: membership.leagues.logo_url || null,
      inviteCode: membership.leagues.invite_code,
      compId: membership.league_id,
      createdBy: membership.leagues.created_by || null,
      playerName: playerName || profile?.username || 'Player'
    });
  };

  async function joinLeagueByCode(rawCode, userObj, profObj) {
    const cleanCode = String(rawCode || '').trim().toUpperCase();
    if (!cleanCode || !userObj?.id) return null;

    const { data: comp, error: compErr } = await supabase
      .from('leagues')
      .select('*')
      .eq('invite_code', cleanCode)
      .single();

    if (compErr || !comp) {
      return { error: 'Invalid invite code. Check with your league admin.' };
    }

    const { data: existingMember } = await supabase
      .from('league_members')
      .select('id')
      .eq('league_id', comp.id)
      .eq('user_id', userObj.id)
      .maybeSingle();

    if (!existingMember) {
      const startRnd = Number(comp.start_round || 1);
      const { data: firstFixtures } = await supabase
        .from('fixtures')
        .select('kickoff_utc')
        .eq('sport', comp.sport)
        .eq('round_number', startRnd)
        .order('kickoff_utc', { ascending: true })
        .limit(1);

      const firstKickoffMs = firstFixtures?.[0]?.kickoff_utc
        ? new Date(firstFixtures[0].kickoff_utc).getTime()
        : null;

      if (firstKickoffMs && !isNaN(firstKickoffMs) && Date.now() >= firstKickoffMs) {
        return {
          error: `Registration is closed — Round 1 for "${comp.name}" has already kicked off.`
        };
      }
    }

    const shieldsForJoiner =
      comp.sport === 'EPL' && comp.game_mode === 'wildcard'
        ? Number(comp.draw_shields_allowed || 0)
        : 0;
    const doubleChancesForJoiner =
      comp.game_mode === 'wildcard' ? Number(comp.double_chances_allowed || 0) : 0;

    const { error: joinErr } = await supabase.from('league_members').insert([
      {
        league_id: comp.id,
        user_id: userObj.id,
        lives: comp.starting_lives,
        draw_shields_remaining: shieldsForJoiner,
        double_chances_remaining: doubleChancesForJoiner,
        status: 'active'
      }
    ]);

    if (joinErr && joinErr.code !== '23505') {
      return { error: joinErr.message };
    }

    const extraRounds = Array.isArray(comp.extra_life_rounds) ? comp.extra_life_rounds : [];
    setManageExtraLifeInput(extraRounds.join(', '));
    safeSetStorage(LAST_LEAGUE_STORAGE_KEY, comp.id);
    const sportCode = comp.sport || 'NRL';
    return {
      entry: {
        league: sportCode,
        season: comp.season || getActiveSeasonInfo(sportCode).label,
        startRound: Number(comp.start_round || 1),
        createdAt: comp.created_at || null,
        totalLives: comp.starting_lives,
        remainingLives: comp.starting_lives,
        memberStatus: 'active',
        gameMode: comp.game_mode || 'standard',
        drawShieldsAllowed: shieldsForJoiner,
        doubleChancesAllowed: doubleChancesForJoiner,
        extraLifeRounds: extraRounds,
        compName: comp.name,
        logoUrl: comp.logo_url || null,
        inviteCode: comp.invite_code,
        compId: comp.id,
        createdBy: comp.created_by || null,
        playerName: profObj?.username || 'Player'
      }
    };
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (!mounted) return;
        setSession(session);
        setAuthChecking(false);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthChecking(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setAuthError('');
        setAuthSuccess('');
      }
      if (event === 'SIGNED_OUT') {
        setSession(null);
        setProfile(null);
        setMyLeagues([]);
        setActiveEntry(null);
        setPicks([]);
        setLeagueMembers([]);
        setAllLeaguePicks([]);
        setLeagueMessages([]);
      } else {
        setSession(currentSession);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session?.user) {
      fetchUserProfileAndLeagues(session.user, true);
    }
  }, [session?.user?.id]);

  async function fetchUserProfileAndLeagues(user, autoRestoreLastLeague = false) {
    if (!user?.id) return;

    let { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!prof) {
      const fallbackName =
        user.user_metadata?.username ||
        (user.email ? user.email.split('@')[0] : 'Player');

      const { data: createdProf } = await supabase
        .from('profiles')
        .upsert({ id: user.id, username: fallbackName })
        .select()
        .maybeSingle();

      prof = createdProf || { id: user.id, username: fallbackName };
    }

    setProfile(prof);

    const pendingInvite = safeGetStorage(PENDING_JOIN_STORAGE_KEY);
    if (pendingInvite) {
      safeRemoveStorage(PENDING_JOIN_STORAGE_KEY);
      const joinRes = await joinLeagueByCode(pendingInvite, user, prof);
      if (joinRes?.entry) {
        const { data: updatedMemberships } = await supabase
          .from('league_members')
          .select('*, leagues(*)')
          .eq('user_id', user.id)
          .order('joined_at', { ascending: false });
        if (updatedMemberships) setMyLeagues(updatedMemberships);

        setActiveTab('picks');
        setActiveEntry(joinRes.entry);
        setStatusMessage(`Joined ${joinRes.entry.compName}!`);
        return;
      } else if (joinRes?.error) {
        setStatusMessage(joinRes.error);
      }
    }

    const { data: memberships } = await supabase
      .from('league_members')
      .select('*, leagues(*)')
      .eq('user_id', user.id)
      .order('joined_at', { ascending: false });

    if (memberships) {
      setMyLeagues(memberships);

      if (autoRestoreLastLeague && !activeEntry && memberships.length > 0) {
        const savedLeagueId = safeGetStorage(LAST_LEAGUE_STORAGE_KEY);
        const targetMembership =
          memberships.find((m) => m.league_id === savedLeagueId) || memberships[0];

        if (targetMembership?.leagues) {
          openSavedLeague(targetMembership, prof.username);
        }
      }
    }
  }

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);

    try {
      if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim(), {
          redirectTo: window.location.origin,
        });
        if (error) {
          setAuthError(error.message);
        } else {
          setAuthSuccess('Password reset link sent! Check your email inbox (and spam folder).');
        }
        return;
      }

      if (authMode === 'reset') {
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (error) {
          setAuthError(error.message);
        } else {
          setAuthSuccess('Password updated! Entering your dashboard...');
          setNewPassword('');
          setTimeout(() => {
            setAuthMode('login');
            setAuthSuccess('');
          }, 1200);
        }
        return;
      }

      if (authMode === 'signup') {
        if (!authUsername.trim()) {
          setAuthError('Please enter a display name.');
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: { data: { username: authUsername.trim() } }
        });

        if (error) {
          setAuthError(error.message);
        } else if (data?.user && !data?.session) {
          setAuthSuccess(
            'Account created! Please check your email inbox and click the confirmation link to log in.'
          );
        } else if (data?.session) {
          setSession(data.session);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword
        });

        if (error) {
          setAuthError(error.message);
        } else if (data?.session) {
          setSession(data.session);
        }
      }
    } catch (err) {
      setAuthError(err?.message || 'Unexpected authentication error. Check your connection.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    safeRemoveStorage(LAST_LEAGUE_STORAGE_KEY);
    await supabase.auth.signOut();
    closeMobileSidebar();
    setActiveEntry(null);
    setSession(null);
    setProfile(null);
    setMyLeagues([]);
    setPicks([]);
    setLeagueMessages([]);
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    setAuthSuccess('');
  };

  useEffect(() => {
    if (!activeEntry) return;
    let cancelled = false;

    async function loadTournamentData() {
      setLoading(true);
      const sportCode = activeEntry.league || 'NRL';
      const compStartRound = Number(activeEntry.startRound || 1);

      try {
        let [teamsRes, schedRes, fixRes] = await Promise.all([
          supabase.from('teams').select('*').eq('league', sportCode).order('name'),
          supabase.from('round_schedules').select('*').eq('sport', sportCode),
          supabase.from('fixtures').select('*').eq('sport', sportCode)
        ]);

        if (cancelled) return;

        let resolvedTeams =
          !teamsRes.error && teamsRes.data && teamsRes.data.length > 0
            ? teamsRes.data
            : [];

        if (resolvedTeams.length === 0 && FALLBACK_TEAMS[sportCode]) {
          const seedRows = FALLBACK_TEAMS[sportCode].map((t) => ({
            name: t.name,
            short_code: t.short_code,
            league: t.league
          }));
          const { data: insertedTeams } = await supabase
            .from('teams')
            .insert(seedRows)
            .select();
          resolvedTeams = insertedTeams && insertedTeams.length > 0
            ? insertedTeams
            : FALLBACK_TEAMS[sportCode];
        }

        setTeams(resolvedTeams);

        const resolvedSchedules = {};
        if (!schedRes.error && schedRes.data) {
          schedRes.data.forEach((row) => {
            resolvedSchedules[Number(row.round_number)] = row.first_kickoff_utc;
          });
        }
        setRoundSchedules(resolvedSchedules);

        const resolvedFixtures = !fixRes.error && fixRes.data ? fixRes.data : [];
        setDbFixtures(resolvedFixtures);

        const activeCompRnd = findActiveCompRound(
          resolvedTeams,
          sportCode,
          compStartRound,
          resolvedFixtures,
          resolvedSchedules
        );
        setCurrentRound(activeCompRnd);

        if (activeEntry.compId) {
          await refreshLeagueBoard(activeEntry.compId);
        }

        if (!cancelled) {
          setLoading(false);
        }

        const syncedFixtures = await syncLiveFixtures(sportCode, resolvedTeams, true);
        if (!cancelled && syncedFixtures && syncedFixtures.length > 0 && resolvedFixtures.length === 0) {
          const refinedCompRnd = findActiveCompRound(
            resolvedTeams,
            sportCode,
            compStartRound,
            syncedFixtures,
            resolvedSchedules
          );
          setCurrentRound(refinedCompRnd);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTournamentData();
    return () => {
      cancelled = true;
    };
  }, [activeEntry?.compId, activeEntry?.league]);

  async function refreshLeagueBoard(leagueId) {
    const [membersRes, picksRes] = await Promise.all([
      supabase
        .from('league_members')
        .select('*, profiles(username)')
        .eq('league_id', leagueId)
        .order('lives', { ascending: false }),

      supabase
        .from('picks')
        .select('*, teams(name, short_code, logo_url)')
        .eq('league_id', leagueId)
    ]);

    if (membersRes.data) {
      setLeagueMembers(membersRes.data);
      const me = membersRes.data.find((m) => m.user_id === session?.user?.id);
      if (me) {
        setActiveEntry((prev) =>
          prev
            ? {
                ...prev,
                remainingLives: me.lives,
                memberStatus: me.status || (Number(me.lives) <= 0 ? 'eliminated' : 'active')
              }
            : prev
        );
      }
    }

    if (picksRes.data) {
      setAllLeaguePicks(picksRes.data);
      const myPicks = picksRes.data
        .filter((p) => p.user_id === session?.user?.id)
        .map((p) => ({
          round: Number(p.round_number),
          team_id: String(p.team_id),
          team_name: p.teams?.name || 'Selected Team',
          status: p.status,
          draw_shield_used: Boolean(p.draw_shield_used),
          double_chance_used: Boolean(p.double_chance_used),
          extra_life_awarded: Boolean(p.extra_life_awarded),
          fixture: `Round ${p.round_number}`
        }));
      setPicks(myPicks);
    }
  }

  const currentCycleNumber = getCycleNumber(currentRound, teams.length);
  const currentCyclePicks = picks.filter(
    (p) => getCycleNumber(Number(p.round), teams.length) === currentCycleNumber
  );
  const teamRoundMap = new Map(
    currentCyclePicks.map((p) => [String(p.team_id), Number(p.round)])
  );
  const activeRoundPick = picks.find((p) => Number(p.round) === Number(currentRound));
  const isCurrentRoundLocked = isRoundStarted(Number(currentRound));

  const isLeagueCreator = Boolean(
    activeEntry?.compId &&
      activeEntry?.createdBy &&
      session?.user?.id &&
      activeEntry.createdBy === session.user.id
  );

  const myMemberRow = leagueMembers.find((m) => m.user_id === session?.user?.id);
  const isCurrentPlayerEliminated = Boolean(
    activeEntry &&
      (Number(activeEntry.remainingLives) <= 0 ||
        activeEntry.memberStatus === 'eliminated' ||
        (myMemberRow && (Number(myMemberRow.lives) <= 0 || myMemberRow.status === 'eliminated')))
  );

  const needsTipThisRound = Boolean(
    activeEntry &&
      !loading &&
      !isCurrentPlayerEliminated &&
      areRoundFixturesReleased &&
      !isCurrentRoundLocked &&
      !activeRoundPick
  );

  const isWildcardLeague = activeEntry?.gameMode === 'wildcard';
  const isEplWildcardLeague = activeEntry?.league === 'EPL' && isWildcardLeague;
  const myDrawShieldsRemaining = Number(myMemberRow?.draw_shields_remaining ?? 0);
  const myDoubleChancesRemaining = Number(myMemberRow?.double_chances_remaining ?? 0);
  const isShieldActiveThisRound = Boolean(activeRoundPick?.draw_shield_used);
  const isDoubleChanceActiveThisRound = Boolean(activeRoundPick?.double_chance_used);
  const canUseDoubleChanceThisRound =
    isWildcardLeague &&
    Number(currentRound) <= 20 &&
    (myDoubleChancesRemaining > 0 || isDoubleChanceActiveThisRound);

  const canToggleDrawShield =
    isEplWildcardLeague &&
    Boolean(activeRoundPick) &&
    !isCurrentRoundLocked &&
    !isCurrentPlayerEliminated &&
    (myDrawShieldsRemaining > 0 || isShieldActiveThisRound);

  const handleToggleDrawShield = async () => {
    if (!canToggleDrawShield || !activeEntry?.compId || !session?.user?.id || pickBusy) return;
    setPickBusy(true);
    const nextShieldState = !isShieldActiveThisRound;
    const nextRemaining = nextShieldState
      ? Math.max(0, myDrawShieldsRemaining - 1)
      : myDrawShieldsRemaining + 1;

    try {
      const { error: pickErr } = await supabase
        .from('picks')
        .update({ draw_shield_used: nextShieldState })
        .eq('league_id', activeEntry.compId)
        .eq('user_id', session.user.id)
        .eq('round_number', Number(currentRound));

      if (pickErr) {
        setStatusMessage(`Error updating Draw Shield: ${pickErr.message}`);
        return;
      }

      if (myMemberRow?.id) {
        await supabase
          .from('league_members')
          .update({ draw_shields_remaining: nextRemaining })
          .eq('id', myMemberRow.id);
      }

      await refreshLeagueBoard(activeEntry.compId);
      setStatusMessage(
        nextShieldState
          ? `Draw Shield ON for ${activeRoundPick.team_name} in Round ${currentRound}! If they draw, you keep your life.`
          : `Draw Shield removed from Round ${currentRound} and returned to your inventory.`
      );
    } finally {
      setPickBusy(false);
    }
  };

  const handleClearPick = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!activeRoundPick || pickBusy) return;

    if (isCurrentPlayerEliminated) {
      setStatusMessage('Eliminated: You have lost all lives and can no longer change tips.');
      return;
    }

    if (isCurrentRoundLocked) {
      setStatusMessage(
        `Round ${currentRound} (${getRoundBracketLabel(
          currentRound
        )}) has already kicked off—picks can no longer be cleared.`
      );
      return;
    }

    setPickBusy(true);
    const clearedTeamName = activeRoundPick.team_name;
    const hadDrawShield = Boolean(activeRoundPick.draw_shield_used);
    const hadDoubleChance = Boolean(activeRoundPick.double_chance_used);
    const roundToClear = Number(currentRound);

    try {
      if (activeEntry.compId && session?.user?.id) {
        const { data: deletedRows, error } = await supabase
          .from('picks')
          .delete()
          .eq('league_id', activeEntry.compId)
          .eq('user_id', session.user.id)
          .eq('round_number', roundToClear)
          .select();

        if (error) {
          setStatusMessage(`Error clearing pick: ${error.message}`);
          return;
        }

        if (!deletedRows || deletedRows.length === 0) {
          setStatusMessage(
            'Database blocked delete: Run the DELETE policy SQL in Supabase so picks can be cleared.'
          );
          await refreshLeagueBoard(activeEntry.compId);
          return;
        }

        if ((hadDrawShield || hadDoubleChance) && myMemberRow?.id) {
          const memberRefund = {};
          if (hadDrawShield) memberRefund.draw_shields_remaining = myDrawShieldsRemaining + 1;
          if (hadDoubleChance) memberRefund.double_chances_remaining = myDoubleChancesRemaining + 1;
          await supabase
            .from('league_members')
            .update(memberRefund)
            .eq('id', myMemberRow.id);
        }

        await refreshLeagueBoard(activeEntry.compId);
      } else {
        setPicks((prev) => prev.filter((p) => Number(p.round) !== roundToClear));
      }

      setStatusMessage(
        `Cleared ${clearedTeamName} from Round ${roundToClear} (${getRoundBracketLabel(
          roundToClear
        )}).`
      );
    } finally {
      setPickBusy(false);
    }
  };

  const handleSelectTeam = async (team, fixtureText) => {
    if (pickBusy) return;
    const teamIdStr = String(team.id);

    if (isCurrentPlayerEliminated) {
      setStatusMessage('Eliminated: You have lost all lives and cannot tip any further teams.');
      return;
    }

    if (isCurrentRoundLocked) {
      setStatusMessage(
        `Round ${currentRound} (${getRoundBracketLabel(
          currentRound
        )}) has already kicked off—picks are locked.`
      );
      return;
    }

    if (activeRoundPick && String(activeRoundPick.team_id) === teamIdStr) {
      await handleClearPick();
      return;
    }

    const usedInRound = teamRoundMap.get(teamIdStr);
    const isReusingTeam = usedInRound !== undefined && usedInRound !== Number(currentRound);
    const needsDoubleChance = isReusingTeam;

    if (isReusingTeam && !canUseDoubleChanceThisRound) {
      setStatusMessage(
        `Rule violation: You already selected ${team.name} for Round ${usedInRound} (${getRoundBracketLabel(
          usedInRound
        )}) in Cycle ${currentCycleNumber}.`
      );
      return;
    }

    setPickBusy(true);
    try {
      const keepShield = Boolean(activeRoundPick?.draw_shield_used);
      const prevUsedDoubleChance = Boolean(activeRoundPick?.double_chance_used);
      const updated = picks.filter((p) => Number(p.round) !== Number(currentRound));

      setPicks([
        ...updated,
        {
          round: Number(currentRound),
          team_id: teamIdStr,
          team_name: team.name,
          status: 'pending',
          draw_shield_used: keepShield,
          double_chance_used: needsDoubleChance,
          fixture: fixtureText
        }
      ]);

      if (activeEntry.compId && session?.user?.id) {
        const { error } = await supabase.from('picks').upsert(
          {
            league_id: activeEntry.compId,
            user_id: session.user.id,
            round_number: Number(currentRound),
            team_id: team.id,
            status: 'pending',
            draw_shield_used: keepShield,
            double_chance_used: needsDoubleChance
          },
          { onConflict: 'league_id,user_id,round_number' }
        );

        if (error) {
          setStatusMessage(`Error saving pick: ${error.message}`);
          return;
        }

        if (myMemberRow?.id && needsDoubleChance !== prevUsedDoubleChance) {
          const nextDoubleRemaining = needsDoubleChance
            ? Math.max(0, myDoubleChancesRemaining - 1)
            : myDoubleChancesRemaining + 1;
          await supabase
            .from('league_members')
            .update({ double_chances_remaining: nextDoubleRemaining })
            .eq('id', myMemberRow.id);
        }

        await refreshLeagueBoard(activeEntry.compId);
      }

      setStatusMessage(
        needsDoubleChance
          ? `Double Chance used! ${team.name} (${fixtureText}) is locked in for Round ${currentRound} (${getRoundBracketLabel(
              currentRound
            )}).`
          : `Pick Confirmed! ${team.name} (${fixtureText}) is locked in for Round ${currentRound} (${getRoundBracketLabel(
              currentRound
            )}).`
      );
    } finally {
      setPickBusy(false);
    }
  };

  // =========================================================================
  // LEAGUE CREATOR ADMIN ACTIONS
  // =========================================================================
  const handleAdminSaveExtraLifeRounds = async () => {
    if (!isLeagueCreator || !activeEntry?.compId || adminBusy) return;
    setAdminBusy(true);
    const parsed = parseExtraLifeRoundsInput(manageExtraLifeInput);
    try {
      const { error } = await supabase
        .from('leagues')
        .update({ extra_life_rounds: parsed })
        .eq('id', activeEntry.compId);

      if (error) {
        setStatusMessage(`Could not update Extra Life Rounds: ${error.message}`);
        return;
      }

      setActiveEntry((prev) => (prev ? { ...prev, extraLifeRounds: parsed } : prev));
      await fetchUserProfileAndLeagues(session?.user, false);
      setStatusMessage(
        parsed.length > 0
          ? `Extra Life Rounds updated: Round${parsed.length > 1 ? 's' : ''} ${parsed.join(', ')}.`
          : 'Extra Life Rounds cleared.'
      );
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAdminUpdateMember = async (memberRow, updates) => {
    if (!isLeagueCreator || !activeEntry?.compId || adminBusy) return;
    setAdminBusy(true);
    try {
      const nextLives =
        updates.lives !== undefined ? Math.max(0, Number(updates.lives)) : Number(memberRow.lives);
      const nextStatus =
        updates.status !== undefined
          ? updates.status
          : nextLives <= 0
          ? 'eliminated'
          : 'active';
      const nextShields =
        updates.draw_shields_remaining !== undefined
          ? Math.max(0, Number(updates.draw_shields_remaining))
          : Number(memberRow.draw_shields_remaining ?? 0);

      const { error } = await supabase
        .from('league_members')
        .update({
          lives: nextLives,
          status: nextStatus,
          draw_shields_remaining: nextShields
        })
        .eq('id', memberRow.id);

      if (error) {
        setStatusMessage(`Could not update member: ${error.message}`);
        return;
      }

      await refreshLeagueBoard(activeEntry.compId);
      await fetchUserProfileAndLeagues(session?.user, false);
      setStatusMessage(
        `Updated ${memberRow.profiles?.username || 'Player'} (${nextLives} ${
          nextLives === 1 ? 'life' : 'lives'
        }, ${nextStatus}).`
      );
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAdminRemoveMember = async (memberRow) => {
    if (!isLeagueCreator || !activeEntry?.compId || adminBusy) return;
    if (memberRow.user_id === session?.user?.id) {
      setStatusMessage('You cannot remove yourself as the league creator—use "Close Down Comp" instead.');
      return;
    }

    setAdminBusy(true);
    const removedName = memberRow.profiles?.username || 'Player';
    try {
      await supabase
        .from('picks')
        .delete()
        .eq('league_id', activeEntry.compId)
        .eq('user_id', memberRow.user_id);

      const { error } = await supabase
        .from('league_members')
        .delete()
        .eq('id', memberRow.id);

      if (error) {
        setStatusMessage(`Could not remove member: ${error.message}`);
        return;
      }

      await refreshLeagueBoard(activeEntry.compId);
      setStatusMessage(`Removed ${removedName} from ${activeEntry.compName}.`);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleAdminCloseDownComp = async () => {
    if (!isLeagueCreator || !activeEntry?.compId || adminBusy) return;
    setAdminBusy(true);
    const compIdToDelete = activeEntry.compId;
    const deletedCompName = activeEntry.compName;

    try {
      await supabase.from('league_messages').delete().eq('league_id', compIdToDelete);
      await supabase.from('picks').delete().eq('league_id', compIdToDelete);
      await supabase.from('league_members').delete().eq('league_id', compIdToDelete);

      const { error } = await supabase
        .from('leagues')
        .delete()
        .eq('id', compIdToDelete)
        .eq('created_by', session.user.id);

      if (error) {
        setStatusMessage(`Could not close down comp: ${error.message}`);
        return;
      }

      safeRemoveStorage(LAST_LEAGUE_STORAGE_KEY);
      setConfirmCloseComp(false);
      setActiveModal(null);
      setActiveEntry(null);
      setPicks([]);
      setLeagueMembers([]);
      setAllLeaguePicks([]);
      setLeagueMessages([]);
      await fetchUserProfileAndLeagues(session.user, false);
      setStatusMessage(`Closed down and deleted "${deletedCompName}".`);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleCreateCompetition = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formCompName.trim()) {
      setFormError('Please enter a league name.');
      return;
    }

    if (creatingLeague) return;
    setCreatingLeague(true);

    try {
      let uploadedLogoUrl = null;
      if (formLogoFile) {
        try {
          uploadedLogoUrl = await uploadLeagueLogoFile(formLogoFile, session.user.id);
        } catch (uploadErr) {
          setFormError(
            `Logo upload error: ${uploadErr?.message || 'Ensure league-logos bucket exists in Supabase.'}`
          );
          setCreatingLeague(false);
          return;
        }
      }

      const sportTeamsForSync = FALLBACK_TEAMS[formSport] || [];
      const syncedFresh = await syncLiveFixtures(formSport, sportTeamsForSync, true);

      let fixturesForStartDetect = syncedFresh || [];
      if (fixturesForStartDetect.length === 0) {
        const { data: existingFixtures } = await supabase
          .from('fixtures')
          .select('sport, round_number, kickoff_utc, status')
          .eq('sport', formSport);
        fixturesForStartDetect = existingFixtures || [];
      }

      const detectedStartRound = detectCurrentLeagueRound(formSport, fixturesForStartDetect);
      const generatedCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const activeSeasonLabel = getActiveSeasonInfo(formSport).label;
      const isWildcard = formGameMode === 'wildcard';
      const shieldsCount = isWildcard && formSport === 'EPL' ? Number(formDrawShields) : 0;
      const doubleChancesCount = isWildcard ? Number(formDoubleChances) : 0;
      const extraLifeRounds = isWildcard
        ? parseExtraLifeRoundsInput(formExtraLifeRoundsInput)
        : [];

      const { data: comp, error: compErr } = await supabase
        .from('leagues')
        .insert([
          {
            name: formCompName.trim(),
            sport: formSport,
            season: activeSeasonLabel,
            start_round: detectedStartRound,
            invite_code: generatedCode,
            starting_lives: formLives,
            game_mode: isWildcard ? 'wildcard' : 'standard',
            draw_shields_allowed: shieldsCount,
            double_chances_allowed: doubleChancesCount,
            extra_life_rounds: extraLifeRounds,
            logo_url: uploadedLogoUrl,
            created_by: session.user.id
          }
        ])
        .select()
        .single();

      if (compErr) {
        setFormError(compErr.message);
        return;
      }

      const { error: memberErr } = await supabase.from('league_members').insert([
        {
          league_id: comp.id,
          user_id: session.user.id,
          lives: formLives,
          draw_shields_remaining: shieldsCount,
          double_chances_remaining: doubleChancesCount,
          status: 'active'
        }
      ]);

      if (memberErr) {
        setFormError(memberErr.message);
        return;
      }

      safeSetStorage(LAST_LEAGUE_STORAGE_KEY, comp.id);
      await fetchUserProfileAndLeagues(session.user, false);

      setManageExtraLifeInput(extraLifeRounds.join(', '));
      setActiveTab('picks');
      setActiveEntry({
        league: comp.sport || formSport,
        season: comp.season || activeSeasonLabel,
        startRound: Number(comp.start_round || detectedStartRound),
        createdAt: comp.created_at || new Date().toISOString(),
        totalLives: comp.starting_lives,
        remainingLives: comp.starting_lives,
        memberStatus: 'active',
        gameMode: comp.game_mode || 'standard',
        drawShieldsAllowed: Number(comp.draw_shields_allowed || 0),
        doubleChancesAllowed: Number(comp.double_chances_allowed || 0),
        extraLifeRounds: extraLifeRounds,
        compName: comp.name,
        logoUrl: comp.logo_url || uploadedLogoUrl || null,
        inviteCode: comp.invite_code,
        compId: comp.id,
        createdBy: comp.created_by || session.user.id,
        playerName: profile?.username || 'Player'
      });

      setActiveModal(null);
      setFormCompName('');
      setFormExtraLifeRoundsInput('');
      setFormLogoFile(null);
      setFormLogoPreview('');
      setStatusMessage(
        `Created "${comp.name}"! Invite Link: ${buildInviteUrl(comp.invite_code)}`
      );
    } finally {
      setCreatingLeague(false);
    }
  };

  const handleJoinCompetition = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formInviteCode.trim()) {
      setFormError('Please enter the 6-character invite code.');
      return;
    }

    const res = await joinLeagueByCode(formInviteCode, session.user, profile);
    if (res?.error) {
      setFormError(res.error);
      return;
    }

    if (res?.entry) {
      await fetchUserProfileAndLeagues(session.user, false);
      setActiveTab('picks');
      setActiveEntry(res.entry);
      setActiveModal(null);
      setFormInviteCode('');
      setStatusMessage(`Joined ${res.entry.compName}!`);
    }
  };

  const handleLogoError = (e) => {
    if (e.currentTarget.src.endsWith('.png')) {
      e.currentTarget.src = e.currentTarget.src.replace('.png', '.svg');
    } else {
      e.currentTarget.style.display = 'none';
    }
  };

  const handleSponsorImgError = (e) => {
    e.currentTarget.style.display = 'none';
  };

  if (authChecking) {
    return (
      <div className="min-h-dvh w-full bg-slate-950 text-slate-300 flex items-center justify-center p-4 font-sans">
        <div className="flex items-center gap-3">
          <Trophy className="w-6 h-6 text-amber-400 animate-pulse" />
          <span className="text-sm font-bold tracking-wider uppercase">Loading your session...</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 0: PLAYER LOGIN / SIGN UP GATE
  // =========================================================================
  if (!session || authMode === 'reset') {
    const pendingInviteCode = safeGetStorage(PENDING_JOIN_STORAGE_KEY);

    return (
      <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950 via-slate-950 to-black text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8">
          <div className="w-full max-w-md lg:w-56 flex flex-col items-center text-center bg-slate-900/75 border border-slate-800/90 rounded-2xl p-3.5 sm:p-4 shadow-xl shrink-0">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-400/90 mb-2.5 sm:mb-3">
              Proudly Sponsored By
            </span>
            <div className="w-full flex flex-row lg:flex-col items-stretch gap-2.5 sm:gap-3">
              <div className="flex-1 min-w-0 h-20 sm:h-24 lg:h-28 flex items-center justify-center bg-slate-950/70 rounded-xl p-2.5 sm:p-3 border border-slate-800/70">
                <img
                  src={bleLogo}
                  alt="Sponsor"
                  onError={handleSponsorImgError}
                  className="max-h-full max-w-full w-auto h-auto object-contain"
                />
              </div>
              <div className="flex-1 min-w-0 h-20 sm:h-24 lg:h-28 flex items-center justify-center bg-slate-950/70 rounded-xl p-2.5 sm:p-3 border border-slate-800/70">
                <img
                  src={lcbLogo}
                  alt="Sponsor"
                  onError={handleSponsorImgError}
                  className="max-h-full max-w-full w-auto h-auto object-contain"
                />
              </div>
            </div>
          </div>

          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-8 shadow-2xl shrink-0">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-amber-500/15 rounded-xl text-amber-400 border border-amber-400/30 shadow-[0_0_20px_rgba(251,191,36,0.25)] shrink-0">
                <Trophy className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-black tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent drop-shadow">
                  LAST MAN STANDING
                </h1>
                <p className="text-xs text-slate-400">
                  {authMode === 'login' && 'Sign in to submit your tips'}
                  {authMode === 'signup' && 'Create your player profile'}
                  {authMode === 'forgot' && 'Enter your email to reset your password'}
                  {authMode === 'reset' && 'Choose a new password for your account'}
                </p>
              </div>
            </div>

            {pendingInviteCode && (
              <div className="p-3 mb-4 bg-amber-950/60 border border-amber-500/60 text-amber-200 text-xs rounded-lg flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Invite code <strong className="font-mono">{pendingInviteCode}</strong> ready—sign in or sign up to join automatically!
                </span>
              </div>
            )}

            {authError && (
              <div className="p-3 mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="p-3 mb-4 bg-emerald-950/50 border border-emerald-800 text-emerald-300 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Display Name (Shown on Leaderboard)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Phil"
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-base sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {authMode !== 'reset' && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-base sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {(authMode === 'login' || authMode === 'signup') && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Password
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('forgot');
                          setAuthError('');
                          setAuthSuccess('');
                        }}
                        className="text-xs text-blue-400 hover:underline font-medium"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                      placeholder="Minimum 6 characters"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 pr-10 text-base sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {authMode === 'reset' && (
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      placeholder="Enter new password (min 6 characters)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 pr-10 text-base sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition shadow-lg"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Sign In'
                  : authMode === 'signup'
                  ? 'Create Profile & Enter'
                  : authMode === 'forgot'
                  ? 'Send Password Reset Email'
                  : 'Save New Password'}
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-400 space-y-2">
              {authMode === 'forgot' ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthSuccess('');
                  }}
                  className="text-blue-400 font-bold hover:underline"
                >
                  &larr; Back to Sign In
                </button>
              ) : authMode !== 'reset' ? (
                <div>
                  {authMode === 'login' ? "Don't have a player profile yet?" : 'Already registered?'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode(authMode === 'login' ? 'signup' : 'login');
                      setAuthError('');
                      setAuthSuccess('');
                    }}
                    className="text-blue-400 font-bold hover:underline"
                  >
                    {authMode === 'login' ? 'Sign Up' : 'Log In'}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="w-full max-w-md lg:w-56 flex flex-col items-center text-center bg-slate-900/75 border border-slate-800/90 rounded-2xl p-3.5 sm:p-4 shadow-xl shrink-0">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-400/90 mb-2.5 sm:mb-3">
              Proudly Sponsored By
            </span>
            <div className="w-full flex flex-row lg:flex-col items-stretch gap-2.5 sm:gap-3">
              <div className="flex-1 min-w-0 h-20 sm:h-24 lg:h-28 flex items-center justify-center bg-slate-950/70 rounded-xl p-2.5 sm:p-3 border border-slate-800/70">
                <img
                  src={jacLogo}
                  alt="Sponsor"
                  onError={handleSponsorImgError}
                  className="max-h-full max-w-full w-auto h-auto object-contain"
                />
              </div>
              <div className="flex-1 min-w-0 h-20 sm:h-24 lg:h-28 flex items-center justify-center bg-slate-950/70 rounded-xl p-2.5 sm:p-3 border border-slate-800/70">
                <img
                  src={tkaLogo}
                  alt="Sponsor"
                  onError={handleSponsorImgError}
                  className="max-h-full max-w-full w-auto h-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSidebarOpen = sidebarHovered || sidebarPinned;
  const maxSelectableCompRounds = Math.max((teams.length || 20) * 2, 38);
  const dropdownRounds = Array.from({ length: maxSelectableCompRounds }, (_, i) => i + 1);
  const maxRoundDisplay = Math.max(currentRound + 3, 12);
  const horizontalRounds = Array.from({ length: maxRoundDisplay }, (_, i) => i + 1);
  const currentRoundKickoff = activeEntry ? getRoundFirstKickoff(currentRound) : null;
  const lockoutCountdown =
    areRoundFixturesReleased && !isCurrentRoundLocked && currentRoundKickoff
      ? formatCountdown(currentRoundKickoff, nowTick)
      : null;
  const isEplLeague = activeEntry?.league === 'EPL';

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950 via-slate-950 to-black text-slate-100 flex relative font-sans">
      <div
        onMouseEnter={() => setSidebarHovered(true)}
        className="hidden md:block fixed top-0 left-0 w-4 h-full z-40 cursor-pointer"
      />

      {isSidebarOpen && (
        <div
          onClick={closeMobileSidebar}
          className="md:hidden fixed inset-0 bg-black/75 backdrop-blur-xs z-40"
        />
      )}

      {/* LEFT-HAND NAVIGATION SIDEBAR */}
      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`fixed top-0 left-0 h-dvh bg-slate-900/95 backdrop-blur-md border-r border-slate-800 z-50 transition-all duration-300 ease-in-out flex flex-col justify-between shadow-2xl ${
          isSidebarOpen
            ? 'w-[82vw] max-w-72 translate-x-0'
            : 'w-[82vw] max-w-72 -translate-x-full md:translate-x-0 md:w-14'
        }`}
      >
        <div className="p-3.5 flex flex-col h-full justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-1.5 bg-amber-500/15 rounded-lg text-amber-400 border border-amber-400/20 shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                {isSidebarOpen && (
                  <div className="min-w-0">
                    <h2 className="font-black text-xs bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent tracking-wider truncate">
                      LAST MAN STANDING
                    </h2>
                    <p className="text-[10px] text-emerald-400 font-bold truncate">
                      {profile?.username || session.user.email}
                    </p>
                  </div>
                )}
              </div>

              {isSidebarOpen && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => setSidebarPinned(!sidebarPinned)}
                    className={`hidden md:block p-1.5 rounded-lg border text-xs transition ${
                      sidebarPinned
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'border-slate-700 text-slate-400 hover:text-white'
                    }`}
                    title={sidebarPinned ? 'Unpin menu' : 'Keep menu open'}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={closeMobileSidebar}
                    className="md:hidden p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white active:bg-slate-800"
                    aria-label="Close Menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-1.5">
              <div
                className={`text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1.5 ${
                  !isSidebarOpen && 'md:hidden'
                }`}
              >
                Menu
              </div>

              <button
                onClick={() => {
                  closeMobileSidebar();
                  setActiveModal('howto');
                }}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-bold transition text-left ${
                  activeModal === 'howto'
                    ? 'bg-amber-600 text-white'
                    : 'text-amber-300 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20'
                }`}
                title="How to Play"
              >
                <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />
                {isSidebarOpen && <span>How to Play</span>}
              </button>

              <button
                onClick={() => {
                  setFormError('');
                  setFormLogoFile(null);
                  setFormLogoPreview('');
                  setFormExtraLifeRoundsInput('');
                  closeMobileSidebar();
                  setActiveModal('create');
                }}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-bold transition text-left ${
                  activeModal === 'create'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title="Create Comp"
              >
                <PlusCircle className="w-4 h-4 text-blue-400 shrink-0" />
                {isSidebarOpen && <span>Create Competition</span>}
              </button>

              <button
                onClick={() => {
                  setFormError('');
                  closeMobileSidebar();
                  setActiveModal('join');
                }}
                className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-bold transition text-left ${
                  activeModal === 'join'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title="Join Comp"
              >
                <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
                {isSidebarOpen && <span>Join via Invite Code</span>}
              </button>

              {isLeagueCreator && (
                <button
                  onClick={() => {
                    setConfirmCloseComp(false);
                    setManageExtraLifeInput(extraLifeRoundsList.join(', '));
                    closeMobileSidebar();
                    setActiveModal('manage');
                  }}
                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-bold transition text-left ${
                    activeModal === 'manage'
                      ? 'bg-purple-600 text-white'
                      : 'text-purple-300 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20'
                  }`}
                  title="Manage League & Members"
                >
                  <Settings className="w-4 h-4 text-purple-400 shrink-0" />
                  {isSidebarOpen && <span>Manage League</span>}
                </button>
              )}
            </div>

            {myLeagues.length > 0 && isSidebarOpen && (
              <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1.5 mb-1.5">
                  My Saved Comps
                </div>
                {myLeagues.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => openSavedLeague(m)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-xs font-bold border transition ${
                      activeEntry?.compId === m.league_id
                        ? 'bg-blue-950/80 border-blue-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      {m.leagues?.logo_url ? (
                        <img
                          src={m.leagues.logo_url}
                          alt=""
                          className="w-6 h-6 rounded-md object-cover border border-slate-700 shrink-0"
                        />
                      ) : (
                        <SportBallIcon sport={m.leagues?.sport || 'NRL'} className="w-4 h-4 shrink-0" />
                      )}
                      <div className="truncate text-left min-w-0">
                        <div className="truncate">{m.leagues?.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {m.leagues?.sport || 'NRL'} • {m.leagues?.invite_code}
                        </div>
                      </div>
                    </div>
                    <LivesDisplay
                      remainingLives={m.lives}
                      totalLives={m.leagues?.starting_lives || m.lives}
                      size="xs"
                    />
                  </button>
                ))}
              </div>
            )}

            {activeEntry && isSidebarOpen && (
              <div className="mt-4 space-y-2.5 border-t border-slate-800 pt-3">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400">
                      Remaining Lives
                    </div>
                    <div className="mt-1">
                      <LivesDisplay
                        remainingLives={activeEntry.remainingLives}
                        totalLives={activeEntry.totalLives}
                        size="sm"
                      />
                    </div>
                  </div>
                  <div className="text-right min-w-0">
                    <div className="text-[10px] uppercase font-bold text-slate-400">
                      R{currentRound} ({getRoundBracketLabel(currentRound, true)})
                    </div>
                    <div className="font-bold text-xs text-amber-300 truncate max-w-[115px] mt-0.5">
                      {activeRoundPick
                        ? `${activeRoundPick.team_name}${
                            activeRoundPick.draw_shield_used ? ' [Shield]' : ''
                          }${activeRoundPick.double_chance_used ? ' [2x]' : ''}`
                        : 'None'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {isSidebarOpen && (
            <div className="space-y-1.5 pt-3 border-t border-slate-800 mt-4">
              {activeEntry && (
                <button
                  onClick={() => {
                    safeRemoveStorage(LAST_LEAGUE_STORAGE_KEY);
                    setActiveEntry(null);
                    setSetupStep('league');
                    setPicks([]);
                    closeMobileSidebar();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>All Leagues / Lobby</span>
                </button>
              )}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 text-xs font-bold text-rose-300 border border-rose-900/50 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Container */}
      <div
        className={`flex-1 min-w-0 w-full flex flex-col min-h-dvh transition-all duration-300 ${
          sidebarPinned ? 'md:ml-72' : 'md:ml-14'
        }`}
      >
        <header className="w-full flex items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-slate-900/95 border-b border-amber-500/20 backdrop-blur-sm sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => {
                if (isSidebarOpen) {
                  closeMobileSidebar();
                } else {
                  setSidebarPinned(true);
                }
              }}
              className="md:hidden p-2 bg-slate-800 active:bg-slate-700 rounded-lg text-slate-200 shrink-0"
              aria-label="Open Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)] shrink-0">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-black text-base sm:text-xl tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_1px_10px_rgba(251,191,36,0.25)] truncate">
                LAST MAN STANDING
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-slate-400 hidden lg:inline">
              Timezone: <strong className="text-slate-200">{userTimeZone}</strong>
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">
              Player: <strong className="text-white">{profile?.username || session.user.email}</strong>
            </span>
          </div>
        </header>

        {/* View 1: Entry / Lobby Screen */}
        {!activeEntry ? (
          <div className="flex-1 w-full flex items-center justify-center p-3.5 sm:p-5">
            <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-2xl relative">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-xl font-black truncate">
                    Welcome, {profile?.username || 'Player'}
                  </h1>
                  <p className="text-slate-400 text-xs">
                    Open a saved league, create a new comp, or join with an invite code
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                <button
                  onClick={() => {
                    setFormError('');
                    setFormLogoFile(null);
                    setFormLogoPreview('');
                    setFormExtraLifeRoundsInput('');
                    setActiveModal('create');
                  }}
                  className="flex items-center justify-center gap-2 p-3 bg-blue-950/60 border border-blue-800/80 hover:bg-blue-900/60 rounded-xl text-xs font-bold text-blue-200 transition"
                >
                  <PlusCircle className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Create Comp with Friends</span>
                </button>

                <button
                  onClick={() => {
                    setFormError('');
                    setActiveModal('join');
                  }}
                  className="flex items-center justify-center gap-2 p-3 bg-emerald-950/60 border border-emerald-800/80 hover:bg-emerald-900/60 rounded-xl text-xs font-bold text-emerald-200 transition"
                >
                  <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Join with Invite Code</span>
                </button>
              </div>

              {myLeagues.length > 0 && (
                <div className="mb-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Your Saved Competitions ({myLeagues.length})
                  </div>
                  <div className="space-y-2">
                    {myLeagues.map((m) => {
                      const code = m.leagues?.invite_code;
                      const isCopied = copiedCode === code;
                      const tipStatus = lobbyTipStatus[m.league_id];

                      return (
                        <div
                          key={m.id}
                          className="w-full flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500 transition"
                        >
                          <button
                            type="button"
                            onClick={() => openSavedLeague(m)}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                          >
                            {m.leagues?.logo_url ? (
                              <img
                                src={m.leagues.logo_url}
                                alt={m.leagues?.name || 'League Logo'}
                                className="w-9 h-9 rounded-lg object-cover border border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                                <SportBallIcon sport={m.leagues?.sport || 'NRL'} className="w-5 h-5" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-sm text-white truncate">
                                  {m.leagues?.name}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-blue-300 shrink-0">
                                  {m.leagues?.sport || 'NRL'} {m.leagues?.season || ''}
                                </span>
                                {tipStatus === 'tipped' && (
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-600/60 text-emerald-300">
                                    Tipped ✓
                                  </span>
                                )}
                                {tipStatus === 'needs_tip' && (
                                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-amber-950/90 border border-amber-500/70 text-amber-300">
                                    Needs Tip!
                                  </span>
                                )}
                                {m.leagues?.game_mode === 'wildcard' && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-950 border border-sky-700/60 text-sky-300">
                                    Wildcard
                                  </span>
                                )}
                                {m.leagues?.created_by === session?.user?.id && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-950 border border-purple-700/60 text-purple-300">
                                    Admin
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                Code: {code}
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-2 shrink-0">
                            {code && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyInviteLink(code, m.leagues?.name);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[10px] font-bold text-amber-300 transition"
                                title="Copy shareable invite link"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-300">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy Link</span>
                                  </>
                                )}
                              </button>
                            )}
                            <LivesDisplay
                              remainingLives={m.lives}
                              totalLives={m.leagues?.starting_lives || m.lives}
                              size="xs"
                            />
                            <button
                              type="button"
                              onClick={() => openSavedLeague(m)}
                              className="p-1 text-slate-400 hover:text-white"
                              aria-label="Open League"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="relative flex py-1.5 items-center mb-4">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Or Practice Solo
                </span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              {setupStep === 'league' ? (
                <div className="space-y-2">
                  {Object.entries(LEAGUE_CONFIG).map(([code, config]) => {
                    const seasonLabel = getActiveSeasonInfo(code).label;
                    return (
                      <button
                        key={code}
                        onClick={() => {
                          setSelectedLeague(code);
                          setSetupStep('lives');
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-blue-500 hover:bg-slate-800 transition group text-left"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <SportBallIcon sport={code} className="w-6 h-6 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-base text-white group-hover:text-blue-400 transition">
                                {code}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                {seasonLabel}
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 truncate">{config.name}</div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Choose Lives
                    </span>
                    <button
                      onClick={() => setSetupStep('league')}
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <SportBallIcon sport={selectedLeague} className="w-3.5 h-3.5" />
                      <span>Change Sport ({selectedLeague})</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((count) => (
                      <button
                        key={count}
                        onClick={() =>
                          setActiveEntry({
                            league: selectedLeague,
                            season: getActiveSeasonInfo(selectedLeague).label,
                            startRound: detectCurrentLeagueRound(selectedLeague, dbFixtures),
                            createdAt: new Date().toISOString(),
                            totalLives: count,
                            remainingLives: count,
                            memberStatus: 'active',
                            gameMode: 'standard',
                            drawShieldsAllowed: 0,
                            doubleChancesAllowed: 0,
                            extraLifeRounds: [],
                            logoUrl: null,
                            createdBy: null
                          })
                        }
                        className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500 transition flex flex-col items-center gap-2"
                      >
                        <div className="flex gap-1">
                          {Array.from({ length: count }).map((_, i) => (
                            <Heart key={i} className="w-4 h-4 fill-rose-500 text-rose-500" />
                          ))}
                        </div>
                        <div className="text-center font-bold text-white text-xs">
                          {count} {count === 1 ? 'Life' : 'Lives'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* View 2: Tabbed League Workspace */
          <main className="p-3 sm:p-4 md:p-6 max-w-7xl w-full min-w-0 mx-auto space-y-3.5 sm:space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900 border border-slate-800 p-3 sm:px-4 sm:py-3 rounded-xl gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {activeEntry.logoUrl ? (
                  <img
                    src={activeEntry.logoUrl}
                    alt={activeEntry.compName || 'League Logo'}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl object-cover border border-slate-700 shrink-0 shadow"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                    <SportBallIcon sport={activeEntry.league} className="w-5 h-5" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <span className="truncate max-w-[200px] sm:max-w-none text-slate-200">
                      {activeEntry.compName || `${activeEntry.league} Solo`}
                    </span>
                    <span>
                      - {activeEntry.league} {activeEntry.season}
                    </span>
                    {isEplWildcardLeague && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950 border border-sky-700/60 text-sky-300 text-[10px]">
                        <Shield className="w-2.5 h-2.5" /> {myDrawShieldsRemaining} Shields
                      </span>
                    )}
                    {isWildcardLeague && Number(activeEntry.doubleChancesAllowed || 0) > 0 && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-950 border border-purple-600/60 text-purple-200 text-[10px]">
                        <RotateCcw className="w-2.5 h-2.5" /> {myDoubleChancesRemaining} 2nd Chance
                      </span>
                    )}
                    {activeEntry.inviteCode && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyInviteLink(activeEntry.inviteCode, activeEntry.compName)
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-amber-300 hover:text-amber-200 bg-slate-950 hover:bg-slate-800 px-2 py-0.5 rounded border border-amber-500/40 transition cursor-pointer"
                        title="Click to copy shareable invite link"
                      >
                        <span>Code: {activeEntry.inviteCode}</span>
                        {copiedCode === activeEntry.inviteCode ? (
                          <span className="inline-flex items-center gap-0.5 text-emerald-400 font-sans font-black text-[10px] uppercase">
                            <Check className="w-3 h-3" /> Copied!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-amber-400 font-sans font-bold text-[10px] uppercase">
                            <Share2 className="w-3 h-3" /> Copy Link
                          </span>
                        )}
                      </button>
                    )}
                    {isLeagueCreator && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmCloseComp(false);
                          setManageExtraLifeInput(extraLifeRoundsList.join(', '));
                          setActiveModal('manage');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-950/80 hover:bg-purple-900 border border-purple-600/70 text-purple-200 text-[10px] font-black transition"
                        title="Edit members, extra life rounds, or close down comp"
                      >
                        <Settings className="w-3 h-3 text-purple-300" />
                        <span>Manage Comp</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-slate-400 mt-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>
                      Kickoff:{' '}
                      <strong className="text-slate-200">
                        {areRoundFixturesReleased
                          ? formatLocalKickoff(currentRoundKickoff)
                          : 'Not released yet'}
                      </strong>
                    </span>
                    {!areRoundFixturesReleased ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-bold">
                        Awaiting Draw
                      </span>
                    ) : isCurrentRoundLocked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/70 border border-rose-700/60 text-rose-300 text-[10px] font-bold">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-[10px] font-bold">
                          Open
                        </span>
                        {lockoutCountdown && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/60 text-amber-200 text-[10px] font-black">
                            Locks in {lockoutCountdown}
                          </span>
                        )}
                      </>
                    )}
                    <span className="inline-flex md:hidden items-center px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                      <LivesDisplay
                        remainingLives={activeEntry.remainingLives}
                        totalLives={activeEntry.totalLives}
                        size="xs"
                      />
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 md:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveTab('picks')}
                  className={`relative flex items-center justify-center gap-1.5 px-2.5 py-2 md:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                    activeTab === 'picks'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Pick Teams</span>
                  {needsTipThisRound && (
                    <span
                      className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"
                      title="You haven't tipped for this open round yet"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('standings')}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-2 md:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                    activeTab === 'standings'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Standings{activeEntry.compId ? ` (${leagueMembers.length})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-2 md:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                    activeTab === 'chat'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    Board{leagueMessages.length > 0 ? ` (${leagueMessages.length})` : ''}
                  </span>
                </button>
              </div>
            </div>

            {needsTipThisRound && activeTab !== 'picks' && (
              <div className="px-3.5 py-2.5 bg-amber-950/60 border border-amber-500/60 rounded-xl text-xs text-amber-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    You haven&apos;t tipped for{' '}
                    <strong>
                      Round {currentRound} ({getRoundBracketLabel(currentRound)})
                    </strong>{' '}
                    yet{lockoutCountdown ? ` — locks in ${lockoutCountdown}` : ''}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('picks')}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] shrink-0 transition"
                >
                  Pick Now
                </button>
              </div>
            )}

            {statusMessage && (
              <div className="px-3.5 py-2.5 bg-amber-950/60 border border-amber-500/70 rounded-xl text-xs text-amber-100 flex items-start sm:items-center justify-between gap-2 shadow">
                <div className="flex items-start sm:items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                  <span className="font-semibold break-words">{statusMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusMessage('')}
                  className="text-amber-300 hover:text-white p-0.5 shrink-0"
                  aria-label="Dismiss message"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* ===============================================================
                TAB 1: HEAD-TO-HEAD MATCHUPS
            =============================================================== */}
            {activeTab === 'picks' && (
              <div
                className={`grid grid-cols-1 gap-4 items-start ${
                  isEplLeague
                    ? 'xl:grid-cols-[200px_minmax(0,1fr)_220px]'
                    : 'xl:grid-cols-[minmax(0,1fr)_220px]'
                }`}
              >
                {isEplLeague && (
                  <aside className="w-full xl:w-[200px] shrink-0 xl:sticky xl:top-20 order-2 xl:order-1">
                    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl text-center">
                      <div className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-400/90 mb-3">
                        Proudly Sponsored By
                      </div>
                      <div className="w-full flex items-center justify-center bg-slate-950/75 rounded-xl p-3 border border-slate-800/80">
                        <img
                          src={lcbLogo}
                          alt="EPL Sponsor"
                          onError={handleSponsorImgError}
                          className="w-full max-w-[170px] xl:max-w-full max-h-48 xl:max-h-72 h-auto object-contain mx-auto"
                        />
                      </div>
                    </div>
                  </aside>
                )}

                <div className={`space-y-3.5 min-w-0 ${isEplLeague ? 'order-1 xl:order-2' : ''}`}>
                  {/* Extra Life Round Banner */}
                  {isCurrentRoundExtraLife && (
                    <div className="px-4 py-2.5 bg-gradient-to-r from-emerald-950/90 via-amber-950/80 to-emerald-950/90 border border-amber-400/70 rounded-xl flex items-center gap-3 text-amber-100 shadow-lg">
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400 shrink-0" />
                      <div className="text-xs sm:text-sm">
                        <span className="font-black uppercase tracking-wider text-amber-300">
                          Extra Life Round!
                        </span>{' '}
                        Get your pick right in Round {currentRound} to earn{' '}
                        <strong className="text-emerald-300">+1 Life</strong> (stacks above starting lives).
                      </div>
                    </div>
                  )}

                  {isCurrentPlayerEliminated && (
                    <div className="px-4 py-3 bg-rose-950/75 border border-rose-500/70 rounded-xl flex items-center gap-3 text-rose-100 shadow-lg">
                      <EliminatedFaceIcon className="w-7 h-7 shrink-0" />
                      <div className="text-xs sm:text-sm">
                        <div className="font-black uppercase tracking-wider text-rose-300">
                          You Have Been Eliminated
                        </div>
                        <div className="text-rose-200/90 text-xs mt-0.5">
                          You have lost all lives in this competition and can no longer tip teams.
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-slate-900/80 border border-slate-800 p-3 sm:px-4 sm:py-2.5 rounded-xl gap-2.5">
                    <div className="flex items-center justify-between sm:justify-start gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                        <span className="font-black text-xs sm:text-sm text-white truncate">
                          Round {currentRound} ({getRoundBracketLabel(currentRound)})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {currentCycleNumber > 1 && (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-600/60 text-emerald-300">
                            Cycle {currentCycleNumber} • Pool Reset
                          </span>
                        )}
                        <span className="text-[11px] sm:text-xs text-slate-400">
                          {currentCyclePicks.length}/{teams.length} used
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isEplWildcardLeague &&
                          activeRoundPick &&
                          !isCurrentRoundLocked &&
                          !isCurrentPlayerEliminated && (
                            <button
                              type="button"
                              disabled={pickBusy || !canToggleDrawShield}
                              onClick={handleToggleDrawShield}
                              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition ${
                                isShieldActiveThisRound
                                  ? 'bg-sky-600 border-sky-400 text-white shadow'
                                  : canToggleDrawShield
                                  ? 'bg-sky-950/60 hover:bg-sky-900/70 border-sky-700/70 text-sky-200'
                                  : 'bg-slate-900 border-slate-800 text-slate-500 opacity-50 cursor-not-allowed'
                              }`}
                              title="Protect your life if your EPL team draws"
                            >
                              <Shield className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {isShieldActiveThisRound
                                  ? 'Draw Shield ON'
                                  : `Draw Shield (${myDrawShieldsRemaining})`}
                              </span>
                            </button>
                          )}

                        {activeRoundPick && !isCurrentRoundLocked && !isCurrentPlayerEliminated && (
                          <button
                            type="button"
                            disabled={pickBusy}
                            onClick={handleClearPick}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 disabled:opacity-50 border border-rose-700/70 text-xs font-bold text-rose-200 transition"
                            title={`Remove ${activeRoundPick.team_name} from Round ${currentRound}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span className="truncate max-w-[110px] sm:max-w-none">
                              {pickBusy ? 'Clearing...' : `Clear (${activeRoundPick.team_name})`}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentRound((r) => Math.max(1, r - 1));
                            setStatusMessage('');
                          }}
                          disabled={currentRound === 1}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold rounded-lg transition shrink-0"
                        >
                          Prev
                        </button>

                        <select
                          value={currentRound}
                          onChange={(e) => {
                            setCurrentRound(Number(e.target.value));
                            setStatusMessage('');
                          }}
                          aria-label="Select Round from Dropdown"
                          className="flex-1 sm:flex-initial min-w-0 bg-slate-950 border border-slate-700 hover:border-blue-500 rounded-lg px-2 py-1.5 text-base sm:text-xs font-bold text-blue-300 focus:outline-none focus:border-blue-500 cursor-pointer"
                        >
                          {dropdownRounds.map((rNum) => {
                            const roundPick = picks.find((p) => Number(p.round) === rNum);
                            const isExtra = extraLifeRoundsList.includes(rNum);
                            return (
                              <option key={rNum} value={rNum} className="bg-slate-900 text-white">
                                R{rNum} ({getRoundBracketLabel(rNum, true)})
                                {isExtra ? ' [+1 Life]' : ''}
                                {roundPick
                                  ? ` • ${roundPick.team_name}${
                                      roundPick.draw_shield_used ? ' [Shield]' : ''
                                    }${roundPick.double_chance_used ? ' [2x]' : ''}`
                                  : ''}
                              </option>
                            );
                          })}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setCurrentRound((r) => r + 1);
                            setStatusMessage('');
                          }}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-lg transition shrink-0"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>

                  {loading && roundMatches.length === 0 ? (
                    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-8 text-center">
                      <RefreshCw className="w-6 h-6 text-blue-400 animate-spin mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-300">Loading matchups...</p>
                    </div>
                  ) : !areRoundFixturesReleased ? (
                    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-2.5">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <h3 className="font-black text-sm sm:text-base text-white">
                        Fixtures Not Released Yet for Round {currentRound} (
                        {getRoundBracketLabel(currentRound)})
                      </h3>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        Official matchups and broadcast kickoff times for{' '}
                        <strong className="text-slate-200">
                          {getRoundBracketLabel(currentRound)}
                        </strong>{' '}
                        haven&apos;t been published yet. Fixtures update automatically once released.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                      {roundMatches.map((match) => {
                        const {
                          home,
                          away,
                          kickoffUTC,
                          status,
                          winnerShortCode,
                          isDraw,
                          homeScore,
                          awayScore
                        } = match;
                        const localGameTime = formatLocalKickoff(kickoffUTC);
                        const isFinished = status === 'FINISHED';

                        const hasScore = homeScore !== null && awayScore !== null;
                        const matchIsDraw =
                          Boolean(isDraw) ||
                          (isFinished && hasScore && Number(homeScore) === Number(awayScore));
                        const resolvedWinner = !matchIsDraw
                          ? winnerShortCode ||
                            (hasScore && Number(homeScore) !== Number(awayScore)
                              ? Number(homeScore) > Number(awayScore)
                                ? home.short_code
                                : away.short_code
                              : null)
                          : null;

                        const homeUsedRound = teamRoundMap.get(String(home.id));
                        const homeSelectedHere = homeUsedRound === Number(currentRound);
                        const homeUsedElsewhere =
                          homeUsedRound !== undefined && !homeSelectedHere;
                        const homeCanDoubleChance = homeUsedElsewhere && canUseDoubleChanceThisRound;

                        const awayUsedRound = teamRoundMap.get(String(away.id));
                        const awaySelectedHere = awayUsedRound === Number(currentRound);
                        const awayUsedElsewhere =
                          awayUsedRound !== undefined && !awaySelectedHere;
                        const awayCanDoubleChance = awayUsedElsewhere && canUseDoubleChanceThisRound;

                        const gameStarted = nowTick >= kickoffUTC.getTime();
                        const roundLocked = isCurrentRoundLocked || gameStarted;

                        const pickStatus = activeRoundPick?.status;
                        const hasDrawShieldHere = Boolean(activeRoundPick?.draw_shield_used);
                        const hasDoubleChanceHere = Boolean(activeRoundPick?.double_chance_used);

                        const homePickWon =
                          homeSelectedHere &&
                          (pickStatus === 'win' ||
                            (isFinished &&
                              ((!matchIsDraw && resolvedWinner === home.short_code) ||
                                (matchIsDraw && hasDrawShieldHere))));
                        const homePickLost =
                          homeSelectedHere &&
                          (pickStatus === 'loss' || (isFinished && !homePickWon));

                        const awayPickWon =
                          awaySelectedHere &&
                          (pickStatus === 'win' ||
                            (isFinished &&
                              ((!matchIsDraw && resolvedWinner === away.short_code) ||
                                (matchIsDraw && hasDrawShieldHere))));
                        const awayPickLost =
                          awaySelectedHere &&
                          (pickStatus === 'loss' || (isFinished && !awayPickWon));

                        const cardWon = homePickWon || awayPickWon;
                        const cardLost = homePickLost || awayPickLost;
                        const cardSelected = homeSelectedHere || awaySelectedHere;
                        const cardShieldActive = cardSelected && hasDrawShieldHere;
                        const cardDoubleChanceActive = cardSelected && hasDoubleChanceHere;

                        const homeDisabled =
                          pickBusy ||
                          (homeUsedElsewhere && !homeCanDoubleChance) ||
                          roundLocked ||
                          isCurrentPlayerEliminated;
                        const awayDisabled =
                          pickBusy ||
                          (awayUsedElsewhere && !awayCanDoubleChance) ||
                          roundLocked ||
                          isCurrentPlayerEliminated;

                        const scorePart = hasScore
                          ? ` (${home.short_code} ${homeScore} - ${awayScore} ${away.short_code})`
                          : '';
                        const finishedFooterText = matchIsDraw
                          ? `Full Time — Draw${scorePart}`
                          : resolvedWinner
                          ? `Full Time — ${resolvedWinner} Won${scorePart}`
                          : `Full Time${scorePart}`;

                        return (
                          <div
                            key={match.id}
                            className={`bg-slate-900 border rounded-xl overflow-hidden transition w-full min-w-0 ${
                              cardWon
                                ? 'border-emerald-500 ring-1 ring-emerald-500/50 shadow-lg'
                                : cardLost
                                ? 'border-rose-500 ring-1 ring-rose-500/50 shadow-lg'
                                : cardShieldActive
                                ? 'border-sky-400 ring-2 ring-sky-400/75 shadow-[0_0_20px_rgba(56,189,248,0.3)]'
                                : cardDoubleChanceActive
                                ? 'border-purple-400 ring-2 ring-purple-400/75 shadow-[0_0_20px_rgba(192,132,252,0.3)]'
                                : cardSelected
                                ? 'border-amber-400 ring-1 ring-amber-400/60 shadow-lg'
                                : 'border-slate-800'
                            }`}
                          >
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch">
                              {/* HOME TEAM BUTTON */}
                              <button
                                type="button"
                                disabled={homeDisabled}
                                onClick={() =>
                                  handleSelectTeam(home, `vs ${away.short_code} (Home)`)
                                }
                                className={`p-2.5 sm:p-3 flex items-center gap-2 text-left transition min-w-0 ${
                                  homePickWon
                                    ? 'bg-emerald-950/90 text-white'
                                    : homePickLost
                                    ? 'bg-rose-950/90 text-white'
                                    : homeSelectedHere
                                    ? 'bg-amber-950/85 text-white'
                                    : homeUsedElsewhere && !homeCanDoubleChance
                                    ? 'bg-slate-950/40 opacity-40 cursor-not-allowed'
                                    : homeCanDoubleChance
                                    ? 'bg-purple-950/35 hover:bg-purple-900/45'
                                    : roundLocked || isCurrentPlayerEliminated
                                    ? 'opacity-65 cursor-not-allowed'
                                    : 'hover:bg-slate-800/80 active:bg-slate-800'
                                }`}
                              >
                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-800/90 p-1 flex items-center justify-center overflow-hidden border border-slate-700/60 shrink-0">
                                  {home.logo_url ? (
                                    <img
                                      src={home.logo_url}
                                      alt={home.name}
                                      className="w-full h-full object-contain"
                                      onError={handleLogoError}
                                    />
                                  ) : (
                                    <span className="font-mono text-[10px] font-bold text-slate-400">
                                      {home.short_code}
                                    </span>
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1">
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                                      Home
                                    </span>
                                    {homePickWon ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    ) : homePickLost ? (
                                      <X className="w-3.5 h-3.5 text-rose-400 stroke-[3] shrink-0" />
                                    ) : homeSelectedHere ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    ) : null}
                                    {homeSelectedHere && hasDrawShieldHere && (
                                      <Shield
                                        className="w-3.5 h-3.5 text-sky-400 shrink-0"
                                        title="Draw Shield Active"
                                      />
                                    )}
                                    {isFinished && resolvedWinner === home.short_code && (
                                      <span className="text-[9px] font-black px-1 rounded bg-emerald-500/20 text-emerald-300">
                                        WIN
                                      </span>
                                    )}
                                  </div>
                                  <div className="font-bold text-xs sm:text-sm text-white truncate">
                                    {home.name}
                                  </div>
                                  <div className="text-[10px] font-semibold mt-0.5 truncate">
                                    {homePickWon ? (
                                      <span className="text-emerald-300 font-black uppercase">
                                        Correct ✓
                                      </span>
                                    ) : homePickLost ? (
                                      <span className="text-rose-300 font-black uppercase">
                                        Wrong ✕
                                      </span>
                                    ) : homeSelectedHere ? (
                                      <span className="text-amber-300 font-black uppercase">
                                        {roundLocked ? 'Locked In' : hasDoubleChanceHere ? '2nd Chance ✓' : 'Pick Confirmed ✓'}
                                      </span>
                                    ) : homeCanDoubleChance ? (
                                      <span className="text-purple-300 font-bold">
                                        Use 2nd Chance (R{homeUsedRound})
                                      </span>
                                    ) : homeUsedElsewhere ? (
                                      <span className="text-amber-500/80">
                                        Used R{homeUsedRound}
                                      </span>
                                    ) : (
                                      <span className="text-slate-500">{home.short_code}</span>
                                    )}
                                  </div>
                                </div>
                              </button>

                              {/* CENTER DIVIDER */}
                              <div className="flex flex-col items-center justify-center px-1.5 sm:px-2 bg-slate-950/50 border-x border-slate-800/70">
                                {isFinished && hasScore ? (
                                  <span className="text-[11px] font-black text-white whitespace-nowrap">
                                    {homeScore}-{awayScore}
                                  </span>
                                ) : (
                                  <span className="text-[11px] font-black uppercase text-slate-500">
                                    {isFinished ? 'FT' : 'v'}
                                  </span>
                                )}
                              </div>

                              {/* AWAY TEAM BUTTON */}
                              <button
                                type="button"
                                disabled={awayDisabled}
                                onClick={() =>
                                  handleSelectTeam(away, `@ ${home.short_code} (Away)`)
                                }
                                className={`p-2.5 sm:p-3 flex items-center justify-end gap-2 text-right transition min-w-0 ${
                                  awayPickWon
                                    ? 'bg-emerald-950/90 text-white'
                                    : awayPickLost
                                    ? 'bg-rose-950/90 text-white'
                                    : awaySelectedHere
                                    ? 'bg-amber-950/85 text-white'
                                    : awayUsedElsewhere && !awayCanDoubleChance
                                    ? 'bg-slate-950/40 opacity-40 cursor-not-allowed'
                                    : awayCanDoubleChance
                                    ? 'bg-purple-950/35 hover:bg-purple-900/45'
                                    : roundLocked || isCurrentPlayerEliminated
                                    ? 'opacity-65 cursor-not-allowed'
                                    : 'hover:bg-slate-800/80 active:bg-slate-800'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-end gap-1">
                                    {isFinished && resolvedWinner === away.short_code && (
                                      <span className="text-[9px] font-black px-1 rounded bg-emerald-500/20 text-emerald-300">
                                        WIN
                                      </span>
                                    )}
                                    {awaySelectedHere && hasDrawShieldHere && (
                                      <Shield
                                        className="w-3.5 h-3.5 text-sky-400 shrink-0"
                                        title="Draw Shield Active"
                                      />
                                    )}
                                    {awayPickWon ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    ) : awayPickLost ? (
                                      <X className="w-3.5 h-3.5 text-rose-400 stroke-[3] shrink-0" />
                                    ) : awaySelectedHere ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    ) : null}
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                                      Away
                                    </span>
                                  </div>
                                  <div className="font-bold text-xs sm:text-sm text-white truncate">
                                    {away.name}
                                  </div>
                                  <div className="text-[10px] font-semibold mt-0.5 truncate">
                                    {awayPickWon ? (
                                      <span className="text-emerald-300 font-black uppercase">
                                        Correct ✓
                                      </span>
                                    ) : awayPickLost ? (
                                      <span className="text-rose-300 font-black uppercase">
                                        Wrong ✕
                                      </span>
                                    ) : awaySelectedHere ? (
                                      <span className="text-amber-300 font-black uppercase">
                                        {roundLocked ? 'Locked In' : hasDoubleChanceHere ? '2nd Chance ✓' : 'Pick Confirmed ✓'}
                                      </span>
                                    ) : awayCanDoubleChance ? (
                                      <span className="text-purple-300 font-bold">
                                        Use 2nd Chance (R{awayUsedRound})
                                      </span>
                                    ) : awayUsedElsewhere ? (
                                      <span className="text-amber-500/80">
                                        Used R{awayUsedRound}
                                      </span>
                                    ) : (
                                      <span className="text-slate-500">{away.short_code}</span>
                                    )}
                                  </div>
                                </div>

                                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-800/90 p-1 flex items-center justify-center overflow-hidden border border-slate-700/60 shrink-0">
                                  {away.logo_url ? (
                                    <img
                                      src={away.logo_url}
                                      alt={away.name}
                                      className="w-full h-full object-contain"
                                      onError={handleLogoError}
                                    />
                                  ) : (
                                    <span className="font-mono text-[10px] font-bold text-slate-400">
                                      {away.short_code}
                                    </span>
                                  )}
                                </div>
                              </button>
                            </div>

                            <div
                              className={`px-3 py-1.5 border-t flex items-center justify-center gap-1.5 text-[11px] ${
                                cardWon
                                  ? 'bg-emerald-950/95 border-emerald-700/70 text-emerald-200 font-bold'
                                  : cardLost
                                  ? 'bg-rose-950/95 border-rose-700/70 text-rose-200 font-bold'
                                  : cardShieldActive
                                  ? 'bg-amber-950/95 border-sky-400/70 text-amber-200 font-bold'
                                  : cardDoubleChanceActive
                                  ? 'bg-purple-950/95 border-purple-400/70 text-purple-200 font-bold'
                                  : cardSelected
                                  ? 'bg-amber-950/95 border-amber-500/60 text-amber-200 font-bold'
                                  : 'bg-slate-950/80 border-slate-800/80 text-slate-400'
                              }`}
                            >
                              {cardShieldActive && !isFinished ? (
                                <Shield className="w-3 h-3 text-sky-400 shrink-0" />
                              ) : (
                                <Clock className="w-3 h-3 opacity-75 shrink-0" />
                              )}
                              <span>
                                {isFinished ? finishedFooterText : localGameTime}
                                {cardShieldActive && !isFinished ? ' • Draw Shield Active' : ''}
                                {cardDoubleChanceActive && !isFinished ? ' • Double Chance' : ''}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {roundByeTeam && (
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        {roundByeTeam.logo_url && (
                          <img
                            src={roundByeTeam.logo_url}
                            alt={roundByeTeam.name}
                            className="w-5 h-5 object-contain opacity-60 shrink-0"
                            onError={handleLogoError}
                          />
                        )}
                        <span>
                          <strong className="text-slate-300">{roundByeTeam.name}</strong> has a{' '}
                          <span className="font-bold uppercase text-amber-400/90">Bye</span> in Round{' '}
                          {currentRound} ({getRoundBracketLabel(currentRound)})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">Not available to pick</span>
                    </div>
                  )}
                </div>

                <aside
                  className={`w-full xl:w-[220px] shrink-0 xl:sticky xl:top-20 ${
                    isEplLeague ? 'order-3' : ''
                  }`}
                >
                  <a
                    href={BLENDSMITHS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-2xl p-4 shadow-xl transition group text-center"
                    title="Visit Blendsmiths"
                  >
                    <div className="flex items-center justify-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-400/90 mb-3">
                      <span>League Partner</span>
                      <ExternalLink className="w-3 h-3 opacity-75 group-hover:opacity-100 transition" />
                    </div>
                    <div className="w-full flex items-center justify-center bg-slate-950/75 rounded-xl p-3 border border-slate-800/80">
                      <img
                        src={smiLogo}
                        alt="Blendsmiths"
                        onError={handleSponsorImgError}
                        className="w-full max-w-[180px] xl:max-w-full max-h-48 xl:max-h-72 h-auto object-contain mx-auto"
                      />
                    </div>
                    <div className="mt-2.5 text-[11px] font-semibold text-slate-400 group-hover:text-amber-300 transition">
                      Visit Blendsmiths &rarr;
                    </div>
                  </a>
                </aside>
              </div>
            )}

            {/* ===============================================================
                TAB 2: STANDINGS
            =============================================================== */}
            {activeTab === 'standings' && (
              <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl max-w-4xl w-full min-w-0 mx-auto">
                <div className="p-3 sm:p-3.5 border-b border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20 shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-black text-sm sm:text-base text-white truncate">
                        {activeEntry.compName || `${activeEntry.league} Solo`} — Standings
                      </h2>
                    </div>
                  </div>
                </div>

                {!activeEntry.compId ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    You are in Solo Practice mode. Create or join a competition with an invite code to compare standings with friends.
                  </div>
                ) : (
                  <div className="w-full overflow-x-auto overscroll-x-contain">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-950/90 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="py-2 px-2.5 sm:px-3 sticky left-0 bg-slate-950 z-10 min-w-[120px] sm:min-w-[155px]">
                            Player
                          </th>
                          <th className="py-2 px-2 text-center min-w-[66px] sm:min-w-[78px]">
                            Lives
                          </th>
                          {horizontalRounds.map((rNum) => {
                            const actual = getActualLeagueRound(rNum);
                            const isExtra = extraLifeRoundsList.includes(rNum);
                            return (
                              <th
                                key={rNum}
                                onClick={() => {
                                  setCurrentRound(rNum);
                                  setActiveTab('picks');
                                  setStatusMessage('');
                                }}
                                title={`Jump to Round ${rNum} (${getRoundBracketLabel(rNum)})${isExtra ? ' — Extra Life Round' : ''}`}
                                className={`py-2 px-2 text-center min-w-[78px] sm:min-w-[90px] cursor-pointer transition hover:text-white ${
                                  rNum === Number(currentRound)
                                    ? 'text-blue-400 bg-blue-950/30 border-b-2 border-blue-500'
                                    : ''
                                }`}
                              >
                                <div className="flex flex-col items-center justify-center">
                                  <span className="inline-flex items-center gap-0.5">
                                    R{rNum}
                                    {isExtra && (
                                      <span className="text-[9px] text-amber-400 font-black">+1♥</span>
                                    )}
                                  </span>
                                  <span className="text-[9px] font-normal text-slate-500">
                                    ({activeEntry.league === 'EPL' ? `MW ${actual}` : `Rd ${actual}`})
                                  </span>
                                </div>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70 text-sm">
                        {leagueMembers.map((member, idx) => {
                          const isMe = member.user_id === session.user.id;
                          const isEliminated =
                            Number(member.lives) <= 0 || member.status === 'eliminated';
                          const displayName = member.profiles?.username || 'Player';

                          return (
                            <tr
                              key={member.id}
                              className={
                                isEliminated
                                  ? 'opacity-75 bg-rose-950/15'
                                  : isMe
                                  ? 'bg-blue-950/15'
                                  : 'hover:bg-slate-800/30'
                              }
                            >
                              <td className="py-2 px-2.5 sm:px-3 sticky left-0 bg-slate-900 z-10 whitespace-nowrap font-bold max-w-[140px] sm:max-w-[175px]">
                                <div className="flex items-start sm:items-center gap-1.5">
                                  <span className="text-[11px] font-mono text-slate-500 mt-0.5 sm:mt-0">
                                    {idx + 1}.
                                  </span>
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-1.5 min-w-0">
                                    <span className="text-white text-[11px] sm:text-sm truncate">
                                      {displayName}
                                    </span>
                                    {isMe && (
                                      <span className="text-[8px] sm:text-[9px] px-1 py-0.5 rounded bg-blue-500/20 text-blue-300 font-black w-fit shrink-0">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="py-2 px-2 text-center whitespace-nowrap">
                                <div className="inline-flex flex-col items-center gap-0.5">
                                  <LivesDisplay
                                    remainingLives={isEliminated ? 0 : member.lives}
                                    totalLives={Math.max(activeEntry.totalLives, Number(member.lives || 0))}
                                    size="xs"
                                  />
                                  {isEliminated && (
                                    <span className="text-[9px] font-black uppercase px-1.5 rounded bg-rose-500/20 text-rose-400">
                                      OUT
                                    </span>
                                  )}
                                </div>
                              </td>

                              {horizontalRounds.map((rNum) => {
                                const pick = allLeaguePicks.find(
                                  (p) =>
                                    p.user_id === member.user_id &&
                                    Number(p.round_number) === rNum
                                );

                                const canSeePick = isMe || isRoundStarted(rNum);

                                return (
                                  <td
                                    key={rNum}
                                    className={`py-1.5 px-2 text-center whitespace-nowrap ${
                                      rNum === Number(currentRound) ? 'bg-blue-950/10' : ''
                                    }`}
                                  >
                                    {!pick ? (
                                      <span className="text-slate-600 text-xs">—</span>
                                    ) : !canSeePick ? (
                                      <span
                                        title={`Hidden until Round ${rNum} (${getRoundBracketLabel(
                                          rNum
                                        )}) kickoff (${formatLocalKickoff(
                                          getRoundFirstKickoff(rNum)
                                        )})`}
                                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/60"
                                      >
                                        <Lock className="w-2.5 h-2.5 text-amber-400" />
                                        Tipped
                                      </span>
                                    ) : (
                                      <div
                                        title={
                                          pick.status === 'win'
                                            ? 'Correct Tip'
                                            : pick.status === 'loss'
                                            ? 'Wrong Tip — 1 Life Lost'
                                            : pick.status === 'auto_pick'
                                            ? 'Auto-assigned random available club at kickoff'
                                            : undefined
                                        }
                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-bold shadow-xs ${
                                          pick.status === 'win'
                                            ? 'bg-emerald-600/45 border-emerald-400 text-emerald-100'
                                            : pick.status === 'loss'
                                            ? 'bg-rose-600/45 border-rose-400 text-rose-100'
                                            : pick.status === 'auto_pick'
                                            ? 'bg-amber-950/60 border-amber-500/50 text-amber-200'
                                            : 'bg-slate-800 border-slate-700 text-white'
                                        }`}
                                      >
                                        {pick.teams?.logo_url && (
                                          <img
                                            src={pick.teams.logo_url}
                                            alt=""
                                            className="w-3 h-3 object-contain"
                                            onError={handleLogoError}
                                          />
                                        )}
                                        <span>
                                          {pick.teams?.short_code || pick.teams?.name || 'Team'}
                                        </span>
                                        {pick.draw_shield_used && (
                                          <Shield className="w-3 h-3 text-sky-300 shrink-0" />
                                        )}
                                        {pick.double_chance_used && (
                                          <span className="text-[9px] font-black text-purple-300">
                                            2x
                                          </span>
                                        )}
                                        {pick.extra_life_awarded && (
                                          <span className="text-[9px] font-black text-amber-300">
                                            +1♥
                                          </span>
                                        )}
                                        {pick.status === 'auto_pick' && (
                                          <span className="text-[9px] uppercase text-amber-400">
                                            Auto
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ===============================================================
                TAB 3: LEAGUE MESSAGE BOARD
            =============================================================== */}
            {activeTab === 'chat' && (
              <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col w-full min-w-0">
                <div className="p-3.5 sm:p-4 border-b border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20 shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-black text-sm sm:text-base text-white truncate">
                        {activeEntry.compName || `${activeEntry.league} Solo`} — Message Board
                      </h2>
                      <p className="text-xs text-slate-400 truncate">
                        Open chat for everyone in this competition
                      </p>
                    </div>
                  </div>
                </div>

                {!activeEntry.compId ? (
                  <div className="p-8 text-center text-sm text-slate-400">
                    You are in Solo Practice mode. Create or join a competition with an invite code to chat with your league mates.
                  </div>
                ) : (
                  <>
                    <div className="p-3.5 sm:p-4 space-y-3 max-h-[360px] min-h-[220px] overflow-y-auto bg-slate-950/60">
                      {leagueMessages.length === 0 ? (
                        <div className="h-44 flex flex-col items-center justify-center text-center text-slate-500 text-xs px-4">
                          <MessageSquare className="w-7 h-7 mb-2 opacity-40" />
                          <p className="font-bold text-slate-400">No messages posted yet</p>
                          <p className="mt-0.5">
                            Kick off the banter below—everyone in {activeEntry.compName} can see and reply here.
                          </p>
                        </div>
                      ) : (
                        leagueMessages.map((msg) => {
                          const isMine = msg.user_id === session.user.id;
                          const senderName = msg.profiles?.username || 'Player';
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${
                                isMine ? 'items-end' : 'items-start'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1 px-1">
                                <span className="text-[11px] font-bold text-slate-300">
                                  {isMine ? 'You' : senderName}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {formatMessageTime(msg.created_at)}
                                </span>
                                {isMine && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMessage(msg.id)}
                                    title="Delete your message"
                                    className="text-slate-600 hover:text-rose-400 transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <div
                                className={`max-w-[85%] sm:max-w-[70%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed break-words ${
                                  isMine
                                    ? 'bg-blue-600 text-white rounded-br-sm'
                                    : 'bg-slate-800 border border-slate-700/80 text-slate-100 rounded-bl-sm'
                                }`}
                              >
                                {msg.message}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatBottomRef} />
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        maxLength={500}
                        placeholder="Write a message..."
                        value={newMessageText}
                        onChange={(e) => setNewMessageText(e.target.value)}
                        className="flex-1 min-w-0 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        disabled={sendingMessage || !newMessageText.trim()}
                        className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-xs font-bold text-white transition shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{sendingMessage ? '...' : 'Post'}</span>
                      </button>
                    </form>
                  </>
                )}
              </section>
            )}
          </main>
        )}
      </div>

      {/* CHAMPION CELEBRATION MODAL */}
      {championPopupLeague && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative max-w-md w-full bg-gradient-to-b from-amber-950/90 via-slate-900 to-slate-950 border-2 border-amber-400 rounded-3xl p-6 sm:p-8 text-center shadow-[0_0_60px_rgba(251,191,36,0.45)] overflow-hidden">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.4)] animate-bounce mb-4">
              <Trophy className="w-11 h-11" />
            </div>

            <div className="text-[11px] font-black uppercase tracking-[0.25em] text-amber-300 mb-1">
              Last Man Standing Champion
            </div>

            <h2 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-500 bg-clip-text text-transparent mb-2">
              Congratulations, You Won!
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              Round {championPopupLeague.round} is complete and you are the final survivor remaining in{' '}
              <strong className="text-white">{championPopupLeague.compName}</strong>!
            </p>

            <button
              type="button"
              onClick={() => setChampionPopupLeague(null)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg transition"
            >
              Claim Victory
            </button>
          </div>
        </div>
      )}

      {/* MODAL: MANAGE LEAGUE & MEMBERS */}
      {activeModal === 'manage' && isLeagueCreator && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full max-h-[88dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setConfirmCloseComp(false);
                setActiveModal(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="p-2.5 bg-purple-500/15 rounded-xl text-purple-400 border border-purple-500/30 shrink-0">
                <Settings className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-base sm:text-lg text-white truncate">
                  Manage {activeEntry.compName}
                </h3>
                <p className="text-xs text-slate-400">
                  Update logo, extra life rounds, player lives, or close down comp
                </p>
              </div>
            </div>

            {/* Extra Life Rounds Editor */}
            {isWildcardLeague && (
              <div className="mb-4 p-3 rounded-xl bg-slate-950 border border-amber-800/60 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>Extra Life Rounds (+1 Life on Win)</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 5, 12"
                    value={manageExtraLifeInput}
                    onChange={(e) => setManageExtraLifeInput(e.target.value)}
                    className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={handleAdminSaveExtraLifeRounds}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shrink-0 transition"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}

            <div className="mb-4 p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {activeEntry.logoUrl ? (
                  <img
                    src={activeEntry.logoUrl}
                    alt="League Logo"
                    className="w-11 h-11 rounded-xl object-cover border border-slate-700 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    League Logo
                  </div>
                  <div className="text-xs text-slate-300 truncate">
                    {activeEntry.logoUrl ? 'Custom image active' : 'No custom image uploaded yet'}
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/50 text-xs font-bold text-purple-200 cursor-pointer shrink-0 transition">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingLeagueLogo ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingLeagueLogo}
                  onChange={handleUpdateExistingLeagueLogo}
                  className="hidden"
                />
              </label>
            </div>

            {activeEntry.inviteCode && (
              <div className="mb-4 p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Shareable Invite Link
                  </div>
                  <div className="text-xs font-mono text-amber-300 truncate mt-0.5">
                    {buildInviteUrl(activeEntry.inviteCode)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyInviteLink(activeEntry.inviteCode, activeEntry.compName)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-xs font-bold text-amber-200 shrink-0 transition"
                >
                  {copiedCode === activeEntry.inviteCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                League Members ({leagueMembers.length})
              </div>

              {leagueMembers.map((member) => {
                const isCreatorRow = member.user_id === session.user.id;
                const memberName = member.profiles?.username || 'Player';
                const isElim = Number(member.lives) <= 0 || member.status === 'eliminated';

                return (
                  <div
                    key={member.id}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-white truncate">
                          {memberName}
                        </span>
                        {isCreatorRow && (
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                            Creator
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                            isElim
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {isElim ? 'Eliminated' : 'Active'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <LivesDisplay
                          remainingLives={isElim ? 0 : member.lives}
                          totalLives={Math.max(activeEntry.totalLives, Number(member.lives || 0))}
                          size="xs"
                        />
                        {isEplWildcardLeague && (
                          <span className="text-[10px] text-sky-300 font-semibold">
                            • {Number(member.draw_shields_remaining ?? 0)} shields
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={adminBusy || Number(member.lives) <= 0}
                        onClick={() =>
                          handleAdminUpdateMember(member, {
                            lives: Math.max(0, Number(member.lives) - 1)
                          })
                        }
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-black text-rose-300 border border-slate-700"
                        title="Deduct 1 life"
                      >
                        -1 Life
                      </button>

                      <button
                        type="button"
                        disabled={adminBusy}
                        onClick={() =>
                          handleAdminUpdateMember(member, {
                            lives: Number(member.lives) + 1,
                            status: 'active'
                          })
                        }
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-xs font-black text-emerald-300 border border-slate-700"
                        title="Add 1 life"
                      >
                        +1 Life
                      </button>

                      {isEplWildcardLeague && (
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() =>
                            handleAdminUpdateMember(member, {
                              draw_shields_remaining: Number(member.draw_shields_remaining ?? 0) + 1
                            })
                          }
                          className="px-2 py-1 rounded-lg bg-sky-950 hover:bg-sky-900 disabled:opacity-35 text-xs font-bold text-sky-300 border border-sky-800/70"
                          title="Grant +1 Draw Shield"
                        >
                          +1 Shield
                        </button>
                      )}

                      {!isCreatorRow && (
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() => handleAdminRemoveMember(member)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 disabled:opacity-35 text-xs font-bold text-rose-200 border border-rose-800/70"
                          title={`Remove ${memberName} from league`}
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800">
              <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-900/60 space-y-2.5">
                <div className="text-xs font-black uppercase tracking-wider text-rose-300">
                  Danger Zone — Close Down Competition
                </div>
                <p className="text-xs text-slate-400">
                  Permanently deletes <strong className="text-slate-200">{activeEntry.compName}</strong>, all member entries, picks, and message board history. This cannot be undone.
                </p>

                {!confirmCloseComp ? (
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() => setConfirmCloseComp(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-950 hover:bg-rose-900 border border-rose-700 text-xs font-bold text-rose-200 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Close Down Comp...</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={adminBusy}
                      onClick={handleAdminCloseDownComp}
                      className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-black text-white transition"
                    >
                      {adminBusy ? 'Closing Comp...' : 'Yes, Permanently Delete Comp'}
                    </button>
                    <button
                      type="button"
                      disabled={adminBusy}
                      onClick={() => setConfirmCloseComp(false)}
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: HOW TO PLAY */}
      {activeModal === 'howto' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[88dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg text-white">
                  How to Play — Last Man Standing
                </h3>
                <p className="text-xs text-slate-400">
                  Survive round by round without repeating a club until only one tipper remains
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-300">
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-amber-400">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>1. Core Game Rules & Lives</span>
                </div>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  <li>
                    <strong className="text-white">One-Click Selection:</strong> Tap a club to lock in your pick immediately—your selected club highlights in <span className="text-amber-300 font-bold">gold</span>.
                  </li>
                  <li>
                    <strong className="text-white">Never Repeat a Team (Until Pool Resets):</strong> Once you use a club, it is burned until you have used every team in the league—unless you have a Wildcard <strong className="text-purple-300">Double Chance</strong>.
                  </li>
                  <li>
                    <strong className="text-white">Lives & Elimination:</strong> Everyone starts with 1, 2, or 3 red hearts. Correct picks turn <span className="text-emerald-300 font-bold">green</span>; losses/unprotected draws turn <span className="text-rose-300 font-bold">red</span> and deduct 1 heart.
                  </li>
                </ul>
              </div>

              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wider text-sky-400">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>2. Wildcard League Features</span>
                </div>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  <li>
                    <strong className="text-white">Double Chance (R1–R20):</strong> Pick one previously used team a second time within the first 20 rounds.
                  </li>
                  <li>
                    <strong className="text-white">Extra Life Rounds:</strong> Winning a pick on a designated Extra Life Round grants <strong className="text-emerald-300">+1 Life</strong> (stacks above starting lives: 3 → 4 → 5).
                  </li>
                  <li>
                    <strong className="text-white">Draw Shields (EPL Only):</strong> Protect your life if your EPL team draws.
                  </li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full mt-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm rounded-xl transition"
            >
              Got It — Back to Comp
            </button>
          </div>
        </div>
      )}

      {/* MODAL: CREATE COMPETITION */}
      {activeModal === 'create' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20 shrink-0">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg text-white">Create Custom League</h3>
                <p className="text-xs text-slate-400">
                  Starts at Round 1 from this upcoming {getActiveSeasonInfo(formSport).label} round
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-3 mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCompetition} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  League Name
                </label>
                <input
                  type="text"
                  placeholder={`e.g. Work Mates LMS ${getActiveSeasonInfo(formSport).label}`}
                  value={formCompName}
                  onChange={(e) => setFormCompName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-base sm:text-sm text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  League Photo / Logo (Optional)
                </label>
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  {formLogoPreview ? (
                    <img
                      src={formLogoPreview}
                      alt="Preview"
                      className="w-11 h-11 rounded-lg object-cover border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer transition">
                      <Upload className="w-3.5 h-3.5 text-blue-400" />
                      <span>{formLogoFile ? 'Change Image' : 'Choose Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFormLogoChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1 truncate">
                      {formLogoFile ? formLogoFile.name : 'PNG, JPG, or WEBP up to 4 MB'}
                    </p>
                  </div>

                  {formLogoFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormLogoFile(null);
                        setFormLogoPreview('');
                      }}
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Remove image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Sport / Competition
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['AFL', 'NRL', 'EPL'].map((sport) => (
                    <button
                      type="button"
                      key={sport}
                      onClick={() => setFormSport(sport)}
                      className={`p-2.5 rounded-xl font-bold text-xs border transition flex items-center justify-center gap-1.5 ${
                        formSport === sport
                          ? 'bg-blue-600 border-blue-500 text-white shadow'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <SportBallIcon sport={sport} className="w-4 h-4 shrink-0" />
                      <span>{sport}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Competition Rules
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormGameMode('standard')}
                    className={`p-2.5 rounded-xl font-bold text-xs border transition text-left ${
                      formGameMode === 'standard'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div>Standard</div>
                    <div className="text-[10px] font-normal opacity-80">Classic survival rules</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormGameMode('wildcard')}
                    className={`p-2.5 rounded-xl font-bold text-xs border transition text-left ${
                      formGameMode === 'wildcard'
                        ? 'bg-sky-600 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Wildcard League</span>
                    </div>
                    <div className="text-[10px] font-normal opacity-80">
                      Double Chance & Bonus Lives
                    </div>
                  </button>
                </div>
              </div>

              {/* Wildcard League Options */}
              {formGameMode === 'wildcard' && (
                <div className="p-3 rounded-xl bg-sky-950/30 border border-sky-800/60 space-y-3.5">
                  {/* Double Chance (R1-R20) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Double Chance (Rounds 1–20)</span>
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Allow players to pick one already-used team twice in the first 20 rounds:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[0, 1].map((dc) => (
                        <button
                          type="button"
                          key={dc}
                          onClick={() => setFormDoubleChances(dc)}
                          className={`p-2 rounded-lg font-bold text-xs border transition ${
                            formDoubleChances === dc
                              ? 'bg-purple-600 border-purple-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {dc === 0 ? 'Off' : '1 Double Chance'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Extra Life Rounds */}
                  <div className="space-y-1.5 pt-2 border-t border-sky-800/40">
                    <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Extra Life Rounds (+1 Life on Win)</span>
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Enter comp round numbers separated by commas (e.g. <strong>5, 12</strong>):
                    </p>
                    <input
                      type="text"
                      placeholder="e.g. 5, 12 (leave blank for none)"
                      value={formExtraLifeRoundsInput}
                      onChange={(e) => setFormExtraLifeRoundsInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* EPL Draw Shields */}
                  {formSport === 'EPL' && (
                    <div className="space-y-1.5 pt-2 border-t border-sky-800/40">
                      <label className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" />
                        <span>EPL Draw Shield Wildcards</span>
                      </label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[0, 1, 2, 3].map((shieldNum) => (
                          <button
                            type="button"
                            key={shieldNum}
                            onClick={() => setFormDrawShields(shieldNum)}
                            className={`p-2 rounded-lg font-bold text-xs border transition ${
                              formDrawShields === shieldNum
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {shieldNum === 0 ? 'Off' : `${shieldNum}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Starting Lives
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setFormLives(num)}
                      className={`p-2.5 rounded-xl font-bold text-xs border transition flex items-center justify-center gap-1.5 ${
                        formLives === num
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>
                        {num} {num === 1 ? 'Life' : 'Lives'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingLeague}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition shadow-lg mt-2"
              >
                {creatingLeague
                  ? 'Creating League...'
                  : `Create & Join ${getActiveSeasonInfo(formSport).label} League`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: JOIN COMPETITION */}
      {activeModal === 'join' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20 shrink-0">
                <LogIn className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg text-white">Join Friend's League</h3>
                <p className="text-xs text-slate-400">
                  Enter the 6-character invite code shared by your league creator
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-3 mb-4 bg-rose-950/50 border border-rose-800 text-rose-300 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleJoinCompetition} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Invite Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. A8F3K2"
                  value={formInviteCode}
                  onChange={(e) => setFormInviteCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-base sm:text-sm font-mono uppercase text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl transition shadow-lg mt-2"
              >
                Join League
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}