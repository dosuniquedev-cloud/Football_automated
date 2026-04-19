import { create } from 'zustand';
import axios from 'axios';

export interface Match {
  id: string;
  api_id: number;
  home_team: string;
  away_team: string;
  kickoff_time: string;
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  home_score: number | null;
  away_score: number | null;
  competition: string;
}

export type FilterType = 'ALL' | 'LIVE' | 'UPCOMING' | 'FINISHED';
export type LeagueFilter = 'ALL' | string;

interface Toast { id: string; message: string; type: 'info' | 'success' | 'error'; }

interface MatchStore {
  upcomingMatches: Match[];
  liveMatches: Match[];
  finishedMatches: Match[];
  standings: any[];
  scorers: any[];
  watchlist: number[];
  favorites: { teams: number[]; leagues: number[] };
  news: any[];
  loading: boolean;
  activeFilter: FilterType;
  activeLeague: LeagueFilter;
  toasts: Toast[];
  fetchMatches: () => Promise<void>;
  fetchStandings: (leagueId: number) => Promise<void>;
  fetchScorers: (leagueId: number) => Promise<void>;
  fetchWatchlist: () => Promise<void>;
  fetchNews: () => Promise<void>;
  toggleWatchlist: (fixtureId: number, league?: string, teams?: string) => Promise<void>;
  toggleFavorite: (type: 'teams' | 'leagues', id: number) => void;
  shareMatch: (matchId: string, platform: string, matchName: string) => Promise<void>;
  setFilter: (f: FilterType) => void;
  setLeague: (l: LeagueFilter) => void;
  addToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
  removeToast: (id: string) => void;
}

const API = 'http://localhost:8001/api';

export const useMatchStore = create<MatchStore>((set, get) => ({
  upcomingMatches: [],
  liveMatches: [],
  finishedMatches: [],
  standings: [],
  scorers: [],
  watchlist: [],
  favorites: JSON.parse(localStorage.getItem('matchhub_favs') || '{"teams":[],"leagues":[]}'),
  news: [],
  loading: false,
  activeFilter: 'ALL',
  activeLeague: 'ALL',
  toasts: [],

  fetchMatches: async () => {
    set({ loading: true });
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

      const [up, live, fin] = await Promise.all([
        axios.get(`${API}/matches/upcoming`, { signal: controller.signal }),
        axios.get(`${API}/matches/live`, { signal: controller.signal }),
        axios.get(`${API}/matches/finished`, { signal: controller.signal }),
      ]);
      
      clearTimeout(timeoutId);

      set({
        upcomingMatches: up.data,
        liveMatches: live.data,
        finishedMatches: fin.data,
        loading: false,
      });
    } catch (err: any) {
      set({ loading: false });
      const msg = err.name === 'AbortError' ? 'Backend sync timed out' : 'Sync failed: Check network';
      get().addToast(msg, 'error');
    }
  },

  fetchStandings: async (leagueId) => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API}/standings/${leagueId}`);
      set({ standings: res.data, loading: false });
    } catch {
      set({ loading: false });
      get().addToast('Failed to fetch standings', 'error');
    }
  },

  fetchScorers: async (leagueId) => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API}/topscorers/${leagueId}`);
      set({ scorers: res.data, loading: false });
    } catch {
      set({ loading: false });
      get().addToast('Failed to fetch top scorers', 'error');
    }
  },

  fetchNews: async () => {
    try {
      const res = await axios.get(`${API}/news`);
      set({ news: res.data });
    } catch { /* Fail silently */ }
  },

  fetchWatchlist: async () => {
    try {
      const res = await axios.get(`${API}/watchlist`);
      set({ watchlist: res.data });
    } catch { /* Fail silently */ }
  },

  toggleWatchlist: async (fixtureId, league, teams) => {
    try {
      const res = await axios.post(`${API}/watchlist/toggle`, { fixture_id: fixtureId, league_name: league, teams });
      const { action } = res.data;
      set(s => ({
        watchlist: action === 'added' 
          ? [...s.watchlist, fixtureId] 
          : s.watchlist.filter(id => id !== fixtureId)
      }));
      get().addToast(action === 'added' ? '🔔 Alert set for this match!' : '🔕 Alert removed', 'success');
    } catch {
      get().addToast('Failed to update alerts', 'error');
    }
  },

  toggleFavorite: (type, id) => {
    const favs = { ...get().favorites };
    if (favs[type].includes(id)) {
      favs[type] = favs[type].filter(x => x !== id);
    } else {
      favs[type] = [...favs[type], id];
    }
    set({ favorites: favs });
    localStorage.setItem('matchhub_favs', JSON.stringify(favs));
    get().addToast(favs[type].includes(id) ? '⭐ Added to favorites' : 'Removed from favorites', 'info');
  },

  shareMatch: async (matchId, platform, matchName) => {
    try {
      await axios.post(`${API}/share`, { match_id: matchId, platform });
      get().addToast(`✅ Shared "${matchName}" to ${platform === 'whatsapp' ? 'WhatsApp' : 'Facebook'}!`, 'success');
    } catch {
      get().addToast('❌ Share failed. Try again.', 'error');
    }
  },

  setFilter: (f) => set({ activeFilter: f }),
  setLeague: (l) => set({ activeLeague: l }),

  addToast: (message, type = 'info') => {
    const id = crypto.randomUUID();
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 4000);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
