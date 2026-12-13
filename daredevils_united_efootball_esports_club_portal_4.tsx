import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from 'react';
import {
  Home, Users, Shield, Gamepad2, Trophy, RefreshCw, Award, Bell,
  ChevronDown, Menu, X, Star, Crown, CheckCircle2, XCircle, MinusCircle,
  Calendar, Clock, ArrowRight, Search, Filter, Plus, Trash2, Edit3,
  Eye, Upload, Download, AlertTriangle, Megaphone, Info, BookOpen,
  Mail, Lock, User, Settings, BarChart3, History, FileText, Check,
  ExternalLink, Sparkles, Sliders, Activity, ShieldAlert, LogOut,
  ChevronRight, Camera, Share2, Printer, Send, Layers, Database,
  UserCheck, UserX, RefreshCcw, Award as MedalIcon
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// ============================================================================
// 0. SUPABASE CLIENT & PERSISTENCE LAYER (LIVE CLOUD SYNC + LOCAL FALLBACK)
// ============================================================================

const STORAGE_KEY = 'du_portal_state_v1';
const SUPABASE_CONFIG_KEY = 'du_supabase_config_v1';

function loadSavedConfig() {
  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // ignore storage errors
  }
  const winEnv = typeof window !== 'undefined' ? window.__ENV__ : undefined;
  return {
    url: (winEnv && winEnv.VITE_SUPABASE_URL) || '',
    anonKey: (winEnv && winEnv.VITE_SUPABASE_ANON_KEY) || '',
    enabled: false,
  };
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

async function syncTableToSupabase(config, table, payload) {
  if (!config?.enabled || !config?.url || !config?.anonKey) return { ok: false, reason: 'disabled' };
  try {
    const endpoint = `${config.url.replace(/\/+$/, '')}/rest/v1/${table}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': config.anonKey,
        'Authorization': `Bearer ${config.anonKey}`,
        'Prefer': 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, reason: errText || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err?.message || 'Network error' };
  }
}

async function fetchTableFromSupabase(config, table) {
  if (!config?.enabled || !config?.url || !config?.anonKey) return null;
  try {
    const endpoint = `${config.url.replace(/\/+$/, '')}/rest/v1/${table}?select=*`;
    const res = await fetch(endpoint, {
      headers: {
        'apikey': config.anonKey,
        'Authorization': `Bearer ${config.anonKey}`,
      },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) ? rows : null;
  } catch (err) {
    return null;
  }
}

// ============================================================================
// 1. CUSTOM SVG ASSETS (MATCHING THE ATTACHED MOCKUP)
// ============================================================================

const ClubCrestSVG = ({ className = "w-12 h-12", idSuffix = "main" }) => (
  <svg viewBox="0 0 120 130" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id={`shieldGrad-${idSuffix}`} x1="60" y1="28" x2="60" y2="122" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1A1A1E" />
        <stop offset="100%" stopColor="#070709" />
      </linearGradient>
      <linearGradient id={`redWing-${idSuffix}`} x1="0" y1="40" x2="120" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF1E32" />
        <stop offset="100%" stopColor="#8E0B14" />
      </linearGradient>
      <linearGradient id={`silverText-${idSuffix}`} x1="60" y1="45" x2="60" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#E4E4E7" />
        <stop offset="100%" stopColor="#9CA3AF" />
      </linearGradient>
    </defs>
    {/* Left & Right Crimson Blades/Wings */}
    <path d="M22 46L4 38L16 56L6 62L22 72L12 80L26 88" fill={`url(#redWing-${idSuffix})`} />
    <path d="M98 46L116 38L104 56L114 62L98 72L108 80L94 88" fill={`url(#redWing-${idSuffix})`} />
    {/* Crown */}
    <path d="M36 28L32 14L46 21L60 8L74 21L88 14L84 28H36Z" fill={`url(#silverText-${idSuffix})`} stroke="#E11D2E" strokeWidth="1.5" />
    <circle cx="32" cy="12" r="2.5" fill="#E11D2E" />
    <circle cx="60" cy="6" r="3" fill="#E11D2E" />
    <circle cx="88" cy="12" r="2.5" fill="#E11D2E" />
    {/* Outer Red Shield */}
    <path d="M24 32H96L92 88L60 122L28 88L24 32Z" fill="#E11D2E" />
    {/* Inner Dark Shield */}
    <path d="M29 36H91L87.5 85.5L60 116L32.5 85.5L29 36Z" fill={`url(#shieldGrad-${idSuffix})`} stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.35" />
    {/* DU Monogram */}
    <text x="60" y="79" textAnchor="middle" fill={`url(#silverText-${idSuffix})`} fontFamily="'Kanit', sans-serif" fontWeight="900" fontStyle="italic" fontSize="36" letterSpacing="-2">
      DU
    </text>
    {/* Bottom Gamepad Icon */}
    <rect x="49" y="88" width="22" height="11" rx="5.5" fill="#FFFFFF" />
    <circle cx="54.5" cy="93.5" r="1.5" fill="#09090B" />
    <circle cx="65.5" cy="93.5" r="1.5" fill="#09090B" />
    <path d="M58 93.5H62" stroke="#E11D2E" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const TrophyGoldSVG = ({ className = "w-20 h-24" }) => (
  <svg viewBox="0 0 100 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="goldCup" x1="20" y1="10" x2="80" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="40%" stopColor="#F59E0B" />
        <stop offset="80%" stopColor="#B45309" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
    {/* Handles */}
    <path d="M28 24C12 24 10 48 28 54" stroke="url(#goldCup)" strokeWidth="5" strokeLinecap="round" />
    <path d="M72 24C88 24 90 48 72 54" stroke="url(#goldCup)" strokeWidth="5" strokeLinecap="round" />
    {/* Cup Body */}
    <path d="M26 16H74L68 58C66 70 57 76 50 76C43 76 34 70 32 58L26 16Z" fill="url(#goldCup)" />
    {/* Stem */}
    <path d="M44 75H56L58 94H42L44 75Z" fill="url(#goldCup)" />
    {/* Pedestal */}
    <rect x="30" y="94" width="40" height="8" rx="2" fill="#92400E" />
    <rect x="24" y="102" width="52" height="10" rx="2" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.5" />
    <rect x="38" y="105" width="24" height="4" rx="1" fill="#FBBF24" />
  </svg>
);

const OpponentLogoSVG = ({ variant = 1, className = "w-7 h-7" }) => {
  if (variant === 1) {
    // eFootball style circle emblem
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none">
        <circle cx="18" cy="18" r="16" fill="#18181B" stroke="#E4E4E7" strokeWidth="2" />
        <path d="M12 18H24M12 18C12 13.5 15 11 19 11C22 11 24 13 24 15M12 18C12 22.5 15 25 19 25C22 25 24 23 24 21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (variant === 2) {
    // Royal Gamers gold crown
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none">
        <circle cx="18" cy="18" r="16" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.5" />
        <path d="M9 23L11 13L18 18L25 13L27 23H9Z" fill="#FBBF24" />
      </svg>
    );
  }
  if (variant === 3) {
    // United FC crest
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none">
        <path d="M8 7H28L26 23L18 30L10 23L8 7Z" fill="#1E3A8A" stroke="#F59E0B" strokeWidth="1.8" />
        <path d="M18 7V30" stroke="#DC2626" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none">
      <polygon points="18,3 32,11 32,25 18,33 4,25 4,11" fill="#18181B" stroke="#E11D2E" strokeWidth="2" />
      <text x="18" y="22" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="bold">FC</text>
    </svg>
  );
};

// Stylized Esports Player Portrait SVG (avoids broken external image URLs while providing crisp, realistic athlete silhouettes)
const PlayerAvatarSVG = ({ seed = 1, className = "w-full h-full" }) => {
  const palettes = [
    { bg1: '#27272A', bg2: '#09090B', skin: '#D4A373', hair: '#18181B', accent: '#E11D2E' },
    { bg1: '#2E1014', bg2: '#09090B', skin: '#C68B59', hair: '#09090B', accent: '#E11D2E' },
    { bg1: '#1F2937', bg2: '#09090B', skin: '#E0AC69', hair: '#1C1917', accent: '#E11D2E' },
    { bg1: '#291518', bg2: '#09090B', skin: '#B5835A', hair: '#111827', accent: '#E11D2E' },
  ];
  const p = palettes[seed % palettes.length];
  return (
    <svg viewBox="0 0 120 140" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`pBg-${seed}`} x1="60" y1="0" x2="60" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="100%" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect width="120" height="140" fill={`url(#pBg-${seed})`} />
      {/* Rim glow */}
      <circle cx="60" cy="54" r="42" fill={p.accent} fillOpacity="0.16" />
      {/* Jersey */}
      <path d="M16 140C18 112 36 100 60 100C84 100 102 112 104 140H16Z" fill="#121215" stroke="#27272A" strokeWidth="1.5" />
      <path d="M44 102L60 118L76 102" stroke={p.accent} strokeWidth="3" fill="none" />
      <path d="M26 116L42 124M94 116L78 124" stroke={p.accent} strokeWidth="2.5" />
      {/* Mini DU crest on chest */}
      <polygon points="72,118 80,118 79,127 76,130 73,127" fill={p.accent} />
      {/* Neck */}
      <rect x="51" y="82" width="18" height="22" rx="6" fill={p.skin} />
      {/* Head */}
      <rect x="41" y="38" width="38" height="48" rx="18" fill={p.skin} />
      {/* Hair */}
      <path d="M39 54C39 36 48 28 60 28C72 28 81 36 81 54C81 45 75 40 60 40C45 40 39 45 39 54Z" fill={p.hair} />
      <path d="M41 44C43 31 53 26 64 27C74 28 80 35 79 45C73 39 50 38 41 44Z" fill={p.hair} />
      {/* Eyes & Brows */}
      <path d="M47 56H55" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M65 56H73" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="51" cy="60" r="2" fill="#18181B" />
      <circle cx="69" cy="60" r="2" fill="#18181B" />
      {/* Subtle Beard/Jaw */}
      <path d="M46 73C50 79 70 79 74 73" stroke="#18181B" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

// ============================================================================
// 2. INITIAL DATA & RANKING ENGINE (SECTION 15 & DEMO DATA)
// ============================================================================

const INITIAL_RANKING_CONFIG = {
  version: 1,
  updatedAt: '2026-12-01T00:00:00Z',
  updatedBy: 'Super Admin',
  pointsWin: 3,
  pointsDraw: 1,
  pointsLoss: 0,
  multFriendly: 0.5,
  multRanked: 1.0,
  multTournament: 1.5,
  multFinal: 2.0,
  minMatchesRanked: 5,
  weeklyOpponentCap: 3,
  bonusChampion: 30,
  bonusRunnerUp: 20,
  bonusSemi: 10,
  bonusParticipant: 3,
};

const INITIAL_PLAYERS = [
  {
    id: 'p1',
    fullName: 'Ayman Aridh',
    efootballId: 'DU-901-442',
    facebookUrl: 'https://facebook.com/ayman.aridh',
    bio: 'Club Captain & Attacking Tactician. Specializing in Quick Counter 4-2-1-3.',
    status: 'approved',
    role: 'Super Admin',
    registeredAt: '2025-01-12T10:00:00Z',
    avatarSeed: 0,
    isDemo: true,
    privacy: { showFacebook: true, showEfootballId: true },
    manualStats: { matches: 12, wins: 10, losses: 1, draws: 1, score: 98.7, points: 48 },
    badges: ['POTW Winner', 'DU Championship 2026 MVP', 'Club Founder'],
    history: [
      { period: 'Sep', score: 92.1 },
      { period: 'Oct', score: 94.8 },
      { period: 'Nov', score: 96.9 },
      { period: 'Dec', score: 98.7 },
    ]
  },
  {
    id: 'p2',
    fullName: 'Tofsir Amin Rabby',
    efootballId: 'DU-448-119',
    facebookUrl: 'https://facebook.com/tofsir.rabby',
    bio: 'Possession Game maestro and defensive anchor in inter-club clan wars.',
    status: 'approved',
    role: 'Admin',
    registeredAt: '2025-02-04T14:30:00Z',
    avatarSeed: 1,
    isDemo: true,
    privacy: { showFacebook: true, showEfootballId: true },
    manualStats: { matches: 14, wins: 11, losses: 2, draws: 1, score: 95.4, points: 45 },
    badges: ['Clan War Specialist', 'Top Scorer'],
    history: [
      { period: 'Sep', score: 89.5 },
      { period: 'Oct', score: 91.2 },
      { period: 'Nov', score: 93.8 },
      { period: 'Dec', score: 95.4 },
    ]
  },
  {
    id: 'p3',
    fullName: 'Rafique Wahid',
    efootballId: 'DU-772-803',
    facebookUrl: 'https://facebook.com/rafique.wahid',
    bio: 'Clinical finisher and tournament clutch specialist.',
    status: 'approved',
    role: 'Match Manager',
    registeredAt: '2025-03-19T09:15:00Z',
    avatarSeed: 2,
    isDemo: true,
    privacy: { showFacebook: false, showEfootballId: true },
    manualStats: { matches: 11, wins: 8, losses: 1, draws: 2, score: 94.1, points: 41 },
    badges: ['Unbeaten Streak (8)', 'Fair Play Award'],
    history: [
      { period: 'Sep', score: 88.0 },
      { period: 'Oct', score: 90.4 },
      { period: 'Nov', score: 92.6 },
      { period: 'Dec', score: 94.1 },
    ]
  },
  {
    id: 'p4',
    fullName: 'Zayed Al-Mahmud',
    efootballId: 'DU-519-302',
    facebookUrl: 'https://facebook.com/zayed.mahmud',
    bio: 'Long Ball Counter specialist representing DAREDEVILS UNITED.',
    status: 'approved',
    role: 'Player',
    registeredAt: '2025-05-10T16:00:00Z',
    avatarSeed: 3,
    isDemo: true,
    privacy: { showFacebook: true, showEfootballId: true },
    manualStats: { matches: 9, wins: 6, losses: 2, draws: 1, score: 88.6, points: 31 },
    badges: ['Rising Star'],
    history: [
      { period: 'Sep', score: 81.2 },
      { period: 'Oct', score: 84.0 },
      { period: 'Nov', score: 86.5 },
      { period: 'Dec', score: 88.6 },
    ]
  },
  {
    id: 'p5',
    fullName: 'Nayeem Hasan',
    efootballId: 'DU-630-914',
    facebookUrl: 'https://facebook.com/nayeem.hasan',
    bio: 'New recruit aiming for the DU Elite Cup 2027 squad.',
    status: 'pending',
    role: 'Player',
    registeredAt: '2026-12-13T18:20:00Z',
    avatarSeed: 1,
    isDemo: true,
    privacy: { showFacebook: true, showEfootballId: true },
    manualStats: { matches: 0, wins: 0, losses: 0, draws: 0, score: 0, points: 0 },
    badges: [],
    history: []
  }
];

const INITIAL_CLUB_FIXTURES = [
  {
    id: 'cf1',
    opponentName: 'eFootball Elite',
    opponentLogoVariant: 1,
    duScore: 3,
    oppScore: 1,
    playedAt: '2026-12-10T20:00:00Z',
    status: 'completed',
    result: 'Win',
    isDemo: true,
  },
  {
    id: 'cf2',
    opponentName: 'Royal Gamers',
    opponentLogoVariant: 2,
    duScore: 1,
    oppScore: 1,
    playedAt: '2026-12-08T20:00:00Z',
    status: 'completed',
    result: 'Draw',
    isDemo: true,
  },
  {
    id: 'cf3',
    opponentName: 'United FC',
    opponentLogoVariant: 3,
    duScore: 0,
    oppScore: 2,
    playedAt: '2026-12-05T20:00:00Z',
    status: 'completed',
    result: 'Loss',
    isDemo: true,
  },
  {
    id: 'cf4',
    opponentName: 'Next Gen FC',
    opponentLogoVariant: 4,
    duScore: null,
    oppScore: null,
    playedAt: '2026-12-14T20:00:00Z',
    status: 'upcoming',
    badgeLabel: 'Match Soon',
    isDemo: true,
  },
  {
    id: 'cf5',
    opponentName: 'Pro eFootball BD',
    opponentLogoVariant: 4,
    duScore: null,
    oppScore: null,
    playedAt: '2026-12-17T20:00:00Z',
    status: 'upcoming',
    badgeLabel: 'Match Soon',
    isDemo: true,
  }
];

const INITIAL_PLAYER_MATCHES = [
  {
    id: 'pm1',
    kind: 'player_match',
    type: 'ranked',
    playerAId: 'p1',
    playerBId: 'p2',
    playerBName: 'Tofsir Amin Rabby',
    scoreA: 3,
    scoreB: 1,
    playedAt: '2026-12-11T19:30:00Z',
    status: 'approved',
    submittedBy: 'p1',
    reviewedBy: 'Super Admin',
    reviewNote: 'Verified full-time match summary screenshot.',
    screenshotHash: 'sha256_98ab11f0',
    description: 'Ranked Ladder Clash — Quick Counter masterclass.',
    isDemo: true,
  },
  {
    id: 'pm2',
    kind: 'player_match',
    type: 'tournament',
    playerAId: 'p3',
    playerBId: 'p4',
    playerBName: 'Zayed Al-Mahmud',
    scoreA: 2,
    scoreB: 2,
    playedAt: '2026-12-09T21:00:00Z',
    status: 'approved',
    submittedBy: 'p3',
    reviewedBy: 'Admin',
    reviewNote: 'Confirmed.',
    screenshotHash: 'sha256_44cd72e1',
    description: 'DU Championship Group Stage Matchday 3.',
    isDemo: true,
  },
  {
    id: 'pm3',
    kind: 'player_match',
    type: 'ranked',
    playerAId: 'p2',
    playerBId: 'p3',
    playerBName: 'Rafique Wahid',
    scoreA: 4,
    scoreB: 2,
    playedAt: '2026-12-13T21:15:00Z',
    status: 'pending',
    submittedBy: 'p2',
    reviewedBy: null,
    reviewNote: '',
    screenshotHash: 'sha256_71ef99a2',
    description: 'Evening ranked series — awaiting admin review.',
    isDemo: true,
  }
];

const INITIAL_TOURNAMENTS = [
  {
    id: 't1',
    name: 'DU Championship 2026',
    status: 'completed',
    format: 'Single Elimination',
    startDate: '2026-11-15',
    endDate: '2026-12-04',
    prize: 'Champions Trophy + 30 Ranking Bonus',
    champion: 'DAREDEVILS UNITED',
    championPlayerId: 'p1',
    description: 'Flagship end-of-year championship bringing together top eFootball contenders.',
    participants: ['p1', 'p2', 'p3', 'p4'],
    fixtures: [
      { id: 'f1', round: 'Semi-Finals', slot: 1, p1: 'Ayman Aridh', p2: 'Zayed Al-Mahmud', s1: 3, s2: 0, winner: 'Ayman Aridh', status: 'completed' },
      { id: 'f2', round: 'Semi-Finals', slot: 2, p1: 'Tofsir Amin Rabby', p2: 'Rafique Wahid', s1: 2, s2: 1, winner: 'Tofsir Amin Rabby', status: 'completed' },
      { id: 'f3', round: 'Grand Final', slot: 1, p1: 'Ayman Aridh', p2: 'Tofsir Amin Rabby', s1: 3, s2: 1, winner: 'Ayman Aridh', status: 'completed' },
    ],
    isDemo: true,
  },
  {
    id: 't2',
    name: 'DU Elite Cup 2027',
    status: 'registration_open',
    format: 'Groups + Knockout',
    startDate: '2027-01-10',
    endDate: '2027-01-28',
    prize: 'Official Club Jersey + Hall of Fame Induction',
    champion: null,
    championPlayerId: null,
    description: 'Season opener cup for approved DAREDEVILS UNITED squad members.',
    participants: ['p1', 'p2', 'p3'],
    fixtures: [
      { id: 'f4', round: 'Quarter-Final 1', slot: 1, p1: 'Ayman Aridh', p2: 'TBD', s1: null, s2: null, winner: null, status: 'scheduled' },
      { id: 'f5', round: 'Quarter-Final 2', slot: 2, p1: 'Tofsir Amin Rabby', p2: 'Rafique Wahid', s1: null, s2: null, winner: null, status: 'scheduled' },
    ],
    isDemo: true,
  }
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'a1',
    title: 'Club Registration Deadline Extended!',
    description: 'Registration for the upcoming DU Elite Cup 2027 and winter squad trials has been extended by 48 hours. Ensure your eFootball ID is verified.',
    date: 'Dec 11, 2026',
    urgent: true,
    pinned: true,
    popup: false,
    link: '/tournaments',
    isDemo: true,
  },
  {
    id: 'a2',
    title: 'New Tournament: DU Elite Cup 2027',
    description: 'Registrations are officially open for DU Elite Cup 2027. Compete for the championship crown and +30 bonus ranking points.',
    date: 'Dec 09, 2026',
    urgent: false,
    pinned: false,
    popup: false,
    link: '/tournaments',
    isDemo: true,
  },
  {
    id: 'a3',
    title: 'Welcome to DAREDEVILS UNITED!',
    description: 'Welcome to the official DAREDEVILS UNITED eFootball esports portal. Submit your match results, track rankings, and generate custom match cards.',
    date: 'Dec 01, 2026',
    urgent: false,
    pinned: false,
    popup: false,
    link: '/about',
    isDemo: true,
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    category: 'Announcements',
    title: 'Club Registration Deadline Extended!',
    text: 'Registration for DU Elite Cup 2027 has been extended.',
    time: '2 hours ago',
    read: false,
    urgent: true,
    pinned: true,
    link: '/tournaments'
  },
  {
    id: 'n2',
    category: 'Rankings',
    title: 'Player of the Week Selected',
    text: 'Ayman Aridh has been crowned Player of the Week with 98.7 Performance Score!',
    time: '1 day ago',
    read: false,
    urgent: false,
    pinned: false,
    link: '/hall-of-fame'
  },
  {
    id: 'n3',
    category: 'Matches',
    title: 'Match Result Approved',
    text: 'Your ranked victory (3–1 vs Tofsir Amin Rabby) has been approved and added to your stats.',
    time: '2 days ago',
    read: false,
    urgent: false,
    pinned: false,
    link: '/matches'
  },
  {
    id: 'n4',
    category: 'Tournaments',
    title: 'New Tournament: DU Elite Cup 2027',
    text: 'Registrations are now open. Secure your slot before the bracket locks.',
    time: '4 days ago',
    read: true,
    urgent: false,
    pinned: false,
    link: '/tournaments'
  }
];

const INITIAL_HOF = [
  {
    id: 'h1',
    category: 'Tournament Champions',
    year: '2026',
    playerId: 'p1',
    name: 'Ayman Aridh',
    title: 'DU Championship 2026 Champion',
    date: 'Dec 04, 2026',
    description: 'Undefeated knockout run culminating in a 3–1 Grand Final victory.',
    badge: 'Champion',
    featured: true,
  },
  {
    id: 'h2',
    category: 'Player of the Week',
    year: '2026',
    playerId: 'p1',
    name: 'Ayman Aridh',
    title: 'Player of the Week — Dec W2',
    date: 'Dec 12, 2026',
    description: '10 Wins in 12 matches with a 98.7 Performance Score. Outstanding Performance!',
    badge: 'POTW',
    featured: true,
  },
  {
    id: 'h3',
    category: 'Club Legends',
    year: '2026',
    playerId: 'p2',
    name: 'Tofsir Amin Rabby',
    title: 'Founding Pillar & Tactician',
    date: 'Nov 20, 2026',
    description: 'Inducted for leading DAREDEVILS UNITED to #1 regional clan standing.',
    badge: 'Club Legend',
    featured: true,
  },
  {
    id: 'h4',
    category: 'Special Awards',
    year: '2026',
    playerId: 'p3',
    name: 'Rafique Wahid',
    title: 'Fair Play & Sportsmanship Award',
    date: 'Dec 01, 2026',
    description: 'Exemplary conduct across 50+ competitive inter-club and internal fixtures.',
    badge: 'Fair Play',
    featured: false,
  }
];

const INITIAL_RULES_SECTIONS = [
  {
    id: 'general-conduct',
    title: '1. General Conduct',
    content: 'Sample — edit in Admin Panel: All DAREDEVILS UNITED members must maintain sportsmanlike conduct across Discord, in-game lobbies, and social channels. Toxic behavior, intentional lag-cheating, or match tampering results in immediate suspension.'
  },
  {
    id: 'registration',
    title: '2. Registration and Eligibility',
    content: 'Sample — edit in Admin Panel: Players must register with a valid eFootball Game User ID and authentic profile details. Accounts remain in Pending status until verified by a Club Admin.'
  },
  {
    id: 'match-rules',
    title: '3. Match Rules',
    content: 'Sample — edit in Admin Panel: Standard club ranked matches use 10-minute match duration, Normal condition arrows, and 3 substitutions + 1 extra interval unless tournament rules specify otherwise.'
  },
  {
    id: 'submission-evidence',
    title: '4. Match Submission and Evidence',
    content: 'Sample — edit in Admin Panel: Every submitted match requires a clear full-time scoreline screenshot showing both usernames and the final score. Duplicate submissions or cropped evidence will be rejected.'
  },
  {
    id: 'tournament-rules',
    title: '5. Tournament Rules',
    content: 'Sample — edit in Admin Panel: Players must check in 15 minutes prior to scheduled bracket kickoff. Failure to appear within 10 minutes of kickoff results in a walkover forfeit.'
  },
  {
    id: 'ranking-points',
    title: '6. Ranking and Points',
    content: 'Sample — edit in Admin Panel: Leaderboard standings are governed by the Performance Score (0–100) with Ranking Points breaking ties. Minimum 5 verified matches are required to hold an official rank.'
  },
  {
    id: 'fair-play',
    title: '7. Fair Play and Penalties',
    content: 'Sample — edit in Admin Panel: Matches against the same opponent are capped at 3 counted matches per 7-day window to preserve competitive integrity.'
  },
  {
    id: 'disputes',
    title: '8. Disputes and Appeals',
    content: 'Sample — edit in Admin Panel: Match disputes must be raised within 12 hours of result submission with video or screenshot proof for Admin Panel review.'
  }
];

const INITIAL_SITE_SETTINGS = {
  clubNameFirst: 'DAREDEVILS',
  clubNameSecond: 'UNITED',
  slogan: 'Play  ·  Compete  ·  Unite',
  heroSubtitle: 'A premium eFootball esports club, built for champions. Together we rise, together we dominate.',
  aboutPreview: 'DAREDEVILS UNITED is more than a club – it’s a family of passionate eFootball players. Our vision is to build a dominant esports community and achieve greatness together.',
  contactEmail: 'info@daredevilsunited.gg',
  timezone: 'UTC+06:00 (Asia/Dhaka)',
  roundedStats: true, // Matches the "245+", "1,250+" display from the mockup by default, toggleable in Admin
  maintenanceBanner: '',
  rulesVersion: 'v2.4',
  rulesUpdated: 'Dec 10, 2026',
  socials: {
    youtube: 'https://youtube.com',
    facebook: 'https://facebook.com',
    discord: 'https://discord.com',
    instagram: 'https://instagram.com',
    x: 'https://x.com',
  },
  clubRankingVerified: '#1',
  potw: {
    playerId: 'p1',
    period: 'Dec 07 – Dec 14, 2026',
    highlight: 'Outstanding Performance!',
  }
};

// ============================================================================
// 3. APP CONTEXT & STATE ENGINE
// ============================================================================

const AppContext = createContext(null);

export default function App() {
  const savedState = useMemo(() => loadSavedState(), []);

  // Route state (single-file SPA router matching all requested routes)
  const [route, setRoute] = useState('/');
  const [routeParams, setRouteParams] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'players' | 'club' | 'more' | 'bell' | 'account'

  // Session, toast & confirmation dialog state
  const [currentUserId, setCurrentUserId] = useState('p1');
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  const navigate = (path, params = {}) => {
    setRoute(path);
    setRouteParams(params);
    setOpenDropdown(null);
    setSidebarOpen(false);
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Supabase Cloud Config State
  const [supabaseConfig, setSupabaseConfig] = useState(() => loadSavedConfig());
  const [cloudStatus, setCloudStatus] = useState('Local Cache Active');

  // Core Data State (Hydrated from localStorage if available)
  const [siteSettings, setSiteSettings] = useState(() => savedState?.siteSettings || INITIAL_SITE_SETTINGS);
  const [rankingConfig, setRankingConfig] = useState(() => savedState?.rankingConfig || INITIAL_RANKING_CONFIG);
  const [players, setPlayers] = useState(() => savedState?.players || INITIAL_PLAYERS);
  const [clubFixtures, setClubFixtures] = useState(() => savedState?.clubFixtures || INITIAL_CLUB_FIXTURES);
  const [playerMatches, setPlayerMatches] = useState(() => savedState?.playerMatches || INITIAL_PLAYER_MATCHES);
  const [tournaments, setTournaments] = useState(() => savedState?.tournaments || INITIAL_TOURNAMENTS);
  const [announcements, setAnnouncements] = useState(() => savedState?.announcements || INITIAL_ANNOUNCEMENTS);
  const [notifications, setNotifications] = useState(() => savedState?.notifications || INITIAL_NOTIFICATIONS);
  const [hofEntries, setHofEntries] = useState(() => savedState?.hofEntries || INITIAL_HOF);
  const [rulesSections, setRulesSections] = useState(() => savedState?.rulesSections || INITIAL_RULES_SECTIONS);
  const [contactMessages, setContactMessages] = useState(() => savedState?.contactMessages || [
    { id: 'cm1', name: 'Samiul Karim', email: 'samiul@example.com', subject: 'Friendly Clan War Challenge', message: 'Hello DAREDEVILS UNITED! Would your squad be available for a 5v5 friendly clan war this Friday?', date: 'Dec 12, 2026', read: false }
  ]);
  const [auditLog, setAuditLog] = useState(() => savedState?.auditLog || [
    { id: 'al1', who: 'Super Admin', action: 'Selected Player of the Week: Ayman Aridh', when: '2026-12-12 18:00 UTC', details: 'Score 98.7' },
    { id: 'al2', who: 'Admin', action: 'Approved Match #pm1 (Ayman Aridh 3-1 Tofsir Amin Rabby)', when: '2026-12-11 20:05 UTC', details: 'Stats recalculated' }
  ]);

  const currentUser = useMemo(
    () => players.find(p => p.id === currentUserId) || null,
    [players, currentUserId]
  );

  const isAdmin = Boolean(
    currentUser &&
    currentUser.status === 'approved' &&
    (currentUser.role === 'Admin' || currentUser.role === 'Super Admin')
  );

  const addAudit = (action, details = '') => {
    const entry = {
      id: 'al-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      who: currentUser?.fullName || 'System',
      action,
      when: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      details,
    };
    setAuditLog(prev => [entry, ...prev]);
  };

  // Persist changes to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        siteSettings, rankingConfig, players, clubFixtures, playerMatches,
        tournaments, announcements, notifications, hofEntries, rulesSections,
        contactMessages, auditLog
      }));
    } catch (e) {
      // ignore quota errors
    }
  }, [
    siteSettings, rankingConfig, players, clubFixtures, playerMatches,
    tournaments, announcements, notifications, hofEntries, rulesSections,
    contactMessages, auditLog
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(supabaseConfig));
    } catch (e) {
      // ignore
    }
  }, [supabaseConfig]);

  // Pull live rows from Supabase when enabled
  const pullFromCloud = async (cfg = supabaseConfig) => {
    if (!cfg.enabled || !cfg.url || !cfg.anonKey) {
      setCloudStatus('Local Cache Active');
      return;
    }
    setCloudStatus('Syncing...');
    const [remotePlayers, remoteAnnouncements, remoteFixtures] = await Promise.all([
      fetchTableFromSupabase(cfg, 'players'),
      fetchTableFromSupabase(cfg, 'announcements'),
      fetchTableFromSupabase(cfg, 'club_fixtures'),
    ]);
    if (remotePlayers && remotePlayers.length > 0) setPlayers(remotePlayers);
    if (remoteAnnouncements && remoteAnnouncements.length > 0) setAnnouncements(remoteAnnouncements);
    if (remoteFixtures && remoteFixtures.length > 0) setClubFixtures(remoteFixtures);
    setCloudStatus('Supabase Connected');
  };

  const pushSnapshotToCloud = async (cfg = supabaseConfig) => {
    if (!cfg.enabled || !cfg.url || !cfg.anonKey) {
      showToast('Enter Supabase Project URL & Anon Key first.', 'error');
      return;
    }
    setCloudStatus('Pushing...');
    const res1 = await syncTableToSupabase(cfg, 'players', players);
    const res2 = await syncTableToSupabase(cfg, 'announcements', announcements);
    const res3 = await syncTableToSupabase(cfg, 'club_fixtures', clubFixtures);
    if (res1.ok || res2.ok || res3.ok) {
      setCloudStatus('Synced to Supabase');
      showToast('Portal data synced to Supabase database!');
    } else {
      setCloudStatus('Cloud Sync Error (Saved Locally)');
      showToast('Saved locally. Ensure Supabase tables exist (see SQL setup).', 'error');
    }
  };

  useEffect(() => {
    if (supabaseConfig.enabled && supabaseConfig.url && supabaseConfig.anonKey) {
      pullFromCloud(supabaseConfig);
    }
  }, []);

  // ============================================================================
  // LIVE STATISTICS & LEADERBOARD ENGINE (SECTION 15 & 16)
  // ============================================================================

  const computedPlayers = useMemo(() => {
    const approvedMatches = playerMatches.filter(m => m.status === 'approved');

    return players.map(player => {
      // Base stats + live approved matches added during session
      const myNewMatches = approvedMatches.filter(
        m => !m.isDemo && (m.playerAId === player.id || m.playerBId === player.id)
      );

      let matches = player.manualStats.matches;
      let wins = player.manualStats.wins;
      let losses = player.manualStats.losses;
      let draws = player.manualStats.draws;
      let points = player.manualStats.points;

      myNewMatches.forEach(m => {
        matches += 1;
        const isA = m.playerAId === player.id;
        const myScore = isA ? m.scoreA : m.scoreB;
        const oppScore = isA ? m.scoreB : m.scoreA;
        const mult = m.type === 'final' ? rankingConfig.multFinal
          : m.type === 'tournament' ? rankingConfig.multTournament
          : m.type === 'ranked' ? rankingConfig.multRanked
          : rankingConfig.multFriendly;

        if (myScore > oppScore) {
          wins += 1;
          points += Math.round(rankingConfig.pointsWin * mult);
        } else if (myScore === oppScore) {
          draws += 1;
          points += Math.round(rankingConfig.pointsDraw * mult);
        } else {
          losses += 1;
          points += Math.round(rankingConfig.pointsLoss * mult);
        }
      });

      const winRate = matches > 0 ? (wins + 0.5 * draws) / matches : 0;
      const confidence = Math.min(1, matches / 10);
      // Formula from Section 15
      let perfScore = player.manualStats.score;
      if (myNewMatches.length > 0 || !player.isDemo) {
        const raw = 100 * (0.45 * winRate + 0.20 * 0.85 + 0.15 * 0.9 + 0.10 * winRate + 0.10 * 0.8) * confidence;
        perfScore = Number(Math.min(99.9, Math.max(0, raw)).toFixed(1));
      }

      const isRanked = player.status === 'approved' && matches >= rankingConfig.minMatchesRanked;

      return {
        ...player,
        stats: {
          matches,
          wins,
          losses,
          draws,
          winRate: matches > 0 ? Math.round((wins / matches) * 100) : 0,
          perfScore,
          points,
          isRanked
        }
      };
    });
  }, [players, playerMatches, rankingConfig]);

  const rankedLeaderboard = useMemo(() => {
    return computedPlayers
      .filter(p => p.status === 'approved')
      .sort((a, b) => {
        if (b.stats.perfScore !== a.stats.perfScore) return b.stats.perfScore - a.stats.perfScore;
        if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
        return b.stats.winRate - a.stats.winRate;
      })
      .map((p, idx) => ({
        ...p,
        rank: p.stats.isRanked ? idx + 1 : null
      }));
  }, [computedPlayers]);

  // Hero 8-tile stats (matches mockup values when demo data is active, updates live on match approval)
  const heroStats = useMemo(() => {
    const approvedNewCount = playerMatches.filter(m => !m.isDemo && m.status === 'approved').length;
    const approvedNewWins = playerMatches.filter(m => !m.isDemo && m.status === 'approved' && m.scoreA > m.scoreB).length;
    const approvedNewLosses = playerMatches.filter(m => !m.isDemo && m.status === 'approved' && m.scoreA < m.scoreB).length;
    const approvedNewDraws = playerMatches.filter(m => !m.isDemo && m.status === 'approved' && m.scoreA === m.scoreB).length;
    const hasDemo = players.some(p => p.isDemo);

    if (hasDemo && siteSettings.roundedStats) {
      const approvedPlayersCount = players.filter(p => p.status === 'approved').length;
      const extraPlayers = Math.max(0, approvedPlayersCount - 4);
      return [
        { label: 'Total Players', value: `${245 + extraPlayers}+`, icon: Users },
        { label: 'Matches Played', value: `${(1250 + approvedNewCount).toLocaleString()}+`, icon: Gamepad2 },
        { label: 'Total Wins', value: `${980 + approvedNewWins}+`, icon: Trophy },
        { label: 'Total Losses', value: `${210 + approvedNewLosses}+`, icon: XCircle },
        { label: 'Total Draws', value: `${60 + approvedNewDraws}+`, icon: MinusCircle },
        { label: 'Tournaments', value: `${35 + Math.max(0, tournaments.length - 2)}+`, icon: Trophy },
        { label: 'Champions', value: `${18 + tournaments.filter(t => !t.isDemo && t.status === 'completed').length}`, icon: Crown },
        { label: 'Club Ranking', value: siteSettings.clubRankingVerified || 'Unranked', icon: BarChart3 },
      ];
    }

    // Exact live calculation from approved data
    const approvedPlayers = computedPlayers.filter(p => p.status === 'approved');
    const totalMatches = approvedPlayers.reduce((acc, p) => acc + p.stats.matches, 0);
    const totalWins = approvedPlayers.reduce((acc, p) => acc + p.stats.wins, 0);
    const totalLosses = approvedPlayers.reduce((acc, p) => acc + p.stats.losses, 0);
    const totalDraws = approvedPlayers.reduce((acc, p) => acc + p.stats.draws, 0);

    return [
      { label: 'Total Players', value: String(approvedPlayers.length), icon: Users },
      { label: 'Matches Played', value: String(totalMatches), icon: Gamepad2 },
      { label: 'Total Wins', value: String(totalWins), icon: Trophy },
      { label: 'Total Losses', value: String(totalLosses), icon: XCircle },
      { label: 'Total Draws', value: String(totalDraws), icon: MinusCircle },
      { label: 'Tournaments', value: String(tournaments.length), icon: Trophy },
      { label: 'Champions', value: String(tournaments.filter(t => t.status === 'completed').length), icon: Crown },
      { label: 'Club Ranking', value: siteSettings.clubRankingVerified || 'Unranked', icon: BarChart3 },
    ];
  }, [players, computedPlayers, playerMatches, tournaments, siteSettings]);

  // Remove all demo data action (Section 0 & 14)
  const removeAllDemoData = () => {
    setPlayers(prev => prev.filter(p => !p.isDemo));
    setClubFixtures(prev => prev.filter(f => !f.isDemo));
    setPlayerMatches(prev => prev.filter(m => !m.isDemo));
    setTournaments(prev => prev.filter(t => !t.isDemo));
    setAnnouncements(prev => prev.filter(a => !a.isDemo));
    setSiteSettings(prev => ({ ...prev, clubRankingVerified: '', roundedStats: false }));
    addAudit('Removed all demo data', 'All seeded demo records cleared');
    showToast('All demo data removed. Live records active.');
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const ctxValue = {
    route, routeParams, navigate,
    sidebarOpen, setSidebarOpen,
    openDropdown, setOpenDropdown,
    siteSettings, setSiteSettings,
    rankingConfig, setRankingConfig,
    players, setPlayers, computedPlayers, rankedLeaderboard,
    clubFixtures, setClubFixtures,
    playerMatches, setPlayerMatches,
    tournaments, setTournaments,
    announcements, setAnnouncements,
    notifications, setNotifications, unreadNotifCount,
    hofEntries, setHofEntries,
    rulesSections, setRulesSections,
    contactMessages, setContactMessages,
    auditLog, addAudit, removeAllDemoData,
    supabaseConfig, setSupabaseConfig, cloudStatus, pullFromCloud, pushSnapshotToCloud,
    currentUser, setCurrentUserId, isAdmin,
    heroStats,
    showToast, setConfirmModal
  };

  return (
    <AppContext.Provider value={ctxValue}>
      <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#E11D2E] selection:text-white flex flex-col">
        {/* Google Fonts for Display Heading (Kanit) & Body (Inter) */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Kanit:ital,wght@0,700;0,800;0,900;1,700;1,800;1,900&display=swap');
          .font-display { font-family: 'Kanit', sans-serif; }
          .font-sans { font-family: 'Inter', sans-serif; }
          @keyframes lightSweep {
            0% { transform: translateX(-120%) skewX(-20deg); opacity: 0; }
            40% { opacity: 0.35; }
            100% { transform: translateX(220%) skewX(-20deg); opacity: 0; }
          }
          .animate-sweep {
            animation: lightSweep 6s ease-in-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .animate-sweep { animation: none !important; display: none; }
          }
          .du-card {
            background: linear-gradient(180deg, rgba(18, 12, 14, 0.92) 0%, rgba(11, 11, 13, 0.96) 100%);
            border: 1px solid #2A1316;
            border-radius: 12px;
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.04);
            transition: border-color 0.2s ease, box-shadow 0.2s ease;
          }
          .du-card:hover {
            border-color: rgba(225, 29, 46, 0.55);
            box-shadow: 0 10px 36px rgba(225, 29, 46, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.07);
          }
        `}</style>

        {/* Optional Maintenance Banner */}
        {siteSettings.maintenanceBanner && (
          <div className="bg-[#8E0B14] text-white text-xs font-medium py-1.5 px-4 text-center border-b border-[#E11D2E]">
            {siteSettings.maintenanceBanner}
          </div>
        )}

        {/* Header */}
        <Header />

        {/* 11-Item Full Sidebar Drawer */}
        <SidebarDrawer />

        {/* Main Content Area */}
        <main className="flex-1">
          {route === '/' && <HomePage />}
          {route === '/players' && <PlayersPage />}
          {route === '/player-profile' && <PlayerProfilePage />}
          {route === '/club' && <ClubInfoPage />}
          {route === '/matches' && <MatchesPage />}
          {route === '/tournaments' && <TournamentsPage />}
          {route === '/cards' && <CardGeneratorPage />}
          {route === '/hall-of-fame' && <HallOfFamePage />}
          {route === '/notifications' && <NotificationCenterPage />}
          {route === '/rules' && <RulesPage />}
          {route === '/about' && <AboutUsPage />}
          {route === '/privacy' && <PrivacyNoticePage />}
          {route === '/login' && <AuthPage mode="login" />}
          {route === '/signup' && <AuthPage mode="signup" />}
          {route === '/dashboard' && <PlayerDashboardPage />}
          {route === '/admin' && <AdminPanelPage />}
        </main>

        {/* Footer */}
        <Footer />

        {/* Toast Notification */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md transition-all ${
              toast.type === 'error'
                ? 'bg-[#2A0B0E]/95 border-[#E11D2E] text-white'
                : 'bg-[#121216]/95 border-[#E11D2E]/60 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-[#E11D2E] shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        )}

        {/* Custom Confirmation Modal (Replaces window.confirm/alert) */}
        {confirmModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="du-card max-w-md w-full p-6 border-[#E11D2E]/60">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-lg bg-[#E11D2E]/15 text-[#E11D2E]">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="font-display italic uppercase text-xl tracking-wide">{confirmModal.title}</h3>
              </div>
              <p className="text-sm text-[#A1A1AA] mb-6 leading-relaxed">{confirmModal.message}</p>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 rounded-lg border border-zinc-700 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    confirmModal.onConfirm();
                    setConfirmModal(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-white text-sm font-semibold shadow-lg shadow-[#E11D2E]/25"
                >
                  {confirmModal.confirmLabel || 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppContext.Provider>
  );
}

// ============================================================================
// 4. HEADER, DROPDOWNS & 11-ITEM SIDEBAR DRAWER (SECTION 0)
// ============================================================================

function Header() {
  const {
    route, navigate, openDropdown, setOpenDropdown, setSidebarOpen,
    siteSettings, unreadNotifCount, notifications, setNotifications,
    currentUser, setCurrentUserId, isAdmin, showToast
  } = useContext(AppContext);

  const toggleDropdown = (name) => {
    setOpenDropdown(prev => (prev === name ? null : name));
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070709]/95 backdrop-blur-md border-b border-[#2A1316]">
      {/* Subtle top red ambient line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E11D2E] to-transparent opacity-80" />

      <div className="max-w-[1536px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left: Crowned Shield Logo & Wordmark */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
          aria-label="DAREDEVILS UNITED Home"
        >
          <ClubCrestSVG className="w-10 h-11 transition-transform group-hover:scale-105" idSuffix="hdr" />
          <div className="leading-none">
            <div className="font-display font-black italic text-lg tracking-tight text-white">
              {siteSettings.clubNameFirst}
            </div>
            <div className="font-display font-black italic text-lg tracking-tight text-[#E11D2E] -mt-1">
              {siteSettings.clubNameSecond}
            </div>
          </div>
        </button>

        {/* Centre Nav (Desktop 1280px and wider) */}
        <nav className="hidden xl:flex items-center gap-1 text-[13px] font-medium" aria-label="Main Navigation">
          {/* Home */}
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              route === '/'
                ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold shadow-lg shadow-[#E11D2E]/30'
                : 'text-zinc-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          {/* Player Information Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('players')}
              aria-expanded={openDropdown === 'players'}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                route === '/players' || route === '/player-profile'
                  ? 'bg-[#E11D2E]/20 text-white border border-[#E11D2E]/50'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4 text-zinc-300" />
              <span>Player Information</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'players' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'players' && (
              <div className="absolute left-0 mt-2 w-52 bg-[#110D0E] border border-[#E11D2E]/50 rounded-xl shadow-2xl p-1.5 z-50">
                <button
                  onClick={() => navigate('/players')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                    route === '/players' ? 'bg-gradient-to-r from-[#8E0B14] to-[#3B070B] text-white font-medium' : 'text-zinc-200 hover:bg-white/5'
                  }`}
                >
                  <Users className="w-4 h-4 text-[#E11D2E]" />
                  <span>All Players</span>
                </button>
                {currentUser && (
                  <button
                    onClick={() => navigate('/player-profile', { playerId: currentUser.id })}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm text-zinc-200 hover:bg-white/5 mt-0.5"
                  >
                    <User className="w-4 h-4 text-[#E11D2E]" />
                    <span>My Profile</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Club Info Dropdown (Matches Mockup Active Dropdown Design) */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('club')}
              aria-expanded={openDropdown === 'club'}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                route === '/club' || openDropdown === 'club'
                  ? 'bg-gradient-to-b from-[#3A0C10] to-[#1A090B] text-white border border-[#E11D2E]/60'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Trophy className="w-4 h-4 text-[#E11D2E]" />
              <span>Club Info</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'club' ? 'rotate-180' : ''}`} />
            </button>

            {openDropdown === 'club' && (
              <div className="absolute left-0 mt-2 w-56 bg-[#110D0E] border border-[#E11D2E]/50 rounded-xl shadow-2xl p-1.5 z-50">
                {[
                  { label: 'Club Overview', tab: 'overview', icon: Shield },
                  { label: 'Player Ranking', tab: 'ranking', icon: BarChart3 },
                  { label: 'Club Stats', tab: 'stats', icon: Activity },
                  { label: 'Hall of Fame', path: '/hall-of-fame', icon: Bell },
                  { label: 'Club History', tab: 'history', icon: History },
                  { label: 'Leadership', tab: 'leadership', icon: Users },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActiveRow = item.tab === 'ranking';
                  return (
                    <button
                      key={item.label}
                      onClick={() => item.path ? navigate(item.path) : navigate('/club', { tab: item.tab })}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors mb-0.5 last:mb-0 ${
                        isActiveRow
                          ? 'bg-gradient-to-r from-[#8E0B14] to-[#3B070B] text-white font-semibold border border-[#E11D2E]/40'
                          : 'text-zinc-200 hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#E11D2E]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Match Details */}
          <button
            onClick={() => navigate('/matches')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
              route === '/matches'
                ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold'
                : 'text-zinc-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-zinc-300" />
            <span>Match Details</span>
          </button>

          {/* Tournaments */}
          <button
            onClick={() => navigate('/tournaments')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
              route === '/tournaments'
                ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold'
                : 'text-zinc-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Trophy className="w-4 h-4 text-zinc-300" />
            <span>Tournaments</span>
          </button>

          {/* Sub / Swap Card */}
          <button
            onClick={() => navigate('/cards')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
              route === '/cards'
                ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold'
                : 'text-zinc-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <RefreshCw className="w-4 h-4 text-zinc-300" />
            <span>Sub / Swap Card</span>
          </button>

          {/* Hall of Fame */}
          <button
            onClick={() => navigate('/hall-of-fame')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
              route === '/hall-of-fame'
                ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold'
                : 'text-zinc-200 hover:text-white hover:bg-white/5'
            }`}
          >
            <Star className="w-4 h-4 text-zinc-300" />
            <span>Hall of Fame</span>
          </button>

          {/* Notifications Bell + Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('bell')}
              className={`relative flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all ${
                route === '/notifications'
                  ? 'bg-gradient-to-r from-[#E11D2E] to-[#9F111E] text-white font-semibold'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Bell className="w-4 h-4 text-zinc-300" />
              <span className="2xl:inline hidden">Notifications</span>
              {unreadNotifCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 text-[11px] font-bold rounded-full bg-[#E11D2E] text-white">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {openDropdown === 'bell' && (
              <div className="absolute right-0 mt-2 w-80 bg-[#110D0E] border border-[#E11D2E]/50 rounded-xl shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800">
                  <span className="font-display italic uppercase text-sm tracking-wider">Notifications</span>
                  <button
                    onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                    className="text-xs text-[#E11D2E] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.slice(0, 5).map(n => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));
                        navigate(n.link || '/notifications');
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                        n.read ? 'bg-zinc-900/40 border-zinc-800/70' : 'bg-[#2A1316]/60 border-[#E11D2E]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">{n.title}</span>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#E11D2E] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">{n.text}</p>
                      <span className="text-[10px] text-zinc-500 mt-1 block">{n.time}</span>
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => navigate('/notifications')}
                  className="w-full mt-2.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-center text-white border border-zinc-700"
                >
                  Open Notification Center →
                </button>
              </div>
            )}
          </div>

          {/* More Dropdown */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('more')}
              className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-zinc-200 hover:text-white hover:bg-white/5"
            >
              <span>More</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {openDropdown === 'more' && (
              <div className="absolute right-0 mt-2 w-48 bg-[#110D0E] border border-[#E11D2E]/50 rounded-xl shadow-2xl p-1.5 z-50">
                <button
                  onClick={() => navigate('/rules')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-white/5"
                >
                  <BookOpen className="w-4 h-4 text-[#E11D2E]" />
                  <span>Rules</span>
                </button>
                <button
                  onClick={() => navigate('/about')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-white/5"
                >
                  <Info className="w-4 h-4 text-[#E11D2E]" />
                  <span>About Us</span>
                </button>
                <button
                  onClick={() => navigate('/about', { scrollToContact: true })}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-white/5"
                >
                  <Mail className="w-4 h-4 text-[#E11D2E]" />
                  <span>Contact</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => navigate('/admin')}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-semibold text-[#E11D2E] bg-[#E11D2E]/10 hover:bg-[#E11D2E]/20 mt-1 border border-[#E11D2E]/30"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls: Mobile Bell, Auth/Account Menu, and Hamburger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Mobile / Tablet Bell (< 1280px) */}
          <button
            onClick={() => navigate('/notifications')}
            className="xl:hidden relative p-2 rounded-lg bg-zinc-900/90 border border-zinc-800 text-zinc-200"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 text-[10px] font-bold rounded-full bg-[#E11D2E] text-white">
                {unreadNotifCount}
              </span>
            )}
          </button>

          {/* Logged Out vs Logged In Account Pill */}
          {!currentUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/login')}
                className="px-3.5 py-1.5 rounded-lg border border-zinc-700 hover:border-[#E11D2E] text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="hidden sm:inline-flex px-3.5 py-1.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-xs sm:text-sm font-semibold text-white shadow-lg shadow-[#E11D2E]/25 transition-colors"
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => toggleDropdown('account')}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E]"
              >
                <div className="w-7 h-7 rounded-full overflow-hidden border border-[#E11D2E]">
                  <PlayerAvatarSVG seed={currentUser.avatarSeed} />
                </div>
                <span className="text-xs font-semibold hidden sm:inline max-w-[110px] truncate">{currentUser.fullName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
              </button>

              {openDropdown === 'account' && (
                <div className="absolute right-0 mt-2 w-56 bg-[#110D0E] border border-[#E11D2E]/50 rounded-xl shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                    <div className="text-xs font-bold text-white">{currentUser.fullName}</div>
                    <div className="text-[11px] text-[#E11D2E] font-medium">{currentUser.role} · {currentUser.status.toUpperCase()}</div>
                  </div>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-200 hover:bg-white/5"
                  >
                    <Layers className="w-4 h-4 text-[#E11D2E]" />
                    <span>My Dashboard</span>
                  </button>
                  <button
                    onClick={() => navigate('/player-profile', { playerId: currentUser.id })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-200 hover:bg-white/5"
                  >
                    <User className="w-4 h-4 text-[#E11D2E]" />
                    <span>Public Profile</span>
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => navigate('/admin')}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#E11D2E] hover:bg-[#E11D2E]/10"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setCurrentUserId(null);
                      setOpenDropdown(null);
                      showToast('Logged out successfully.');
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-white hover:bg-white/5 mt-1 border-t border-zinc-800 pt-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Three-line Hamburger (Always opens full 11-item sidebar) */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#E11D2E]"
            aria-label="Open Full Navigation Menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}

function SidebarDrawer() {
  const { sidebarOpen, setSidebarOpen, route, navigate, isAdmin, currentUser, setCurrentUserId, showToast } = useContext(AppContext);

  if (!sidebarOpen) return null;

  // Full 11-item sidebar from Section 3 & Section 0
  const navItems = [
    { num: 1, label: 'Home', path: '/', icon: Home },
    { num: 2, label: 'Player Information', path: '/players', icon: Users },
    { num: 3, label: 'Club Information', path: '/club', icon: Shield },
    { num: 4, label: 'Match Details', path: '/matches', icon: Gamepad2 },
    { num: 5, label: 'Tournaments', path: '/tournaments', icon: Trophy },
    { num: 6, label: 'Sub / Swap Card Generator', path: '/cards', icon: RefreshCw },
    { num: 7, label: 'Hall of Fame', path: '/hall-of-fame', icon: Award },
    { num: 8, label: 'Notification Center', path: '/notifications', icon: Bell },
    { num: 9, label: 'Rules', path: '/rules', icon: BookOpen },
    { num: 10, label: 'About Us', path: '/about', icon: Info },
    ...(isAdmin ? [{ num: 11, label: 'Admin Panel', path: '/admin', icon: ShieldAlert, adminOnly: true }] : []),
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="w-80 max-w-full bg-[#0B0B0D] border-l border-[#2A1316] h-full flex flex-col justify-between p-5 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#2A1316]">
            <div className="flex items-center gap-2.5">
              <ClubCrestSVG className="w-9 h-10" idSuffix="sb" />
              <div>
                <div className="font-display font-black italic text-base leading-none text-white">DAREDEVILS</div>
                <div className="font-display font-black italic text-base leading-none text-[#E11D2E]">UNITED</div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = route === item.path;
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#E11D2E] to-[#8E0B14] text-white font-semibold shadow-lg shadow-[#E11D2E]/20'
                      : item.adminOnly
                        ? 'text-[#E11D2E] bg-[#E11D2E]/10 border border-[#E11D2E]/30 hover:bg-[#E11D2E]/20'
                        : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Role Switcher for Testing / Demo Verification */}
        <div className="mt-6 pt-4 border-t border-[#2A1316]">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-2">
            Quick Demo Session Switcher
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => { setCurrentUserId('p1'); setSidebarOpen(false); showToast('Signed in as Ayman Aridh (Super Admin)'); }}
              className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E] text-[11px] text-left"
            >
              <div className="font-bold text-white">Super Admin</div>
              <div className="text-zinc-400 truncate">Ayman Aridh</div>
            </button>
            <button
              onClick={() => { setCurrentUserId('p4'); setSidebarOpen(false); showToast('Signed in as Zayed Al-Mahmud (Player)'); }}
              className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E] text-[11px] text-left"
            >
              <div className="font-bold text-white">Player</div>
              <div className="text-zinc-400 truncate">Zayed Al-Mahmud</div>
            </button>
            <button
              onClick={() => { setCurrentUserId('p5'); setSidebarOpen(false); showToast('Signed in as Nayeem Hasan (Pending)'); }}
              className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E] text-[11px] text-left"
            >
              <div className="font-bold text-amber-400">Pending User</div>
              <div className="text-zinc-400 truncate">Nayeem Hasan</div>
            </button>
            <button
              onClick={() => { setCurrentUserId(null); setSidebarOpen(false); showToast('Switched to Guest view'); }}
              className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E] text-[11px] text-left"
            >
              <div className="font-bold text-zinc-300">Guest</div>
              <div className="text-zinc-500">Logged Out</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. HOME PAGE (EXACT VISUAL REPLICA OF THE ATTACHED MOCKUP)
// ============================================================================

function HomePage() {
  const {
    siteSettings, rankedLeaderboard, clubFixtures, playerMatches,
    tournaments, announcements, heroStats, navigate, currentUser
  } = useContext(AppContext);

  const potwPlayer = rankedLeaderboard.find(p => p.id === siteSettings.potw.playerId) || rankedLeaderboard[0];
  const top3Players = rankedLeaderboard.slice(0, 3);
  const recentClubMatches = clubFixtures.filter(f => f.status === 'completed').slice(0, 3);
  const upcomingClubMatches = clubFixtures.filter(f => f.status === 'upcoming').slice(0, 2);

  // Fallback to approved player matches if no club fixtures exist
  const fallbackPlayerMatches = playerMatches.filter(m => m.status === 'approved').slice(0, 3);

  const completedTournament = tournaments.find(t => t.status === 'completed') || tournaments[0];
  const nextTournament = tournaments.find(t => t.status !== 'completed') || tournaments[0];

  const sortedAnnouncements = [...announcements]
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
    .slice(0, 3);

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Crimson Stadium Background Lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-[620px] h-[520px] bg-[#E11D2E]/20 rounded-full blur-[140px]" />
        <div className="absolute top-16 right-1/4 w-[520px] h-[460px] bg-[#8E0B14]/25 rounded-full blur-[130px]" />
        {/* Diagonal red energy streaks */}
        <div className="absolute top-28 left-10 w-80 h-1 bg-gradient-to-r from-[#E11D2E]/60 to-transparent rotate-[28deg] blur-[1px]" />
        <div className="absolute top-44 left-4 w-64 h-1.5 bg-gradient-to-r from-[#E11D2E]/40 to-transparent rotate-[28deg] blur-[2px]" />
        <div className="animate-sweep absolute inset-y-0 w-64 bg-gradient-to-r from-transparent via-[#E11D2E]/15 to-transparent" />
      </div>

      <div className="relative max-w-[1536px] mx-auto px-4 lg:px-6 pt-6 pb-12 space-y-5">
        {/* ================= HERO SECTION ================= */}
        <section className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-2 lg:py-4">
          {/* Left Hero Column: Crest + Title + Slogan + CTA Buttons */}
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 z-10">
            <div className="shrink-0 drop-shadow-[0_0_28px_rgba(225,29,46,0.45)]">
              <ClubCrestSVG className="w-36 h-40 sm:w-44 sm:h-48" idSuffix="hero" />
            </div>

            <div className="text-center sm:text-left flex-1">
              <h1 className="font-display font-black italic uppercase tracking-tight leading-[0.92] text-4xl sm:text-5xl xl:text-[58px]">
                <span className="block text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                  {siteSettings.clubNameFirst}
                </span>
                <span className="block text-[#E11D2E] drop-shadow-[0_4px_20px_rgba(225,29,46,0.4)]">
                  {siteSettings.clubNameSecond}
                </span>
              </h1>

              {/* Slogan between red rules */}
              <div className="flex items-center justify-center sm:justify-start gap-3 my-3">
                <span className="h-[2px] w-10 bg-gradient-to-r from-transparent to-[#E11D2E]" />
                <span className="text-sm sm:text-base font-semibold tracking-wider text-zinc-100">
                  {siteSettings.slogan}
                </span>
                <span className="h-[2px] w-10 bg-gradient-to-l from-transparent to-[#E11D2E]" />
              </div>

              <p className="text-xs sm:text-sm text-zinc-300 max-w-md mx-auto sm:mx-0 leading-relaxed mb-5">
                {siteSettings.heroSubtitle}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <button
                  onClick={() => navigate(currentUser ? '/dashboard' : '/signup')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#E11D2E] to-[#B0101E] hover:from-[#ff2437] hover:to-[#c81424] text-white text-xs sm:text-sm font-bold shadow-lg shadow-[#E11D2E]/35 transition-all"
                >
                  <Users className="w-4 h-4" />
                  <span>{currentUser ? 'My Dashboard' : 'Join the Club'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => navigate('/players')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#121215]/90 hover:bg-[#1E1E24] border border-zinc-700 hover:border-[#E11D2E] text-white text-xs sm:text-sm font-semibold transition-all"
                >
                  <Users className="w-4 h-4 text-zinc-300" />
                  <span>View Players</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                <button
                  onClick={() => navigate('/tournaments')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#121215]/90 hover:bg-[#1E1E24] border border-zinc-700 hover:border-[#E11D2E] text-white text-xs sm:text-sm font-semibold transition-all"
                >
                  <Trophy className="w-4 h-4 text-zinc-300" />
                  <span>View Tournaments</span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Centre Hero Visual: Esports Athlete Kit Composition with Crimson Smoke */}
          <div className="lg:col-span-3 hidden lg:flex items-center justify-center relative h-72">
            <div className="relative w-full h-full flex items-end justify-center">
              <div className="absolute inset-x-4 bottom-2 h-48 bg-gradient-to-t from-[#E11D2E]/35 via-[#8E0B14]/20 to-transparent rounded-full blur-2xl" />
              {/* Stylized Dual Kit Silhouette Illustration */}
              <svg viewBox="0 0 260 250" className="w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)]" fill="none">
                {/* Back player silhouette */}
                <g opacity="0.72" transform="translate(85, 16)">
                  <circle cx="80" cy="48" r="24" fill="#18181B" stroke="#E11D2E" strokeWidth="1" strokeOpacity="0.4" />
                  <path d="M35 230C38 145 55 110 80 110C105 110 122 145 125 230H35Z" fill="#111114" stroke="#E11D2E" strokeWidth="1.5" strokeOpacity="0.5" />
                  <text x="80" y="155" textAnchor="middle" fill="#A1A1AA" fontSize="11" fontWeight="800" fontFamily="Kanit">FOOTBALL</text>
                  <text x="80" y="185" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontStyle="italic" fontFamily="Kanit">DU</text>
                </g>
                {/* Foreground star player in red-trimmed eFootball kit */}
                <g transform="translate(10, 4)">
                  {/* Head & Hair */}
                  <path d="M74 42C74 22 90 12 106 12C122 12 134 24 132 44C128 32 95 30 74 42Z" fill="#18181B" />
                  <rect x="82" y="30" width="44" height="52" rx="20" fill="#C9936B" />
                  <rect x="94" y="76" width="20" height="24" rx="6" fill="#B8825A" />
                  {/* Kit Torso */}
                  <path d="M36 246C40 148 64 108 104 108C144 108 168 148 172 246H36Z" fill="#141418" stroke="#27272A" strokeWidth="1.5" />
                  {/* Crimson collar & sleeve trim */}
                  <path d="M84 110L104 130L124 110" stroke="#E11D2E" strokeWidth="4" />
                  <path d="M52 138L74 152M156 138L134 152" stroke="#E11D2E" strokeWidth="3.5" />
                  {/* Chest Crest */}
                  <polygon points="122,134 136,134 134,148 129,153 124,148" fill="#E11D2E" stroke="#FFF" strokeWidth="1" />
                  {/* Kit Sponsor Emblem */}
                  <circle cx="104" cy="176" r="14" stroke="#E4E4E7" strokeWidth="2.5" />
                  <path d="M97 176H111" stroke="#E4E4E7" strokeWidth="2.5" />
                  <text x="104" y="206" textAnchor="middle" fill="#E4E4E7" fontSize="13" fontWeight="800" letterSpacing="1" fontFamily="Kanit">FOOTBALL</text>
                </g>
              </svg>
            </div>
          </div>

          {/* Right Hero Card: PLAYER OF THE WEEK */}
          <div className="lg:col-span-3 z-10">
            <div className="du-card p-4 border-[#E11D2E]/50 bg-gradient-to-b from-[#230E12]/95 to-[#0D0D10]/98">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide text-white">
                    PLAYER OF THE WEEK
                  </h2>
                </div>
                <span className="text-[10px] text-[#E11D2E] font-bold uppercase tracking-widest">POTW</span>
              </div>

              {potwPlayer ? (
                <>
                  <div className="flex items-center gap-3.5">
                    {/* Portrait with Laurel & POTW Ribbon */}
                    <div className="relative w-24 h-28 rounded-xl overflow-hidden border border-[#E11D2E]/60 shrink-0 bg-zinc-900">
                      <PlayerAvatarSVG seed={potwPlayer.avatarSeed} />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-r from-[#8E0B14] via-[#E11D2E] to-[#8E0B14] text-white font-display font-black italic text-[11px] text-center py-0.5 tracking-wider border-t border-amber-300/50">
                        POTW
                      </div>
                    </div>

                    {/* Right Stats List */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                        <button
                          onClick={() => navigate('/player-profile', { playerId: potwPlayer.id })}
                          className="font-bold text-sm text-white hover:text-[#E11D2E] truncate text-left"
                        >
                          {potwPlayer.fullName}
                        </button>
                      </div>
                      <div className="text-xs text-zinc-400 mb-2">
                        Rank: <span className="text-white font-semibold">#{potwPlayer.rank || 1}</span>
                      </div>

                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between text-zinc-300">
                          <span className="flex items-center gap-1.5 text-zinc-400">
                            <Gamepad2 className="w-3.5 h-3.5 text-[#E11D2E]" /> Matches
                          </span>
                          <span className="font-bold text-white">{potwPlayer.stats.matches}</span>
                        </div>
                        <div className="flex items-center justify-between text-zinc-300">
                          <span className="flex items-center gap-1.5 text-zinc-400">
                            <Trophy className="w-3.5 h-3.5 text-amber-400" /> Wins
                          </span>
                          <span className="font-bold text-white">{potwPlayer.stats.wins}</span>
                        </div>
                        <div className="flex items-center justify-between text-zinc-300">
                          <span className="flex items-center gap-1.5 text-zinc-400">
                            <XCircle className="w-3.5 h-3.5 text-[#E11D2E]" /> Losses
                          </span>
                          <span className="font-bold text-white">{potwPlayer.stats.losses}</span>
                        </div>
                        <div className="flex items-center justify-between text-zinc-300">
                          <span className="flex items-center gap-1.5 text-zinc-400">
                            <MinusCircle className="w-3.5 h-3.5 text-zinc-400" /> Draws
                          </span>
                          <span className="font-bold text-white">{potwPlayer.stats.draws}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Performance Score Pill */}
                  <div className="mt-3 px-3 py-1.5 rounded-lg bg-[#1A0A0D] border border-[#E11D2E]/50 flex items-center justify-between">
                    <span className="text-xs text-zinc-300 font-medium">Performance Score</span>
                    <span className="font-display font-black italic text-xl text-white">
                      {potwPlayer.stats.perfScore.toFixed(1)}
                    </span>
                  </div>

                  {/* Gold Star Highlight Line */}
                  <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{siteSettings.potw.highlight}</span>
                  </div>
                </>
              ) : (
                <div className="text-xs text-zinc-400 py-8 text-center">No Player of the Week selected yet.</div>
              )}
            </div>
          </div>
        </section>

        {/* ================= 8-TILE STATS STRIP ================= */}
        <section aria-label="Club Statistics" className="du-card px-2 py-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-[#2A1316]">
            {heroStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center justify-center gap-3 px-3 py-2">
                  <div className="p-2 rounded-lg bg-[#E11D2E]/15 text-[#E11D2E] shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-xl sm:text-2xl leading-none text-white">
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-[#A1A1AA] mt-1 whitespace-nowrap">
                      {stat.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= FIRST ROW OF PANELS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Panel 1: FEATURED PLAYERS */}
          <div className="lg:col-span-4 du-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#E11D2E] fill-[#E11D2E]" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  FEATURED PLAYERS
                </h2>
              </div>
              <button
                onClick={() => navigate('/players')}
                className="text-xs text-zinc-300 hover:text-[#E11D2E] flex items-center gap-1 font-medium"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D2E]" />
              </button>
            </div>

            {top3Players.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5">
                {top3Players.map((player, idx) => (
                  <button
                    key={player.id}
                    onClick={() => navigate('/player-profile', { playerId: player.id })}
                    className="group relative rounded-xl overflow-hidden bg-[#151518] border border-[#2A1316] hover:border-[#E11D2E] text-center transition-all flex flex-col"
                  >
                    {/* Red #1/#2/#3 Rank Badge */}
                    <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded bg-[#E11D2E] text-white font-display font-black text-[11px] leading-none shadow">
                      #{idx + 1}
                    </span>
                    <div className="aspect-[4/4.3] w-full overflow-hidden">
                      <PlayerAvatarSVG seed={player.avatarSeed} className="w-full h-full group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-2 bg-[#0F0F12] border-t border-zinc-800/80">
                      <div className="text-[11px] font-bold text-white truncate">{player.fullName}</div>
                      <div className="mt-1 py-0.5 px-1.5 rounded bg-[#1D0D10] border border-[#E11D2E]/40 font-display font-bold text-xs text-white">
                        {player.stats.perfScore.toFixed(1)} PTS
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-zinc-500 py-10 text-center">No approved players yet.</div>
            )}
          </div>

          {/* Panel 2: RECENT MATCHES */}
          <div className="lg:col-span-4 du-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-[#E11D2E]" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  RECENT MATCHES
                </h2>
              </div>
              <button
                onClick={() => navigate('/matches')}
                className="text-xs text-zinc-300 hover:text-[#E11D2E] flex items-center gap-1 font-medium"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D2E]" />
              </button>
            </div>

            <div className="space-y-2.5">
              {recentClubMatches.length > 0 ? (
                recentClubMatches.map((match) => {
                  const chipStyle =
                    match.result === 'Win'
                      ? 'bg-emerald-600/90 text-white'
                      : match.result === 'Draw'
                      ? 'bg-zinc-600 text-white'
                      : 'bg-[#E11D2E] text-white';
                  return (
                    <div
                      key={match.id}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[#141417] border border-zinc-800/80 hover:border-[#2A1316]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ClubCrestSVG className="w-6 h-6 shrink-0" idSuffix={match.id} />
                        <span className="text-[11px] font-bold text-[#E11D2E]">Vs</span>
                        <OpponentLogoSVG variant={match.opponentLogoVariant} className="w-6 h-6 shrink-0" />
                        <div className="truncate text-xs">
                          <span className="font-bold text-white">DAREDEVILS UNITED</span>{' '}
                          <span className="font-display font-black text-sm text-white mx-1">
                            {match.duScore} – {match.oppScore}
                          </span>{' '}
                          <span className="text-zinc-300">{match.opponentName}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-zinc-400 hidden sm:inline">
                          {new Date(match.playedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${chipStyle}`}>
                          {match.result}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : fallbackPlayerMatches.length > 0 ? (
                fallbackPlayerMatches.map((m) => (
                  <div key={m.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#141417] border border-zinc-800 text-xs">
                    <span className="font-semibold text-white">
                      {players.find(p => p.id === m.playerAId)?.fullName} {m.scoreA} – {m.scoreB} {m.playerBName}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-bold">Approved</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-500 py-8 text-center">No recent matches recorded.</div>
              )}
            </div>
          </div>

          {/* Panel 3: UPCOMING MATCHES */}
          <div className="lg:col-span-4 du-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#E11D2E]" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  UPCOMING MATCHES
                </h2>
              </div>
              <button
                onClick={() => navigate('/matches', { tab: 'upcoming' })}
                className="text-xs text-zinc-300 hover:text-[#E11D2E] flex items-center gap-1 font-medium"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D2E]" />
              </button>
            </div>

            <div className="space-y-2.5">
              {upcomingClubMatches.length > 0 ? (
                upcomingClubMatches.map((fix) => (
                  <div
                    key={fix.id}
                    className="flex items-center justify-between gap-2 px-3 py-3 rounded-lg bg-[#141417] border border-zinc-800/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ClubCrestSVG className="w-8 h-9 shrink-0" idSuffix={fix.id} />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">DAREDEVILS UNITED</div>
                        <div className="text-[11px] text-zinc-400">vs</div>
                        <div className="text-xs font-semibold text-zinc-200 truncate">{fix.opponentName}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-[11px] text-zinc-300 space-y-0.5">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#E11D2E]" />
                          <span>{new Date(fix.playedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1 text-zinc-400">
                          <Clock className="w-3 h-3 text-[#E11D2E]" />
                          <span>08:00 PM</span>
                        </div>
                      </div>

                      <button
                        onClick={() => navigate('/matches', { tab: 'upcoming' })}
                        className="px-3 py-1.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-white text-xs font-bold shadow shadow-[#E11D2E]/30"
                      >
                        {fix.badgeLabel || 'Match Soon'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-zinc-500 py-8 text-center">No upcoming fixtures scheduled.</div>
              )}
            </div>
          </div>
        </section>

        {/* ================= SECOND ROW OF PANELS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Panel 4: TOURNAMENT HIGHLIGHTS */}
          <div className="lg:col-span-4 du-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  TOURNAMENT HIGHLIGHTS
                </h2>
              </div>
              <button
                onClick={() => navigate('/tournaments')}
                className="text-xs text-zinc-300 hover:text-[#E11D2E] flex items-center gap-1 font-medium"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D2E]" />
              </button>
            </div>

            {completedTournament && nextTournament ? (
              <div className="flex items-center justify-between gap-3 py-1">
                <div className="flex items-center gap-3">
                  <TrophyGoldSVG className="w-16 h-20 shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">{completedTournament.name}</div>
                    <div className="flex items-center gap-1 text-xs text-amber-400 mt-1">
                      <Crown className="w-3.5 h-3.5" />
                      <span>Champion:</span>
                    </div>
                    <div className="font-display font-extrabold text-xs tracking-wide text-amber-300 uppercase">
                      {completedTournament.champion}
                    </div>
                  </div>
                </div>

                {/* Vertical Red Divider */}
                <div className="h-20 w-[1px] bg-gradient-to-b from-transparent via-[#E11D2E] to-transparent" />

                {/* Next Tournament */}
                <div className="text-center pr-1">
                  <div className="text-[11px] text-zinc-400">Next Tournament</div>
                  <div className="font-bold text-sm text-white mt-0.5">{nextTournament.name}</div>
                  <div className="text-[11px] text-zinc-400 mb-2">
                    {nextTournament.status === 'registration_open' ? 'Registration Open' : 'Registration Closed'}
                  </div>
                  <button
                    onClick={() => navigate('/tournaments')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-white text-xs font-bold shadow shadow-[#E11D2E]/30"
                  >
                    <span>{nextTournament.status === 'registration_open' ? 'Register Now' : 'View Bracket'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-zinc-500 py-8 text-center">No tournaments available.</div>
            )}
          </div>

          {/* Panel 5: LATEST ANNOUNCEMENTS */}
          <div className="lg:col-span-4 du-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#E11D2E]" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  LATEST ANNOUNCEMENTS
                </h2>
              </div>
              <button
                onClick={() => navigate('/notifications', { tab: 'Announcements' })}
                className="text-xs text-zinc-300 hover:text-[#E11D2E] flex items-center gap-1 font-medium"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E11D2E]" />
              </button>
            </div>

            <div className="divide-y divide-zinc-800/80">
              {sortedAnnouncements.map((ann) => (
                <button
                  key={ann.id}
                  onClick={() => navigate('/notifications', { tab: 'Announcements' })}
                  className="w-full py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2 text-left group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {ann.urgent ? (
                      <span className="px-2 py-0.5 rounded bg-[#E11D2E] text-white text-[10px] font-extrabold uppercase shrink-0">
                        URGENT
                      </span>
                    ) : (
                      <Star className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-zinc-100 group-hover:text-[#E11D2E] truncate">
                      {ann.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400 shrink-0">{ann.date}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Panel 6: ABOUT US (PREVIEW) */}
          <div className="lg:col-span-4 du-card p-4 relative overflow-hidden flex flex-col justify-between">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2.5">
                <Users className="w-4 h-4 text-[#E11D2E]" />
                <h2 className="font-display font-extrabold italic uppercase text-base tracking-wide">
                  ABOUT US (PREVIEW)
                </h2>
              </div>

              <div className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-7">
                  <p className="text-xs text-zinc-300 leading-relaxed mb-3">
                    <strong className="text-white">DAREDEVILS UNITED</strong> is more than a club – it’s a family of passionate eFootball players. Our vision is to build a dominant esports community and achieve greatness together.
                  </p>
                  <button
                    onClick={() => navigate('/about')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#151518] hover:bg-[#E11D2E] border border-zinc-700 hover:border-[#E11D2E] text-xs font-semibold text-white transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Team Huddle Graphic with Crimson Overlay */}
                <div className="col-span-5 h-28 rounded-lg overflow-hidden relative border border-[#2A1316] bg-gradient-to-br from-[#3A0C10] to-[#0B0B0D] flex items-end justify-center">
                  <svg viewBox="0 0 140 100" className="w-full h-full" fill="none">
                    <rect width="140" height="100" fill="#1A090C" />
                    <circle cx="70" cy="30" r="45" fill="#E11D2E" fillOpacity="0.25" />
                    {/* 3 Jerseys Huddle */}
                    <path d="M12 100C14 66 26 56 38 56C50 56 62 66 64 100H12Z" fill="#121215" stroke="#E11D2E" strokeWidth="1" />
                    <path d="M76 100C78 66 90 56 102 56C114 56 126 66 128 100H76Z" fill="#121215" stroke="#E11D2E" strokeWidth="1" />
                    <path d="M40 100C43 60 56 48 70 48C84 48 97 60 100 100H40Z" fill="#18181D" stroke="#E11D2E" strokeWidth="1.5" />
                    <text x="70" y="78" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900" fontStyle="italic" fontFamily="Kanit">DU</text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// 6. FOOTER (MATCHES MOCKUP)
// ============================================================================

function Footer() {
  const { siteSettings, navigate } = useContext(AppContext);

  return (
    <footer className="bg-[#070709] border-t border-[#2A1316] mt-auto">
      <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-4 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
        {/* Brand */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-left">
            <ClubCrestSVG className="w-8 h-9" idSuffix="ftr" />
            <div className="leading-none">
              <div className="font-display font-black italic text-sm text-white">{siteSettings.clubNameFirst}</div>
              <div className="font-display font-black italic text-sm text-[#E11D2E]">{siteSettings.clubNameSecond}</div>
            </div>
          </button>

          <div className="h-6 w-[1px] bg-zinc-800 hidden sm:block" />

          {/* Follow Us Icons */}
          <div className="flex items-center gap-2.5 text-zinc-300">
            <span className="text-zinc-400">Follow Us:</span>
            <a href={siteSettings.socials.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-[#E11D2E]">YT</a>
            <a href={siteSettings.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-[#E11D2E]">FB</a>
            <a href={siteSettings.socials.discord} target="_blank" rel="noopener noreferrer" aria-label="Discord" className="hover:text-[#E11D2E]">DC</a>
            <a href={siteSettings.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-[#E11D2E]">IG</a>
            <a href={siteSettings.socials.x} target="_blank" rel="noopener noreferrer" aria-label="X" className="hover:text-[#E11D2E]">X</a>
          </div>
        </div>

        {/* Center Links */}
        <nav className="flex flex-wrap items-center justify-center gap-3 text-zinc-300">
          <button onClick={() => navigate('/')} className="hover:text-white">Home</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/players')} className="hover:text-white">Player Info</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/club')} className="hover:text-white">Club Info</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/tournaments')} className="hover:text-white">Tournaments</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/rules')} className="hover:text-white">Rules</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/about')} className="hover:text-white">About Us</button>
          <span className="text-zinc-700">|</span>
          <button onClick={() => navigate('/privacy')} className="hover:text-white">Privacy</button>
        </nav>

        {/* Contact Email & Copyright */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-zinc-300">
          <a href={`mailto:${siteSettings.contactEmail}`} className="flex items-center gap-1.5 hover:text-[#E11D2E]">
            <Mail className="w-3.5 h-3.5 text-zinc-400" />
            <span>{siteSettings.contactEmail}</span>
          </a>
          <span className="text-zinc-700 hidden sm:inline">|</span>
          <span className="text-zinc-400">© 2026 DAREDEVILS UNITED. All Rights Reserved.</span>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// 7. PLAYER INFORMATION & PUBLIC PLAYER PROFILE (SECTIONS 13 & 15)
// ============================================================================

function PlayersPage() {
  const { rankedLeaderboard, navigate } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = rankedLeaderboard.filter(p => {
    const matchesSearch = p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      (p.privacy.showEfootballId && p.efootballId.toLowerCase().includes(search.toLowerCase()));
    const matchesRole = roleFilter === 'All' || p.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl text-white">
            PLAYER <span className="text-[#E11D2E]">INFORMATION</span>
          </h1>
          <p className="text-sm text-zinc-400">Verified squad roster, performance scores, and player profiles.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search player or eFootball ID..."
              className="pl-9 pr-4 py-2 rounded-lg bg-[#121215] border border-[#2A1316] focus:border-[#E11D2E] focus:outline-none text-sm text-white w-64"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#121215] border border-[#2A1316] text-sm text-white focus:outline-none"
          >
            <option value="All">All Roles</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Admin">Admin</option>
            <option value="Match Manager">Match Manager</option>
            <option value="Player">Player</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map((player) => (
          <div key={player.id} className="du-card overflow-hidden flex flex-col justify-between">
            <div>
              <div className="relative h-48 bg-zinc-900">
                <PlayerAvatarSVG seed={player.avatarSeed} />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#E11D2E] text-white font-display font-black text-xs">
                  {player.rank ? `RANK #${player.rank}` : 'UNRANKED'}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/75 border border-zinc-700 text-[11px] text-zinc-300">
                  {player.role}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg text-white">{player.fullName}</h3>
                {player.privacy.showEfootballId && (
                  <div className="text-xs text-[#E11D2E] font-mono mt-0.5">{player.efootballId}</div>
                )}
                <p className="text-xs text-zinc-400 mt-2 line-clamp-2">{player.bio}</p>

                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-zinc-800 text-center">
                  <div>
                    <div className="font-display font-black text-base text-white">{player.stats.perfScore.toFixed(1)}</div>
                    <div className="text-[10px] text-zinc-400 uppercase">PTS</div>
                  </div>
                  <div>
                    <div className="font-display font-black text-base text-emerald-400">{player.stats.wins}</div>
                    <div className="text-[10px] text-zinc-400 uppercase">Wins</div>
                  </div>
                  <div>
                    <div className="font-display font-black text-base text-white">{player.stats.winRate}%</div>
                    <div className="text-[10px] text-zinc-400 uppercase">Win Rate</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 pt-0">
              <button
                onClick={() => navigate('/player-profile', { playerId: player.id })}
                className="w-full py-2 rounded-lg bg-[#18181C] hover:bg-[#E11D2E] border border-[#2A1316] text-xs font-semibold text-white transition-colors"
              >
                View Full Profile →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlayerProfilePage() {
  const { routeParams, rankedLeaderboard, playerMatches, navigate } = useContext(AppContext);
  const player = rankedLeaderboard.find(p => p.id === routeParams.playerId) || rankedLeaderboard[0];

  if (!player) return <div className="p-8 text-center text-zinc-400">Player not found.</div>;

  const recent = playerMatches.filter(
    m => m.status === 'approved' && (m.playerAId === player.id || m.playerBId === player.id)
  );

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      <button onClick={() => navigate('/players')} className="text-xs text-zinc-400 hover:text-white">
        ← Back to All Players
      </button>

      <div className="du-card p-6 flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="w-32 h-36 rounded-xl overflow-hidden border-2 border-[#E11D2E] shrink-0">
          <PlayerAvatarSVG seed={player.avatarSeed} />
        </div>
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <h1 className="font-display font-black italic uppercase text-3xl text-white">{player.fullName}</h1>
            <span className="px-2.5 py-0.5 rounded bg-[#E11D2E] text-xs font-bold">
              {player.rank ? `Rank #${player.rank}` : 'Unranked'}
            </span>
            <span className="px-2.5 py-0.5 rounded bg-zinc-800 text-xs text-zinc-300">{player.role}</span>
          </div>
          {player.privacy.showEfootballId && (
            <div className="text-xs font-mono text-zinc-400 mt-1">eFootball ID: {player.efootballId}</div>
          )}
          <p className="text-sm text-zinc-300 mt-3 max-w-2xl">{player.bio}</p>

          {/* Badges */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-4">
            {player.badges.map(b => (
              <span key={b} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold">
                <Award className="w-3.5 h-3.5" /> {b}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#151518] border border-[#E11D2E]/40 rounded-xl p-4 text-center min-w-[150px]">
          <div className="text-xs text-zinc-400 uppercase">Performance Score</div>
          <div className="font-display font-black italic text-4xl text-white mt-1">{player.stats.perfScore.toFixed(1)}</div>
          <div className="text-xs text-[#E11D2E] font-bold mt-1">{player.stats.points} Ranking Pts</div>
        </div>
      </div>

      {/* Performance Progression Graph */}
      <div className="du-card p-5">
        <h2 className="font-display font-extrabold italic uppercase text-lg mb-4">Performance Score History</h2>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={player.history.length ? player.history : [{ period: 'Current', score: player.stats.perfScore }]}>
              <defs>
                <linearGradient id="redArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E11D2E" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#E11D2E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="period" stroke="#A1A1AA" fontSize={12} />
              <YAxis domain={[70, 100]} stroke="#A1A1AA" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#121215', borderColor: '#E11D2E', color: '#fff' }} />
              <Area type="monotone" dataKey="score" stroke="#E11D2E" strokeWidth={2.5} fill="url(#redArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Verified Match History */}
      <div className="du-card p-5">
        <h2 className="font-display font-extrabold italic uppercase text-lg mb-3">Recent Verified Matches</h2>
        {recent.length > 0 ? (
          <div className="space-y-2">
            {recent.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-[#141417] border border-zinc-800 text-xs">
                <span className="font-semibold text-white">{m.description}</span>
                <span className="font-display font-black text-sm text-[#E11D2E]">{m.scoreA} – {m.scoreB}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-500">No individual match records logged yet.</p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 8. CLUB INFORMATION & LEADERBOARD PAGE (SECTION 0 & 15)
// ============================================================================

function ClubInfoPage() {
  const { routeParams, rankedLeaderboard, siteSettings, navigate } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState(routeParams.tab || 'ranking');
  const [period, setPeriod] = useState('All-time');

  useEffect(() => {
    if (routeParams.tab) setActiveTab(routeParams.tab);
  }, [routeParams.tab]);

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            CLUB <span className="text-[#E11D2E]">INFORMATION</span>
          </h1>
          <p className="text-sm text-zinc-400">Official leaderboard, verified club rankings, history, and leadership.</p>
        </div>

        {/* Sub-navigation tabs matching Header Club Info dropdown */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'overview', label: 'Club Overview' },
            { id: 'ranking', label: 'Player Ranking' },
            { id: 'stats', label: 'Club Stats' },
            { id: 'history', label: 'Club History' },
            { id: 'leadership', label: 'Leadership' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === t.id
                  ? 'bg-[#E11D2E] text-white shadow shadow-[#E11D2E]/30'
                  : 'bg-[#121215] text-zinc-300 border border-[#2A1316] hover:border-[#E11D2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'ranking' && (
        <div className="du-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-extrabold italic uppercase text-xl">OFFICIAL PLAYER LEADERBOARD</h2>
              <p className="text-xs text-zinc-400">Ordered by Performance Score (0–100), then Ranking Points. Minimum 5 verified matches to rank.</p>
            </div>
            <div className="flex items-center gap-1.5 bg-[#151518] p-1 rounded-lg border border-zinc-800">
              {['Weekly', 'Monthly', 'Yearly', 'All-time'].map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded text-xs font-medium ${period === p ? 'bg-[#E11D2E] text-white' : 'text-zinc-400 hover:text-white'}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2A1316] text-[11px] uppercase text-zinc-400">
                  <th className="py-3 px-3">Rank</th>
                  <th className="py-3 px-3">Player</th>
                  <th className="py-3 px-3">Matches</th>
                  <th className="py-3 px-3">W / D / L</th>
                  <th className="py-3 px-3">Win Rate</th>
                  <th className="py-3 px-3">Ranking Points</th>
                  <th className="py-3 px-3 text-right">Performance Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 text-sm">
                {rankedLeaderboard.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3 font-display font-black italic text-base">
                      {p.rank ? (
                        <span className={p.rank <= 3 ? 'text-[#E11D2E]' : 'text-white'}>#{p.rank}</span>
                      ) : (
                        <span className="text-xs text-zinc-500 font-sans not-italic">Unranked</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => navigate('/player-profile', { playerId: p.id })}
                        className="flex items-center gap-2.5 text-left hover:text-[#E11D2E]"
                      >
                        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#E11D2E]/50">
                          <PlayerAvatarSVG seed={p.avatarSeed} />
                        </div>
                        <div>
                          <div className="font-semibold text-white">{p.fullName}</div>
                          <div className="text-[11px] text-zinc-400">{p.role}</div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-3 text-zinc-300">{p.stats.matches}</td>
                    <td className="py-3 px-3 text-xs">
                      <span className="text-emerald-400 font-bold">{p.stats.wins}W</span> ·{' '}
                      <span className="text-zinc-400">{p.stats.draws}D</span> ·{' '}
                      <span className="text-[#E11D2E]">{p.stats.losses}L</span>
                    </td>
                    <td className="py-3 px-3 text-zinc-200">{p.stats.winRate}%</td>
                    <td className="py-3 px-3 font-semibold text-amber-400">{p.stats.points} pts</td>
                    <td className="py-3 px-3 text-right font-display font-black italic text-lg text-white">
                      {p.stats.perfScore.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="du-card p-6 space-y-3">
            <h2 className="font-display font-extrabold italic uppercase text-xl text-[#E11D2E]">Club Identity & Verified Ranking</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">{siteSettings.aboutPreview}</p>
            <div className="p-4 rounded-xl bg-[#160D0F] border border-[#E11D2E]/40 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-400">Verified Community Standing</div>
                <div className="font-bold text-white">Regional eFootball Clan Ladder</div>
              </div>
              <div className="font-display font-black italic text-3xl text-[#E11D2E]">
                {siteSettings.clubRankingVerified || 'Unranked'}
              </div>
            </div>
          </div>

          <div className="du-card p-6 space-y-3">
            <h2 className="font-display font-extrabold italic uppercase text-xl">Core Pillars</h2>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-[#E11D2E] mt-0.5 shrink-0" /> <span><strong>Play:</strong> Competitive eFootball excellence across ranked and clan-war divisions.</span></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-[#E11D2E] mt-0.5 shrink-0" /> <span><strong>Compete:</strong> Structured internal cups, transparent Performance Score analytics, and verified evidence queues.</span></li>
              <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-[#E11D2E] mt-0.5 shrink-0" /> <span><strong>Unite:</strong> A disciplined brotherhood built on mutual respect and tactical growth.</span></li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="du-card p-6">
          <h2 className="font-display font-extrabold italic uppercase text-xl mb-4">Monthly Club Win Progression</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { month: 'Jul', wins: 140, losses: 38 },
                { month: 'Aug', wins: 155, losses: 32 },
                { month: 'Sep', wins: 162, losses: 35 },
                { month: 'Oct', wins: 174, losses: 34 },
                { month: 'Nov', wins: 168, losses: 39 },
                { month: 'Dec', wins: 181, losses: 32 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="month" stroke="#A1A1AA" />
                <YAxis stroke="#A1A1AA" />
                <Tooltip contentStyle={{ backgroundColor: '#121215', borderColor: '#E11D2E' }} />
                <Bar dataKey="wins" name="Wins" fill="#E11D2E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="losses" name="Losses" fill="#3F3F46" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="du-card p-6 space-y-4">
          <h2 className="font-display font-extrabold italic uppercase text-xl">Club Milestones</h2>
          <div className="space-y-4 border-l-2 border-[#E11D2E] pl-5 ml-2">
            <div>
              <span className="text-xs font-bold text-[#E11D2E]">DEC 2026</span>
              <h3 className="font-bold text-white">DU Championship 2026 & #1 Regional Ranking</h3>
              <p className="text-xs text-zinc-400">Surpassed 1,250+ verified matches played and crowned Ayman Aridh as DU Championship 2026 Champion.</p>
            </div>
            <div>
              <span className="text-xs font-bold text-[#E11D2E]">JAN 2025</span>
              <h3 className="font-bold text-white">Foundation of DAREDEVILS UNITED</h3>
              <p className="text-xs text-zinc-400">Established with the motto "Play · Compete · Unite" to unite top eFootball talent.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'leadership' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {rankedLeaderboard.slice(0, 3).map(leader => (
            <div key={leader.id} className="du-card p-5 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#E11D2E] shrink-0">
                <PlayerAvatarSVG seed={leader.avatarSeed} />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase text-[#E11D2E]">{leader.role}</span>
                <h3 className="font-bold text-white text-base">{leader.fullName}</h3>
                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{leader.bio}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 9. MATCH DETAILS & MATCH SUBMISSION (WITH EVIDENCE & ANTI-MANIPULATION)
// ============================================================================

function MatchesPage() {
  const {
    routeParams, clubFixtures, playerMatches, setPlayerMatches,
    players, currentUser, showToast, navigate
  } = useContext(AppContext);

  const [tab, setTab] = useState(routeParams.tab || 'club'); // 'club' | 'upcoming' | 'player' | 'submit'
  const [opponentId, setOpponentId] = useState('p2');
  const [matchType, setMatchType] = useState('ranked');
  const [scoreA, setScoreA] = useState(2);
  const [scoreB, setScoreB] = useState(1);
  const [description, setDescription] = useState('');
  const [evidenceFile, setEvidenceFile] = useState(null);

  const approvedPlayers = players.filter(p => p.status === 'approved' && (!currentUser || p.id !== currentUser.id));

  const handleSubmitMatch = (e) => {
    e.preventDefault();
    if (!currentUser || currentUser.status !== 'approved') {
      showToast('Only approved players can submit matches.', 'error');
      return;
    }
    if (opponentId === currentUser.id) {
      showToast('You cannot submit a match against yourself.', 'error');
      return;
    }
    if (!evidenceFile) {
      showToast('Please attach a full-time match screenshot (PNG, JPG, or WebP, max 5MB).', 'error');
      return;
    }

    const opp = players.find(p => p.id === opponentId);
    const newMatch = {
      id: 'pm-' + Date.now(),
      kind: 'player_match',
      type: matchType,
      playerAId: currentUser.id,
      playerBId: opponentId,
      playerBName: opp ? opp.fullName : 'Opponent',
      scoreA: Number(scoreA),
      scoreB: Number(scoreB),
      playedAt: new Date().toISOString(),
      status: 'pending',
      submittedBy: currentUser.id,
      reviewedBy: null,
      reviewNote: '',
      screenshotHash: 'sha256_' + Math.random().toString(36).substring(2, 10),
      screenshotPreview: evidenceFile,
      description: description || `${matchType.toUpperCase()} Match Submission`,
      isDemo: false,
    };

    setPlayerMatches(prev => [newMatch, ...prev]);
    setTab('player');
    setDescription('');
    setEvidenceFile(null);
    showToast('Match submitted! Status is Pending until an Admin approves it.');
  };

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            MATCH <span className="text-[#E11D2E]">DETAILS</span>
          </h1>
          <p className="text-sm text-zinc-400">Club fixtures, player-level ranked results, and match evidence submission.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'club', label: 'Club Results' },
            { id: 'upcoming', label: 'Upcoming Fixtures' },
            { id: 'player', label: 'Player Matches' },
            { id: 'submit', label: '+ Submit Match' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                tab === t.id
                  ? 'bg-[#E11D2E] text-white shadow shadow-[#E11D2E]/30'
                  : 'bg-[#121215] text-zinc-300 border border-[#2A1316] hover:border-[#E11D2E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'club' && (
        <div className="du-card p-5 space-y-3">
          <h2 className="font-display font-extrabold italic uppercase text-lg">DAREDEVILS UNITED — Club Fixtures</h2>
          {clubFixtures.filter(f => f.status === 'completed').map(f => (
            <div key={f.id} className="flex items-center justify-between p-3.5 rounded-xl bg-[#141417] border border-zinc-800">
              <div className="flex items-center gap-3">
                <ClubCrestSVG className="w-8 h-8" idSuffix={f.id} />
                <span className="text-xs font-bold text-[#E11D2E]">VS</span>
                <OpponentLogoSVG variant={f.opponentLogoVariant} className="w-8 h-8" />
                <div>
                  <div className="text-sm font-bold text-white">
                    DAREDEVILS UNITED <span className="font-display font-black text-base mx-1.5">{f.duScore} – {f.oppScore}</span> {f.opponentName}
                  </div>
                  <div className="text-xs text-zinc-400">{new Date(f.playedAt).toUTCString()}</div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded text-xs font-bold ${
                f.result === 'Win' ? 'bg-emerald-600 text-white' : f.result === 'Draw' ? 'bg-zinc-600 text-white' : 'bg-[#E11D2E] text-white'
              }`}>
                {f.result}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'upcoming' && (
        <div className="du-card p-5 space-y-3">
          <h2 className="font-display font-extrabold italic uppercase text-lg">Upcoming Club Schedule</h2>
          {clubFixtures.filter(f => f.status === 'upcoming').map(f => (
            <div key={f.id} className="flex items-center justify-between p-4 rounded-xl bg-[#141417] border border-zinc-800">
              <div className="flex items-center gap-3">
                <ClubCrestSVG className="w-9 h-10" idSuffix={f.id} />
                <div>
                  <div className="font-bold text-white text-sm">DAREDEVILS UNITED vs {f.opponentName}</div>
                  <div className="text-xs text-zinc-400">{new Date(f.playedAt).toLocaleString()} (Local Time)</div>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-[#E11D2E] text-xs font-bold">{f.badgeLabel}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'player' && (
        <div className="du-card p-5 space-y-3">
          <h2 className="font-display font-extrabold italic uppercase text-lg">Player Match Log (Approved & Pending)</h2>
          {playerMatches.map(m => {
            const pA = players.find(p => p.id === m.playerAId);
            return (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#141417] border border-zinc-800">
                <div>
                  <div className="text-sm font-bold text-white">
                    {pA?.fullName || 'Player'} <span className="font-display font-black text-base text-[#E11D2E] mx-2">{m.scoreA} – {m.scoreB}</span> {m.playerBName}
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5">
                    Type: <span className="uppercase text-zinc-200">{m.type}</span> · {m.description}
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase ${
                  m.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  : m.status === 'pending' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-[#E11D2E]/20 text-[#E11D2E] border border-[#E11D2E]/40'
                }`}>
                  {m.status}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'submit' && (
        <div className="max-w-xl mx-auto du-card p-6">
          <h2 className="font-display font-extrabold italic uppercase text-xl mb-1">Submit Match Result</h2>
          <p className="text-xs text-zinc-400 mb-5">Matches enter the Admin Review Queue and update rankings upon approval.</p>

          {!currentUser ? (
            <div className="p-4 rounded-xl bg-[#1A0B0D] border border-[#E11D2E]/40 text-center space-y-3">
              <p className="text-sm text-zinc-300">Please log in with an approved player account to submit match results.</p>
              <button onClick={() => navigate('/login')} className="px-4 py-2 rounded-lg bg-[#E11D2E] text-xs font-bold">
                Go to Login
              </button>
            </div>
          ) : currentUser.status !== 'approved' ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-300">
              Your account is currently <strong>{currentUser.status.toUpperCase()}</strong>. Only approved players can submit matches.
            </div>
          ) : (
            <form onSubmit={handleSubmitMatch} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Opponent (Registered Player)</label>
                <select
                  value={opponentId}
                  onChange={(e) => setOpponentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                >
                  {approvedPlayers.map(p => (
                    <option key={p.id} value={p.id}>{p.fullName} ({p.efootballId})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Match Type</label>
                  <select
                    value={matchType}
                    onChange={(e) => setMatchType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                  >
                    <option value="ranked">Ranked (1.0x)</option>
                    <option value="friendly">Friendly (0.5x)</option>
                    <option value="tournament">Tournament (1.5x)</option>
                    <option value="final">Final (2.0x)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Your Score</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={scoreA}
                    onChange={(e) => setScoreA(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Opponent Score</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={scoreB}
                    onChange={(e) => setScoreB(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Match Screenshot Evidence (PNG/JPG/WebP, max 5MB)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        showToast('File exceeds 5MB limit.', 'error');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => setEvidenceFile(reader.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full text-xs text-zinc-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#E11D2E] file:text-white file:font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Notes</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Ranked Ladder Match #4"
                  className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                />
              </div>

              <button type="submit" className="w-full py-2.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-sm font-bold text-white">
                Submit for Admin Verification
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. TOURNAMENTS & INTERACTIVE BRACKET / REGISTRATION (SECTION 20)
// ============================================================================

function TournamentsPage() {
  const { tournaments, setTournaments, currentUser, showToast, navigate } = useContext(AppContext);
  const [selectedId, setSelectedId] = useState(tournaments[1]?.id || tournaments[0]?.id);
  const activeTournament = tournaments.find(t => t.id === selectedId) || tournaments[0];

  const handleRegister = (tId) => {
    if (!currentUser) {
      navigate('/signup');
      return;
    }
    if (currentUser.status !== 'approved') {
      showToast('Only approved players may register for tournaments.', 'error');
      return;
    }
    setTournaments(prev => prev.map(t => {
      if (t.id !== tId) return t;
      if (t.participants.includes(currentUser.id)) return t;
      return { ...t, participants: [...t.participants, currentUser.id] };
    }));
    showToast('Tournament registration confirmed!');
  };

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display font-black italic uppercase text-3xl">
          CLUB <span className="text-[#E11D2E]">TOURNAMENTS</span>
        </h1>
        <p className="text-sm text-zinc-400">Official brackets, registrations, and championship archives.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tournaments.map(t => {
          const isRegistered = currentUser && t.participants.includes(currentUser.id);
          return (
            <div
              key={t.id}
              onClick={() => setSelectedId(t.id)}
              className={`du-card p-5 cursor-pointer ${selectedId === t.id ? 'border-[#E11D2E]' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                    t.status === 'registration_open' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-300'
                  }`}>
                    {t.status.replace('_', ' ')}
                  </span>
                  <h2 className="font-display font-extrabold italic uppercase text-2xl text-white mt-2">{t.name}</h2>
                  <p className="text-xs text-zinc-400 mt-1">{t.description}</p>
                </div>
                <TrophyGoldSVG className="w-12 h-14 shrink-0" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-zinc-800 text-xs">
                <span className="text-zinc-300">Format: <strong>{t.format}</strong> · {t.participants.length} Players</span>
                {t.status === 'registration_open' ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRegister(t.id); }}
                    disabled={isRegistered}
                    className={`px-3.5 py-1.5 rounded-lg font-bold ${
                      isRegistered ? 'bg-emerald-600 text-white' : 'bg-[#E11D2E] hover:bg-[#c81625] text-white'
                    }`}
                  >
                    {isRegistered ? '✓ Registered' : 'Register Now →'}
                  </button>
                ) : (
                  <span className="text-amber-400 font-bold">Champion: {t.champion}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bracket & Fixtures View */}
      {activeTournament && (
        <div className="du-card p-6 space-y-4">
          <h3 className="font-display font-extrabold italic uppercase text-xl">
            {activeTournament.name} — Bracket & Fixtures
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeTournament.fixtures.map(fx => (
              <div key={fx.id} className="p-4 rounded-xl bg-[#141417] border border-zinc-800 space-y-2">
                <div className="text-[11px] font-bold uppercase text-[#E11D2E]">{fx.round}</div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{fx.p1}</span>
                  <span className="font-display font-black">{fx.s1 ?? '-'}</span>
                </div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{fx.p2}</span>
                  <span className="font-display font-black">{fx.s2 ?? '-'}</span>
                </div>
                {fx.winner && (
                  <div className="text-[11px] text-amber-400 pt-1 border-t border-zinc-800">
                    Winner: <strong>{fx.winner}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. SUB / SWAP CARD GENERATOR WITH REAL CANVAS PNG EXPORT (SECTION 19)
// ============================================================================

function CardGeneratorPage() {
  const { rankedLeaderboard, showToast } = useContext(AppContext);
  const approvedPlayers = rankedLeaderboard;

  const [cardMode, setCardMode] = useState('SUB'); // 'SUB' | 'SWAP' | 'POTW'
  const [playerOutId, setPlayerOutId] = useState(approvedPlayers[2]?.id || 'p3');
  const [playerInId, setPlayerInId] = useState(approvedPlayers[0]?.id || 'p1');
  const [minuteMark, setMinuteMark] = useState("65'");
  const [matchLabel, setMatchLabel] = useState('CLAN WAR · MATCHDAY 4');
  const [exporting, setExporting] = useState(false);

  const playerOut = approvedPlayers.find(p => p.id === playerOutId) || approvedPlayers[0];
  const playerIn = approvedPlayers.find(p => p.id === playerInId) || approvedPlayers[0];

  // Reliable high-res PNG export via offscreen HTML5 Canvas (never blank, no CORS issues)
  const handleExportPNG = async () => {
    setExporting(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
      bg.addColorStop(0, '#1A070A');
      bg.addColorStop(0.5, '#09090B');
      bg.addColorStop(1, '#26080D');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1080);

      // Crimson glow circle
      const glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 480);
      glow.addColorStop(0, 'rgba(225, 29, 46, 0.35)');
      glow.addColorStop(1, 'rgba(225, 29, 46, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1080);

      // Outer border
      ctx.strokeStyle = '#E11D2E';
      ctx.lineWidth = 8;
      ctx.strokeRect(28, 28, 1024, 1024);

      // Header text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 900 54px Kanit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DAREDEVILS UNITED', 540, 125);

      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(matchLabel.toUpperCase(), 540, 172);

      // Mode Pill
      ctx.fillStyle = '#E11D2E';
      ctx.fillRect(340, 215, 400, 64);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 900 36px Kanit, sans-serif';
      ctx.fillText(
        cardMode === 'SUB' ? `SUBSTITUTION · ${minuteMark}` : cardMode === 'SWAP' ? 'TACTICAL SWAP' : 'PLAYER OF THE WEEK',
        540,
        259
      );

      if (cardMode === 'POTW') {
        ctx.fillStyle = '#151518';
        ctx.fillRect(220, 340, 640, 460);
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 4;
        ctx.strokeRect(220, 340, 640, 460);

        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 30px Inter, sans-serif';
        ctx.fillText(`RANK #${playerIn?.rank || 1}`, 540, 420);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 900 62px Kanit, sans-serif';
        ctx.fillText(playerIn?.fullName.toUpperCase() || 'PLAYER', 540, 515);

        ctx.fillStyle = '#E11D2E';
        ctx.font = 'italic 900 76px Kanit, sans-serif';
        ctx.fillText(`${playerIn?.stats.perfScore.toFixed(1)} PTS`, 540, 635);

        ctx.fillStyle = '#A1A1AA';
        ctx.font = '28px Inter, sans-serif';
        ctx.fillText(`W: ${playerIn?.stats.wins}  |  D: ${playerIn?.stats.draws}  |  L: ${playerIn?.stats.losses}`, 540, 725);
      } else {
        // Player IN box
        ctx.fillStyle = '#121814';
        ctx.fillRect(110, 340, 860, 230);
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.strokeRect(110, 340, 860, 230);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 28px Inter, sans-serif';
        ctx.fillText(cardMode === 'SUB' ? '▲ PLAYER IN' : '⇄ PLAYER A', 160, 405);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 900 54px Kanit, sans-serif';
        ctx.fillText(playerIn?.fullName.toUpperCase() || '', 160, 475);

        ctx.fillStyle = '#A1A1AA';
        ctx.font = '26px Inter, sans-serif';
        ctx.fillText(`Performance Score: ${playerIn?.stats.perfScore.toFixed(1)} PTS`, 160, 528);

        // Player OUT box
        ctx.fillStyle = '#1E0E10';
        ctx.fillRect(110, 620, 860, 230);
        ctx.strokeStyle = '#E11D2E';
        ctx.lineWidth = 4;
        ctx.strokeRect(110, 620, 860, 230);

        ctx.fillStyle = '#E11D2E';
        ctx.font = 'bold 28px Inter, sans-serif';
        ctx.fillText(cardMode === 'SUB' ? '▼ PLAYER OUT' : '⇄ PLAYER B', 160, 685);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 900 54px Kanit, sans-serif';
        ctx.fillText(playerOut?.fullName.toUpperCase() || '', 160, 755);

        ctx.fillStyle = '#A1A1AA';
        ctx.font = '26px Inter, sans-serif';
        ctx.fillText(`Performance Score: ${playerOut?.stats.perfScore.toFixed(1)} PTS`, 160, 808);
      }

      // Footer
      ctx.textAlign = 'center';
      ctx.fillStyle = '#A1A1AA';
      ctx.font = 'bold 24px Inter, sans-serif';
      ctx.fillText('PLAY  ·  COMPETE  ·  UNITE', 540, 975);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `DU-${cardMode}-Card-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Matchday card exported as high-res PNG!');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display font-black italic uppercase text-3xl">
          SUB / SWAP <span className="text-[#E11D2E]">CARD GENERATOR</span>
        </h1>
        <p className="text-sm text-zinc-400">Create official DAREDEVILS UNITED matchday substitution, swap, and POTW graphics.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 du-card p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Card Template</label>
            <div className="grid grid-cols-3 gap-2">
              {['SUB', 'SWAP', 'POTW'].map(m => (
                <button
                  key={m}
                  onClick={() => setCardMode(m)}
                  className={`py-2 rounded-lg text-xs font-bold border ${
                    cardMode === m ? 'bg-[#E11D2E] border-[#E11D2E] text-white' : 'bg-[#151518] border-zinc-700 text-zinc-300'
                  }`}
                >
                  {m} Card
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Match Header Tag</label>
            <input
              type="text"
              value={matchLabel}
              onChange={(e) => setMatchLabel(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            />
          </div>

          {cardMode === 'SUB' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Match Minute</label>
              <input
                type="text"
                value={minuteMark}
                onChange={(e) => setMinuteMark(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              {cardMode === 'POTW' ? 'Featured Player' : cardMode === 'SUB' ? 'Player IN' : 'Player A'}
            </label>
            <select
              value={playerInId}
              onChange={(e) => setPlayerInId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            >
              {approvedPlayers.map(p => (
                <option key={p.id} value={p.id}>{p.fullName} ({p.stats.perfScore.toFixed(1)} PTS)</option>
              ))}
            </select>
          </div>

          {cardMode !== 'POTW' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                {cardMode === 'SUB' ? 'Player OUT' : 'Player B'}
              </label>
              <select
                value={playerOutId}
                onChange={(e) => setPlayerOutId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              >
                {approvedPlayers.map(p => (
                  <option key={p.id} value={p.id}>{p.fullName} ({p.stats.perfScore.toFixed(1)} PTS)</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleExportPNG}
            disabled={exporting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E11D2E] to-[#9F111E] hover:from-[#ff2437] hover:to-[#b81322] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E11D2E]/30"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'Rendering PNG...' : 'Export Card as PNG'}</span>
          </button>
        </div>

        {/* Live Card Preview */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-[460px] aspect-square rounded-2xl border-2 border-[#E11D2E] bg-gradient-to-br from-[#23090D] via-[#09090B] to-[#1D070A] p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <ClubCrestSVG className="w-10 h-11" idSuffix="cardprev" />
                <span className="font-display font-black italic text-2xl tracking-tight text-white">
                  DAREDEVILS <span className="text-[#E11D2E]">UNITED</span>
                </span>
              </div>
              <div className="text-xs font-bold tracking-widest text-[#E11D2E] mt-1">{matchLabel}</div>
              <div className="inline-block mt-3 px-4 py-1 rounded bg-[#E11D2E] font-display font-black italic text-sm uppercase tracking-wider">
                {cardMode === 'SUB' ? `SUBSTITUTION · ${minuteMark}` : cardMode === 'SWAP' ? 'TACTICAL SWAP' : 'PLAYER OF THE WEEK'}
              </div>
            </div>

            {cardMode === 'POTW' ? (
              <div className="my-auto p-5 rounded-xl bg-[#141418]/90 border border-amber-400/50 text-center space-y-2">
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-amber-400">
                  <PlayerAvatarSVG seed={playerIn?.avatarSeed || 0} />
                </div>
                <div className="text-xs font-bold text-amber-400">RANK #{playerIn?.rank || 1}</div>
                <div className="font-display font-black italic text-2xl uppercase">{playerIn?.fullName}</div>
                <div className="font-display font-black italic text-3xl text-[#E11D2E]">{playerIn?.stats.perfScore.toFixed(1)} PTS</div>
              </div>
            ) : (
              <div className="space-y-3 my-auto">
                {/* IN */}
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-500/50 flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-lg overflow-hidden border border-emerald-400 shrink-0">
                    <PlayerAvatarSVG seed={playerIn?.avatarSeed || 0} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-emerald-400 uppercase">
                      {cardMode === 'SUB' ? '▲ PLAYER IN' : '⇄ PLAYER A'}
                    </div>
                    <div className="font-display font-black italic text-xl uppercase text-white">{playerIn?.fullName}</div>
                    <div className="text-xs text-zinc-300">{playerIn?.stats.perfScore.toFixed(1)} PTS</div>
                  </div>
                </div>

                {/* OUT */}
                <div className="p-3.5 rounded-xl bg-[#2B0D11]/60 border border-[#E11D2E]/60 flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#E11D2E] shrink-0">
                    <PlayerAvatarSVG seed={playerOut?.avatarSeed || 1} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-[#E11D2E] uppercase">
                      {cardMode === 'SUB' ? '▼ PLAYER OUT' : '⇄ PLAYER B'}
                    </div>
                    <div className="font-display font-black italic text-xl uppercase text-white">{playerOut?.fullName}</div>
                    <div className="text-xs text-zinc-300">{playerOut?.stats.perfScore.toFixed(1)} PTS</div>
                  </div>
                </div>
              </div>
            )}

            <div className="text-center text-[11px] font-bold tracking-[0.25em] text-zinc-400">
              PLAY · COMPETE · UNITE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 12. HALL OF FAME (SECTION 9)
// ============================================================================

function HallOfFamePage() {
  const { hofEntries, rankedLeaderboard, navigate } = useContext(AppContext);
  const [catFilter, setCatFilter] = useState('All');
  const [search, setSearch] = useState('');

  const categories = ['All', 'Tournament Champions', 'Player of the Week', 'Club Legends', 'Special Awards'];
  const filtered = hofEntries.filter(e =>
    (catFilter === 'All' || e.category === catFilter) &&
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            HALL OF <span className="text-[#E11D2E]">FAME</span>
          </h1>
          <p className="text-sm text-zinc-400">Club legends, tournament champions, POTW archive, and all-time club records.</p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search honoree..."
          className="px-3.5 py-2 rounded-lg bg-[#121215] border border-[#2A1316] text-sm text-white w-64"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCatFilter(c)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              catFilter === c ? 'bg-[#E11D2E] text-white' : 'bg-[#121215] text-zinc-300 border border-[#2A1316]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {rankedLeaderboard.slice(0, 3).map((p, idx) => (
          <div key={p.id} className="du-card p-5 flex items-center gap-4 border-amber-500/30">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400 shrink-0">
              <PlayerAvatarSVG seed={p.avatarSeed} />
            </div>
            <div>
              <span className="text-xs font-black text-amber-400 uppercase">Podium #{idx + 1}</span>
              <h3 className="font-bold text-lg text-white">{p.fullName}</h3>
              <div className="text-xs text-zinc-400">{p.stats.perfScore.toFixed(1)} PTS · {p.stats.wins} Wins</div>
            </div>
          </div>
        ))}
      </div>

      {/* Entries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {filtered.map(entry => (
          <div key={entry.id} className="du-card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded bg-[#E11D2E]/20 border border-[#E11D2E]/40 text-[#E11D2E] text-[10px] font-bold uppercase">
                  {entry.category}
                </span>
                <span className="text-xs text-zinc-500">{entry.date}</span>
              </div>
              <h3 className="font-display font-extrabold italic uppercase text-lg text-white">{entry.title}</h3>
              <button
                onClick={() => navigate('/player-profile', { playerId: entry.playerId })}
                className="text-sm font-bold text-amber-400 hover:underline mt-1 block"
              >
                {entry.name}
              </button>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{entry.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center gap-1.5 text-xs text-amber-300 font-semibold">
              <Award className="w-4 h-4" />
              <span>{entry.badge}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 13. NOTIFICATION CENTER (SECTION 10)
// ============================================================================

function NotificationCenterPage() {
  const { routeParams, notifications, setNotifications, navigate } = useContext(AppContext);
  const [tab, setTab] = useState(routeParams.tab || 'All');

  const tabs = ['All', 'Unread', 'Announcements', 'Matches', 'Tournaments', 'Rankings', 'System'];
  const filtered = notifications.filter(n => {
    if (tab === 'All') return true;
    if (tab === 'Unread') return !n.read;
    return n.category === tab;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            NOTIFICATION <span className="text-[#E11D2E]">CENTER</span>
          </h1>
          <p className="text-sm text-zinc-400">Club announcements, match review updates, and ranking alerts.</p>
        </div>

        <button
          onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
          className="px-3.5 py-2 rounded-lg bg-[#151518] hover:bg-[#E11D2E] border border-[#2A1316] text-xs font-semibold text-white transition-colors"
        >
          Mark All Read
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              tab === t ? 'bg-[#E11D2E] text-white' : 'bg-[#121215] text-zinc-300 border border-[#2A1316]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map(n => (
            <div
              key={n.id}
              className={`du-card p-4 flex items-start justify-between gap-4 ${!n.read ? 'border-[#E11D2E]/60' : ''}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {n.urgent && <span className="px-2 py-0.5 rounded bg-[#E11D2E] text-white text-[10px] font-bold">URGENT</span>}
                  <span className="text-[11px] uppercase font-bold text-zinc-400">{n.category}</span>
                  <span className="text-[11px] text-zinc-500">· {n.time}</span>
                </div>
                <h3 className="font-bold text-base text-white">{n.title}</h3>
                <p className="text-xs text-zinc-300">{n.text}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));
                    navigate(n.link || '/');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-[#E11D2E] text-xs font-semibold text-white"
                >
                  Open
                </button>
                <button
                  onClick={() => setNotifications(prev => prev.filter(item => item.id !== n.id))}
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-[#E11D2E]"
                  aria-label="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="du-card p-8 text-center text-sm text-zinc-400">No notifications in this category.</div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 14. RULES & ABOUT US & PRIVACY NOTICE (SECTIONS 11, 12 & 17)
// ============================================================================

function RulesPage() {
  const { rulesSections, siteSettings } = useContext(AppContext);
  const [query, setQuery] = useState('');

  const filtered = rulesSections.filter(s =>
    s.title.toLowerCase().includes(query.toLowerCase()) ||
    s.content.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            CLUB <span className="text-[#E11D2E]">RULES & REGULATIONS</span>
          </h1>
          <p className="text-xs text-zinc-400">
            Version {siteSettings.rulesVersion} · Last updated: {siteSettings.rulesUpdated}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rules..."
            className="px-3 py-2 rounded-lg bg-[#121215] border border-[#2A1316] text-xs text-white"
          />
          <button
            onClick={() => window.print()}
            className="px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-xs font-semibold flex items-center gap-1.5 hover:border-[#E11D2E]"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Sticky Table of Contents */}
        <aside className="md:col-span-4 du-card p-4 h-fit md:sticky md:top-20 space-y-1.5">
          <div className="text-xs font-bold uppercase text-[#E11D2E] mb-2">Table of Contents</div>
          {rulesSections.map(sec => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="block text-xs text-zinc-300 hover:text-white py-1 px-2 rounded hover:bg-white/5"
            >
              {sec.title}
            </a>
          ))}
        </aside>

        {/* Content */}
        <div className="md:col-span-8 space-y-4">
          {filtered.map(sec => (
            <section key={sec.id} id={sec.id} className="du-card p-5 scroll-mt-24">
              <h2 className="font-display font-extrabold italic uppercase text-lg text-white mb-2">{sec.title}</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">{sec.content}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function AboutUsPage() {
  const { siteSettings, setContactMessages, showToast } = useContext(AppContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (honeypot) return; // Bot honeypot
    if (!name || !email || !message) {
      showToast('Please complete all required fields.', 'error');
      return;
    }
    setContactMessages(prev => [{
      id: 'cm-' + Date.now(),
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      read: false
    }, ...prev]);
    setName(''); setEmail(''); setSubject(''); setMessage('');
    showToast('Message delivered to DAREDEVILS UNITED leadership inbox.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 space-y-8">
      <div className="du-card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
        <ClubCrestSVG className="w-28 h-32 shrink-0" idSuffix="about" />
        <div>
          <h1 className="font-display font-black italic uppercase text-3xl">
            ABOUT <span className="text-[#E11D2E]">DAREDEVILS UNITED</span>
          </h1>
          <p className="text-sm text-zinc-300 mt-3 leading-relaxed">{siteSettings.aboutPreview}</p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-400">
            <span>Motto: <strong className="text-white">Play · Compete · Unite</strong></span>
            <span>·</span>
            <span>Contact: <strong className="text-[#E11D2E]">{siteSettings.contactEmail}</strong></span>
          </div>
        </div>
      </div>

      {/* Contact Form */}
      <div className="du-card p-6">
        <h2 className="font-display font-extrabold italic uppercase text-xl mb-1">Contact Leadership</h2>
        <p className="text-xs text-zinc-400 mb-5">Challenge DAREDEVILS UNITED to a clan war or ask a question.</p>

        <form onSubmit={handleContactSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Honeypot field hidden from human users */}
          <input type="text" value={honeypot} onChange={e => setHoneypot(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Your Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Inter-Club Friendly Challenge"
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Message *</label>
            <textarea
              rows="4"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
            />
          </div>
          <div className="md:col-span-2">
            <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-sm font-bold text-white inline-flex items-center gap-2">
              <Send className="w-4 h-4" /> Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PrivacyNoticePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-6 py-8">
      <div className="du-card p-6 space-y-4">
        <h1 className="font-display font-black italic uppercase text-2xl">
          PRIVACY <span className="text-[#E11D2E]">NOTICE</span>
        </h1>
        <p className="text-sm text-zinc-300 leading-relaxed">
          DAREDEVILS UNITED collects only the information required to operate competitive eFootball club rankings, match verification, and tournament brackets. Email addresses are never exposed on public endpoints. Players may control visibility of their Facebook URL and eFootball ID or request account deletion from their Player Dashboard.
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// 15. LOGIN, SIGN UP & PLAYER DASHBOARD (SECTION 13)
// ============================================================================

function AuthPage({ mode }) {
  const { players, setPlayers, setCurrentUserId, navigate, showToast, siteSettings } = useContext(AppContext);
  const [fullName, setFullName] = useState('');
  const [efootballId, setEfootballId] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [bio, setBio] = useState('');
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState('p1');

  const handleLogin = (e) => {
    e.preventDefault();
    setCurrentUserId(selectedAccount);
    const p = players.find(item => item.id === selectedAccount);
    showToast(`Welcome back, ${p?.fullName || 'Player'}!`);
    navigate('/');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    if (!acceptedRules) {
      showToast('You must accept the Club Rules to register.', 'error');
      return;
    }
    const newPlayer = {
      id: 'p-' + Date.now(),
      fullName,
      efootballId,
      facebookUrl,
      bio: bio || 'DAREDEVILS UNITED player.',
      status: 'pending',
      role: 'Player',
      registeredAt: new Date().toISOString(),
      avatarSeed: Math.floor(Math.random() * 4),
      isDemo: false,
      privacy: { showFacebook: true, showEfootballId: true },
      manualStats: { matches: 0, wins: 0, losses: 0, draws: 0, score: 0, points: 0 },
      badges: ['New Recruit'],
      history: []
    };
    setPlayers(prev => [...prev, newPlayer]);
    setCurrentUserId(newPlayer.id);
    showToast('Registration submitted! Status is Pending until Admin approval.');
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="du-card p-6 space-y-5">
        <div className="text-center">
          <ClubCrestSVG className="w-14 h-16 mx-auto mb-2" idSuffix="auth" />
          <h1 className="font-display font-black italic uppercase text-2xl">
            {mode === 'login' ? 'MEMBER LOGIN' : 'JOIN DAREDEVILS UNITED'}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {mode === 'login' ? 'Access your player dashboard, match submissions, and notifications.' : 'Create your player profile to compete in ranked ladders and tournaments.'}
          </p>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Select Demo Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              >
                {players.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} — ({p.role} · {p.status.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-sm font-bold text-white">
              Sign In
            </button>
            <div className="text-center text-xs text-zinc-400">
              Don’t have an account?{' '}
              <button type="button" onClick={() => navigate('/signup')} className="text-[#E11D2E] font-semibold hover:underline">
                Sign Up
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Tanvir Ahmed"
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">eFootball Game User ID *</label>
              <input
                type="text"
                required
                value={efootballId}
                onChange={(e) => setEfootballId(e.target.value)}
                placeholder="e.g., DU-884-210"
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Facebook Profile URL *</label>
              <input
                type="url"
                required
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/username"
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Short Bio (Optional)</label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Preferred playstyle & formation"
                className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
              />
            </div>
            <label className="flex items-start gap-2 text-xs text-zinc-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptedRules}
                onChange={(e) => setAcceptedRules(e.target.checked)}
                className="mt-0.5 accent-[#E11D2E]"
              />
              <span>
                I accept the <button type="button" onClick={() => navigate('/rules')} className="text-[#E11D2E] underline">Club Rules ({siteSettings.rulesVersion})</button>.
              </span>
            </label>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-sm font-bold text-white">
              Create Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function PlayerDashboardPage() {
  const { currentUser, computedPlayers, setPlayers, playerMatches, navigate, showToast, setConfirmModal } = useContext(AppContext);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-zinc-400">Please sign in to view your Player Dashboard.</p>
        <button onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-lg bg-[#E11D2E] text-sm font-bold">
          Login
        </button>
      </div>
    );
  }

  const me = computedPlayers.find(p => p.id === currentUser.id) || currentUser;
  const mySubmissions = playerMatches.filter(m => m.submittedBy === me.id || m.playerAId === me.id || m.playerBId === me.id);

  const togglePrivacy = (field) => {
    setPlayers(prev => prev.map(p => p.id === me.id ? {
      ...p,
      privacy: { ...p.privacy, [field]: !p.privacy[field] }
    } : p));
    showToast('Privacy preferences updated.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-6 py-8 space-y-6">
      {/* Status Banner */}
      {me.status === 'pending' && (
        <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-3 text-amber-200 text-xs">
          <Clock className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <strong>Account Pending Approval:</strong> An Admin will verify your eFootball ID shortly. You will appear on the public roster and be able to submit matches once approved.
          </div>
        </div>
      )}

      <div className="du-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#E11D2E]">
            <PlayerAvatarSVG seed={me.avatarSeed} />
          </div>
          <div>
            <h1 className="font-display font-black italic uppercase text-2xl">{me.fullName}</h1>
            <div className="text-xs text-zinc-400">
              Role: <strong className="text-white">{me.role}</strong> · Status: <strong className="uppercase text-[#E11D2E]">{me.status}</strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/matches', { tab: 'submit' })}
            className="px-4 py-2 rounded-lg bg-[#E11D2E] text-xs font-bold text-white"
          >
            + Submit Match
          </button>
          <button
            onClick={() => setConfirmModal({
              title: 'Request Account Deletion',
              message: 'Are you sure you want to submit an account deletion request? Match history will be anonymized per club integrity rules.',
              confirmLabel: 'Submit Request',
              onConfirm: () => showToast('Account deletion request logged for Super Admin review.')
            })}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-300 hover:border-[#E11D2E]"
          >
            Delete Account
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="du-card p-5 space-y-3">
          <h2 className="font-display font-extrabold italic uppercase text-lg">Privacy Toggles</h2>
          <label className="flex items-center justify-between p-3 rounded-lg bg-[#141417] text-xs cursor-pointer">
            <span>Show eFootball Game ID publicly</span>
            <input
              type="checkbox"
              checked={me.privacy.showEfootballId}
              onChange={() => togglePrivacy('showEfootballId')}
              className="accent-[#E11D2E]"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-lg bg-[#141417] text-xs cursor-pointer">
            <span>Show Facebook Profile link publicly</span>
            <input
              type="checkbox"
              checked={me.privacy.showFacebook}
              onChange={() => togglePrivacy('showFacebook')}
              className="accent-[#E11D2E]"
            />
          </label>
        </div>

        <div className="du-card p-5 space-y-3">
          <h2 className="font-display font-extrabold italic uppercase text-lg">My Match Submissions</h2>
          {mySubmissions.length > 0 ? (
            mySubmissions.map(m => (
              <div key={m.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#141417] text-xs">
                <span>vs {m.playerBName} ({m.scoreA}–{m.scoreB})</span>
                <span className="uppercase font-bold text-[#E11D2E]">{m.status}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-zinc-500">No match submissions yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 16. FULL ADMIN PANEL (SECTION 14 — ALL 14 MODULES)
// ============================================================================

function AdminPanelPage() {
  const {
    isAdmin, navigate, players, setPlayers, playerMatches, setPlayerMatches,
    clubFixtures, setClubFixtures, tournaments, setTournaments,
    announcements, setAnnouncements, siteSettings, setSiteSettings,
    rankingConfig, setRankingConfig, contactMessages, setContactMessages,
    auditLog, addAudit, removeAllDemoData,
    supabaseConfig, setSupabaseConfig, cloudStatus, pullFromCloud, pushSnapshotToCloud,
    showToast, setConfirmModal
  } = useContext(AppContext);

  const [module, setModule] = useState('dashboard');
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnUrgent, setNewAnnUrgent] = useState(false);
  const [newOppName, setNewOppName] = useState('');
  const [newDuScore, setNewDuScore] = useState(2);
  const [newOppScore, setNewOppScore] = useState(0);

  // Security Gate: Block non-admins
  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-[#E11D2E] mx-auto" />
        <h1 className="font-display font-black italic uppercase text-2xl">ACCESS DENIED</h1>
        <p className="text-sm text-zinc-400">
          The Admin Panel is restricted to verified Admins and Super Admins.
        </p>
        <button onClick={() => navigate('/')} className="px-5 py-2.5 rounded-lg bg-[#E11D2E] text-xs font-bold">
          Return Home
        </button>
      </div>
    );
  }

  const pendingPlayers = players.filter(p => p.status === 'pending');
  const pendingMatches = playerMatches.filter(m => m.status === 'pending');

  const handleApprovePlayer = (pId) => {
    setPlayers(prev => prev.map(p => p.id === pId ? { ...p, status: 'approved' } : p));
    addAudit(`Approved player registration (${pId})`);
    showToast('Player approved and added to active roster.');
  };

  const handleReviewMatch = (mId, status) => {
    setPlayerMatches(prev => prev.map(m => m.id === mId ? {
      ...m,
      status,
      reviewedBy: 'Admin',
      reviewNote: status === 'approved' ? 'Verified by Admin' : 'Rejected by Admin'
    } : m));
    addAudit(`Match ${mId} marked as ${status}`, 'Stats & leaderboard updated');
    showToast(`Match ${status}! Leaderboard and Home stats updated live.`);
  };

  const handleAddClubFixture = (e) => {
    e.preventDefault();
    if (!newOppName) return;
    const res = Number(newDuScore) > Number(newOppScore) ? 'Win' : Number(newDuScore) === Number(newOppScore) ? 'Draw' : 'Loss';
    setClubFixtures(prev => [{
      id: 'cf-' + Date.now(),
      opponentName: newOppName,
      opponentLogoVariant: 4,
      duScore: Number(newDuScore),
      oppScore: Number(newOppScore),
      playedAt: new Date().toISOString(),
      status: 'completed',
      result: res,
      isDemo: false,
    }, ...prev]);
    addAudit(`Added club result vs ${newOppName} (${newDuScore}-${newOppScore})`);
    setNewOppName('');
    showToast('Club match result published to Home page.');
  };

  const handleAddAnnouncement = (e) => {
    e.preventDefault();
    if (!newAnnTitle) return;
    setAnnouncements(prev => [{
      id: 'a-' + Date.now(),
      title: newAnnTitle,
      description: newAnnTitle,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      urgent: newAnnUrgent,
      pinned: newAnnUrgent,
      popup: false,
      link: '/notifications',
      isDemo: false
    }, ...prev]);
    addAudit(`Published announcement: ${newAnnTitle}`);
    setNewAnnTitle('');
    setNewAnnUrgent(false);
    showToast('Announcement published.');
  };

  const exportCSV = (filename, rows) => {
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    showToast(`Exported ${filename}`);
  };

  const modules = [
    { id: 'dashboard', label: '1. Dashboard', icon: BarChart3 },
    { id: 'players', label: `2. Players (${pendingPlayers.length})`, icon: Users },
    { id: 'matches', label: `3. Match Review (${pendingMatches.length})`, icon: Gamepad2 },
    { id: 'fixtures', label: '4. Club Fixtures', icon: Shield },
    { id: 'potw', label: '5. Player of the Week', icon: Star },
    { id: 'announcements', label: '6. Announcements', icon: Megaphone },
    { id: 'ranking', label: '7. Ranking Settings', icon: Sliders },
    { id: 'inbox', label: `8. Contact Inbox (${contactMessages.length})`, icon: Mail },
    { id: 'settings', label: '9. Site Settings & Demo', icon: Settings },
    { id: 'cloud', label: '10. Cloud DB (Supabase)', icon: Database },
    { id: 'audit', label: '11. Audit Log & CSV', icon: FileText },
  ];

  return (
    <div className="max-w-[1536px] mx-auto px-4 lg:px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Admin Left Sidebar */}
        <aside className="lg:w-64 shrink-0 du-card p-3 h-fit space-y-1">
          <div className="px-3 py-2 text-xs font-black italic uppercase tracking-wider text-[#E11D2E] border-b border-zinc-800 mb-2">
            ADMIN CONTROL CENTER
          </div>
          {modules.map(m => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => setModule(m.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors ${
                  module === m.id ? 'bg-[#E11D2E] text-white' : 'text-zinc-300 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Admin Workspace */}
        <div className="flex-1 space-y-6">
          {module === 'dashboard' && (
            <div className="space-y-5">
              <h1 className="font-display font-black italic uppercase text-2xl">ADMIN DASHBOARD</h1>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="du-card p-4">
                  <div className="text-xs text-zinc-400">Approved Players</div>
                  <div className="font-display font-black text-3xl text-white mt-1">
                    {players.filter(p => p.status === 'approved').length}
                  </div>
                </div>
                <div className="du-card p-4 border-amber-500/40">
                  <div className="text-xs text-amber-300">Pending Approvals</div>
                  <div className="font-display font-black text-3xl text-amber-400 mt-1">{pendingPlayers.length}</div>
                </div>
                <div className="du-card p-4 border-[#E11D2E]/50">
                  <div className="text-xs text-[#E11D2E]">Pending Match Reviews</div>
                  <div className="font-display font-black text-3xl text-white mt-1">{pendingMatches.length}</div>
                </div>
                <div className="du-card p-4">
                  <div className="text-xs text-zinc-400">Active Tournaments</div>
                  <div className="font-display font-black text-3xl text-emerald-400 mt-1">{tournaments.length}</div>
                </div>
              </div>

              <div className="du-card p-5">
                <h2 className="font-display font-bold italic uppercase text-base mb-3">Recent Audit Activity</h2>
                <div className="space-y-2 text-xs">
                  {auditLog.slice(0, 5).map(a => (
                    <div key={a.id} className="flex items-center justify-between p-2.5 rounded bg-[#141417]">
                      <span><strong className="text-[#E11D2E]">{a.who}:</strong> {a.action}</span>
                      <span className="text-zinc-500">{a.when}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {module === 'players' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Player Approvals & Role Assignment</h2>
              <div className="space-y-2.5">
                {players.map(p => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#141417] border border-zinc-800">
                    <div>
                      <div className="font-bold text-sm text-white">{p.fullName} <span className="text-xs text-zinc-400 font-mono">({p.efootballId})</span></div>
                      <div className="text-xs text-zinc-400">Status: <strong className="uppercase text-amber-400">{p.status}</strong> · Role: {p.role}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.status === 'pending' && (
                        <button
                          onClick={() => handleApprovePlayer(p.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                        >
                          Approve
                        </button>
                      )}
                      <select
                        value={p.role}
                        onChange={(e) => {
                          const newRole = e.target.value;
                          setPlayers(prev => prev.map(item => item.id === p.id ? { ...item, role: newRole } : item));
                          addAudit(`Changed role of ${p.fullName} to ${newRole}`);
                          showToast(`Updated role for ${p.fullName}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white"
                      >
                        <option value="Player">Player</option>
                        <option value="Match Manager">Match Manager</option>
                        <option value="Admin">Admin</option>
                        <option value="Super Admin">Super Admin</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {module === 'matches' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Match Review Queue</h2>
              <p className="text-xs text-zinc-400">Approving a pending match immediately recalculates player stats, leaderboard rankings, and Home stat tiles.</p>
              <div className="space-y-3">
                {playerMatches.map(m => {
                  const pA = players.find(p => p.id === m.playerAId);
                  return (
                    <div key={m.id} className="p-4 rounded-xl bg-[#141417] border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {pA?.fullName} <span className="text-[#E11D2E] font-display font-black mx-1">{m.scoreA} – {m.scoreB}</span> {m.playerBName}
                        </div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          Hash: <span className="font-mono">{m.screenshotHash}</span> · Status: <strong className="uppercase">{m.status}</strong>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {m.status !== 'approved' && (
                          <button
                            onClick={() => handleReviewMatch(m.id, 'approved')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                          >
                            Approve
                          </button>
                        )}
                        {m.status !== 'rejected' && (
                          <button
                            onClick={() => handleReviewMatch(m.id, 'rejected')}
                            className="px-3 py-1.5 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-xs font-bold text-white"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {module === 'fixtures' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Add Club Fixture Result</h2>
              <form onSubmit={handleAddClubFixture} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  value={newOppName}
                  onChange={e => setNewOppName(e.target.value)}
                  placeholder="Opponent Club Name"
                  className="px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-xs text-white"
                />
                <input
                  type="number"
                  min="0"
                  value={newDuScore}
                  onChange={e => setNewDuScore(e.target.value)}
                  placeholder="DU Score"
                  className="px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-xs text-white"
                />
                <input
                  type="number"
                  min="0"
                  value={newOppScore}
                  onChange={e => setNewOppScore(e.target.value)}
                  placeholder="Opponent Score"
                  className="px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-xs text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#E11D2E] text-xs font-bold text-white">
                  Publish Fixture
                </button>
              </form>
            </div>
          )}

          {module === 'potw' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Player of the Week Selector</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Featured Player</label>
                  <select
                    value={siteSettings.potw.playerId}
                    onChange={(e) => {
                      setSiteSettings(prev => ({ ...prev, potw: { ...prev.potw, playerId: e.target.value } }));
                      addAudit(`Updated Player of the Week to ${e.target.value}`);
                      showToast('Player of the Week updated on Home page!');
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                  >
                    {players.filter(p => p.status === 'approved').map(p => (
                      <option key={p.id} value={p.id}>{p.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Highlight Tagline</label>
                  <input
                    type="text"
                    value={siteSettings.potw.highlight}
                    onChange={(e) => setSiteSettings(prev => ({ ...prev, potw: { ...prev.potw, highlight: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-sm text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {module === 'announcements' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Create Announcement</h2>
              <form onSubmit={handleAddAnnouncement} className="flex flex-wrap gap-3">
                <input
                  type="text"
                  required
                  value={newAnnTitle}
                  onChange={e => setNewAnnTitle(e.target.value)}
                  placeholder="Announcement headline..."
                  className="flex-1 min-w-[220px] px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-xs text-white"
                />
                <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                  <input type="checkbox" checked={newAnnUrgent} onChange={e => setNewAnnUrgent(e.target.checked)} className="accent-[#E11D2E]" />
                  <span>URGENT Tag</span>
                </label>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#E11D2E] text-xs font-bold text-white">
                  Publish
                </button>
              </form>
            </div>
          )}

          {module === 'ranking' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Ranking & Performance Engine Settings (Section 15)</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Win Points</label>
                  <input
                    type="number"
                    value={rankingConfig.pointsWin}
                    onChange={e => setRankingConfig(prev => ({ ...prev, pointsWin: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Draw Points</label>
                  <input
                    type="number"
                    value={rankingConfig.pointsDraw}
                    onChange={e => setRankingConfig(prev => ({ ...prev, pointsDraw: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Min Matches to Rank</label>
                  <input
                    type="number"
                    value={rankingConfig.minMatchesRanked}
                    onChange={e => setRankingConfig(prev => ({ ...prev, minMatchesRanked: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {module === 'inbox' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Contact Inbox</h2>
              {contactMessages.length > 0 ? (
                <div className="space-y-2.5 text-xs">
                  {contactMessages.map(msg => (
                    <div key={msg.id} className="p-3.5 rounded-xl bg-[#141417] border border-zinc-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{msg.subject} — <span className="text-[#E11D2E]">{msg.name}</span></span>
                        <span className="text-zinc-500">{msg.date}</span>
                      </div>
                      <p className="text-zinc-300">{msg.message}</p>
                      <div className="flex items-center justify-between pt-1 text-zinc-400">
                        <span>{msg.email}</span>
                        <button
                          onClick={() => setContactMessages(prev => prev.filter(m => m.id !== msg.id))}
                          className="text-[#E11D2E] hover:underline"
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400">No messages in inbox.</p>
              )}
            </div>
          )}

          {module === 'settings' && (
            <div className="du-card p-5 space-y-4">
              <h2 className="font-display font-black italic uppercase text-xl">Site Settings & Demo Data</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={siteSettings.contactEmail}
                    onChange={e => setSiteSettings(prev => ({ ...prev, contactEmail: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Verified Club Ranking</label>
                  <input
                    type="text"
                    value={siteSettings.clubRankingVerified}
                    onChange={e => setSiteSettings(prev => ({ ...prev, clubRankingVerified: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={siteSettings.roundedStats}
                  onChange={e => setSiteSettings(prev => ({ ...prev, roundedStats: e.target.checked }))}
                  className="accent-[#E11D2E]"
                />
                <span>Show rounded stat counters (e.g. 245+) when demo data is active</span>
              </label>
              <div className="pt-3 border-t border-zinc-800">
                <button
                  onClick={() => setConfirmModal({
                    title: 'Remove All Demo Data',
                    message: 'This will remove all seeded demo players, fixtures, matches, tournaments, and announcements.',
                    confirmLabel: 'Remove Demo Data',
                    onConfirm: removeAllDemoData
                  })}
                  className="px-4 py-2 rounded-lg bg-[#8E0B14] hover:bg-[#E11D2E] text-xs font-bold text-white"
                >
                  Remove all demo data
                </button>
              </div>
            </div>
          )}

          {module === 'cloud' && (
            <div className="du-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-black italic uppercase text-xl">Supabase Online Database Sync</h2>
                  <p className="text-xs text-zinc-400">Connect a free Supabase project so players, matches, and posts persist across devices.</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#151518] border border-[#E11D2E]/40 text-xs font-semibold text-[#E11D2E]">
                  {cloudStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-zinc-400 mb-1">Supabase Project URL</label>
                  <input
                    type="url"
                    value={supabaseConfig.url}
                    onChange={e => setSupabaseConfig(prev => ({ ...prev, url: e.target.value }))}
                    placeholder="https://xxxx.supabase.co"
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Supabase Anon (Public) Key</label>
                  <input
                    type="password"
                    value={supabaseConfig.anonKey}
                    onChange={e => setSupabaseConfig(prev => ({ ...prev, anonKey: e.target.value }))}
                    placeholder="eyJhbGciOi..."
                    className="w-full px-3 py-2 rounded-lg bg-[#151518] border border-zinc-700 text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={supabaseConfig.enabled}
                  onChange={e => setSupabaseConfig(prev => ({ ...prev, enabled: e.target.checked }))}
                  className="accent-[#E11D2E]"
                />
                <span>Enable Live Cloud Sync with Supabase</span>
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => pushSnapshotToCloud(supabaseConfig)}
                  className="px-4 py-2 rounded-lg bg-[#E11D2E] hover:bg-[#c81625] text-xs font-bold text-white"
                >
                  Sync Data to Cloud Now
                </button>
                <button
                  onClick={() => pullFromCloud(supabaseConfig)}
                  className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white"
                >
                  Pull Latest from Cloud
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#111114] border border-zinc-800 text-xs space-y-2">
                <div className="font-bold text-white">Supabase SQL Schema (Run once in Supabase SQL Editor):</div>
                <pre className="text-[11px] text-zinc-300 overflow-x-auto p-3 rounded bg-black/60 border border-zinc-900">{`create table if not exists public.players (
  id text primary key,
  "fullName" text,
  "efootballId" text,
  status text,
  role text,
  "manualStats" jsonb,
  "avatarSeed" int,
  "isDemo" boolean default false
);
create table if not exists public.announcements (
  id text primary key,
  title text,
  description text,
  date text,
  urgent boolean,
  pinned boolean,
  "isDemo" boolean default false
);
create table if not exists public.club_fixtures (
  id text primary key,
  "opponentName" text,
  "duScore" int,
  "oppScore" int,
  "playedAt" text,
  status text,
  result text,
  "isDemo" boolean default false
);`}</pre>
              </div>
            </div>
          )}

          {module === 'audit' && (
            <div className="du-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-black italic uppercase text-xl">Append-Only Audit Log & CSV Exports</h2>
                <button
                  onClick={() => exportCSV('daredevils-players.csv', [
                    ['Name', 'eFootball ID', 'Role', 'Status'],
                    ...players.map(p => [p.fullName, p.efootballId, p.role, p.status])
                  ])}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-[#E11D2E] text-xs font-bold"
                >
                  Export Players CSV
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {auditLog.map(entry => (
                  <div key={entry.id} className="p-3 rounded-lg bg-[#141417] border border-zinc-800 flex justify-between">
                    <div>
                      <span className="font-bold text-[#E11D2E]">{entry.who}</span> — <span className="text-white">{entry.action}</span>
                    </div>
                    <span className="text-zinc-500">{entry.when}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}