
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Toast, { ToastType } from './components/Toast';
import Skeleton from './components/Skeleton';
import MatchForm from './components/MatchForm';
import AnalysisDisplay from './components/AnalysisDisplay';
import CouponDisplay from './components/CouponDisplay';
import HistoryDisplay from './components/HistoryDisplay';
import SpecialMarketsDisplay from './components/SpecialMarketsDisplay';
import BetSlipAnalysisForm from './components/BetSlipAnalysisForm';
import BetSlipAnalysisDisplay from './components/BetSlipAnalysisDisplay';
import UpcomingMatchesDisplay from './components/UpcomingMatchesDisplay';
import TeamStatsDisplay from './components/TeamStatsDisplay';
import { MatchInput, AnalysisData, CouponData, HistoryItem, HistoryItemType, BetSlipItem, BetSlipAnalysis, TeamStats } from './types';
import { generateAnalysis, generateMegaCoupon, generateSpecialCoupon, generateEuropeCoupon, generateHighOddsCoupon, generateShotsAndCornersCoupon, fetchTopMatches, analyzeBetSlip, fetchMatchesByDivision, fetchTeamStats, generateGoalsCoupon } from './services/geminiService';
import { Search, Ticket, AlertCircle, Clock, Zap, Globe, FileText, Calendar, Target, Home, LayoutGrid, BarChart2 } from 'lucide-react';

type ViewMode = 'analysis' | 'coupon' | 'history' | 'special' | 'europe' | 'highOdds' | 'betSlip' | 'upcoming' | 'shotsAndCorners' | 'teamStats';

const STORAGE_KEY = 'probet_history';

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [dateMode, setDateMode] = useState<'today' | 'tomorrow'>('today');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Toast State
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const showToast = (message: string, type: ToastType = 'error') => {
    setToast({ message, type });
  };
  
  // History State
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  // Analysis State
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Matches State (Global to avoid refetching)
  const [matches, setMatches] = useState<string[]>([]);
  const [divisionMatches, setDivisionMatches] = useState<{name: string, matches: string[]}[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState<string | null>(null);

  // Coupon State
  const [couponData, setCouponData] = useState<CouponData | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  // Special Coupon State
  const [specialData, setSpecialData] = useState<CouponData | null>(null);
  const [specialLoading, setSpecialLoading] = useState(false);
  const [specialError, setSpecialError] = useState<string | null>(null);

  // Europe Coupon State
  const [europeData, setEuropeData] = useState<CouponData | null>(null);
  const [europeLoading, setEuropeLoading] = useState(false);
  const [europeError, setEuropeError] = useState<string | null>(null);

  // High Odds Coupon State
  const [highOddsData, setHighOddsData] = useState<CouponData | null>(null);
  const [highOddsLoading, setHighOddsLoading] = useState(false);
  const [highOddsError, setHighOddsError] = useState<string | null>(null);

  // Shots and Corners Coupon State
  const [shotsAndCornersData, setShotsAndCornersData] = useState<CouponData | null>(null);
  const [shotsAndCornersLoading, setShotsAndCornersLoading] = useState(false);
  const [shotsAndCornersError, setShotsAndCornersError] = useState<string | null>(null);

  // Bet Slip Analysis State
  const [betSlipData, setBetSlipData] = useState<BetSlipAnalysis | null>(null);
  const [betSlipLoading, setBetSlipLoading] = useState(false);

  // Goals Coupon State
  const [goalsData, setGoalsData] = useState<CouponData | null>(null);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [goalsError, setGoalsError] = useState<string | null>(null);

  // Team Stats State
  const [teamStatsData, setTeamStatsData] = useState<TeamStats | null>(null);
  const [teamStatsLoading, setTeamStatsLoading] = useState(false);
  const [teamStatsError, setTeamStatsError] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      handleAnalyze({ query: searchTerm });
      setSearchTerm('');
    }
  };

  // Persist history to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historyItems));
  }, [historyItems]);

  // Load Matches when dateMode changes
  useEffect(() => {
    loadMatches();
    // Reset data when date changes to force regeneration
    setCouponData(null);
    setSpecialData(null);
    setEuropeData(null);
    setHighOddsData(null);
    setShotsAndCornersData(null);
    setCouponError(null);
    setSpecialError(null);
    setEuropeError(null);
    setHighOddsError(null);
    setShotsAndCornersError(null);
    setGoalsError(null);
  }, [dateMode]);

  const loadMatches = async () => {
    setMatchesLoading(true);
    setMatchesError(null);
    try {
      const [fetchedMatches, fetchedDivisions] = await Promise.all([
        fetchTopMatches(dateMode),
        fetchMatchesByDivision(dateMode)
      ]);
      setMatches(fetchedMatches);
      setDivisionMatches(fetchedDivisions);
    } catch (err: any) {
      console.error("Failed to load matches", err);
      const errorMsg = formatErrorMessage(err);
      setMatchesError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setMatchesLoading(false);
    }
  };

  const handleForceRefreshMatches = async () => {
     setMatchesLoading(true);
     setMatchesError(null);
     try {
       const [fetchedMatches, fetchedDivisions] = await Promise.all([
         fetchTopMatches(dateMode),
         fetchMatchesByDivision(dateMode)
       ]);
       setMatches(fetchedMatches);
       setDivisionMatches(fetchedDivisions);
       showToast("Matchs rafraîchis avec succès", "success");
     } catch (err: any) {
       console.error("Failed to refresh matches", err);
       const errorMsg = formatErrorMessage(err);
       setMatchesError(errorMsg);
       showToast(errorMsg, 'error');
     } finally {
       setMatchesLoading(false);
     }
  };

  const handleGenerateHighOdds = async () => {
    if (highOddsData || highOddsLoading) return;
    setHighOddsLoading(true);
    setHighOddsError(null);
    try {
      const result = await generateHighOddsCoupon(dateMode);
      setHighOddsData(result);
      addToHistory('highOdds', result);
    } catch (err: any) {
      console.error(err);
      const errorMsg = formatErrorMessage(err);
      setHighOddsError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setHighOddsLoading(false);
    }
  };

  const handleGenerateShotsAndCorners = async () => {
    if (shotsAndCornersData || shotsAndCornersLoading) return;
    setShotsAndCornersLoading(true);
    setShotsAndCornersError(null);
    try {
      const result = await generateShotsAndCornersCoupon(dateMode);
      setShotsAndCornersData(result);
      addToHistory('shotsAndCorners', result);
    } catch (err: any) {
      console.error(err);
      const errorMsg = formatErrorMessage(err);
      setShotsAndCornersError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setShotsAndCornersLoading(false);
    }
  };

  const handleGenerateGoalsCoupon = async () => {
    if (goalsData || goalsLoading) return;
    setGoalsLoading(true);
    setGoalsError(null);
    try {
      const result = await generateGoalsCoupon(dateMode);
      setGoalsData(result);
      addToHistory('goalsCoupon', result);
    } catch (err: any) {
      console.error(err);
      const errorMsg = formatErrorMessage(err);
      setGoalsError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setGoalsLoading(false);
    }
  };


  const handleAnalyzeBetSlip = async (bets: BetSlipItem[]) => {
    setBetSlipLoading(true);
    setBetSlipData(null);
    try {
      const result = await analyzeBetSlip(bets);
      setBetSlipData(result);
      addToHistory('betSlip', result);
    } catch (err: any) {
      console.error(err);
      showToast(formatErrorMessage(err), 'error');
    } finally {
      setBetSlipLoading(false);
    }
  };

  const handleAnalyzeTeam = async (teamQuery: string) => {
    setTeamStatsLoading(true);
    setTeamStatsError(null);
    setTeamStatsData(null);
    navigate('/team-stats');
    try {
      const result = await fetchTeamStats(teamQuery);
      setTeamStatsData(result);
      addToHistory('teamStats', result);
    } catch (err: any) {
      const errorMsg = formatErrorMessage(err);
      setTeamStatsError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setTeamStatsLoading(false);
    }
  };

  const addToHistory = (type: HistoryItemType, data: AnalysisData | CouponData | BetSlipAnalysis | TeamStats) => {
    const id = crypto.randomUUID();
    const timestamp = Date.now();
    let title = '';
    let subtitle = '';

    if (type === 'analysis') {
      const d = data as AnalysisData;
      title = `${d.teamASummary.name} vs ${d.teamBSummary.name}`;
      subtitle = d.prediction?.score || 'Analyse statistique';
    } else if (type === 'coupon') {
      const d = data as CouponData;
      title = d.title || 'Ticket Multi-Matchs';
      subtitle = `Cote: ${d.totalOdds.toFixed(2)} - ${d.bets.length} sélections`;
    } else if (type === 'europe') {
      const d = data as CouponData;
      title = "Ticket Spécial Europe";
      subtitle = `Ligue 1/PL/Liga - ${d.bets.length} sélections`;
    } else if (type === 'highOdds') {
      const d = data as CouponData;
      title = "Ticket COTE 1000+";
      subtitle = `Cote: ${d.totalOdds.toFixed(2)} - Audacieux`;
    } else if (type === 'betSlip') {
      const d = data as BetSlipAnalysis;
      title = "Analyse Ticket";
      subtitle = `${d.items.length} sélections - Note: ${d.rating}/10`;
    } else if (type === 'shotsAndCorners') {
      const d = data as CouponData;
      title = "Ticket Tirs & Corners";
      subtitle = `Cote: ${d.totalOdds.toFixed(2)} - ${d.bets.length} sélections`;
    } else if (type === 'goalsCoupon') {
      const d = data as CouponData;
      title = "Ticket Spécial Buts";
      subtitle = `BTTS / Under / Team Goals - ${d.bets.length} sélections`;
    } else if (type === 'teamStats') {
      const d = data as TeamStats;
      title = `Stats: ${d.teamName}`;
      subtitle = `${d.league} - ${d.avgGoals.toFixed(2)} buts/match`;
    } else {
      const d = data as CouponData;
      title = "Ticket Stats Avancées";
      subtitle = `Corners/Tirs/BTTS - ${d.bets.length} sélections`;
    }

    const newItem: HistoryItem = { id, type, timestamp, title, subtitle, data };
    setHistoryItems(prev => [newItem, ...prev].slice(0, 50));
  };

  const formatErrorMessage = (err: any) => {
    const msg = err.message || String(err);
    if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('limit')) {
      return "Quota dépassé (Limite de l'API). Veuillez patienter quelques minutes avant de réessayer.";
    }
    if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch') || msg.toLowerCase().includes('failed to fetch')) {
      return "Erreur réseau. Veuillez vérifier votre connexion internet et réessayer.";
    }
    if (msg.toLowerCase().includes('api_key') || msg.toLowerCase().includes('key not found')) {
      return "Clé API manquante ou invalide. Veuillez configurer votre clé dans les paramètres.";
    }
    return "Une erreur inattendue est survenue. Veuillez réessayer.";
  };

  const handleAnalyze = async (input: MatchInput) => {
    setAnalysisLoading(true);
    setAnalysisError(null);
    setAnalysisData(null);
    navigate('/analysis');
    try {
      const result = await generateAnalysis(input, dateMode);
      setAnalysisData(result);
      addToHistory('analysis', result);
    } catch (err: any) {
      const errorMsg = formatErrorMessage(err);
      setAnalysisError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleGenerateCoupon = async () => {
    if (couponData) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const result = await generateMegaCoupon(dateMode);
      setCouponData(result);
      addToHistory('coupon', result);
    } catch (err: any) {
      const errorMsg = formatErrorMessage(err);
      setCouponError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setCouponLoading(false);
    }
  }

  const handleGenerateSpecial = async () => {
    if (specialData || specialLoading) return;
    setSpecialLoading(true);
    setSpecialError(null);
    try {
      const result = await generateSpecialCoupon(dateMode);
      setSpecialData(result);
      addToHistory('special', result);
    } catch (err: any) {
      console.error(err);
      const errorMsg = formatErrorMessage(err);
      setSpecialError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setSpecialLoading(false);
    }
  };

  const handleGenerateEurope = async () => {
    if (europeData || europeLoading) return;
    setEuropeLoading(true);
    setEuropeError(null);
    try {
      const result = await generateEuropeCoupon(dateMode);
      setEuropeData(result);
      addToHistory('europe', result);
    } catch (err: any) {
      console.error(err);
      const errorMsg = formatErrorMessage(err);
      setEuropeError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setEuropeLoading(false);
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    if (item.type === 'analysis') {
      setAnalysisData(item.data as AnalysisData);
      navigate('/analysis');
    } else if (item.type === 'coupon') {
      setCouponData(item.data as CouponData);
      navigate('/coupon');
    } else if (item.type === 'europe') {
      setEuropeData(item.data as CouponData);
      navigate('/europe');
    } else if (item.type === 'highOdds') {
      setHighOddsData(item.data as CouponData);
      navigate('/high-odds');
    } else if (item.type === 'betSlip') {
      setBetSlipData(item.data as BetSlipAnalysis);
      navigate('/bet-slip');
    } else if (item.type === 'shotsAndCorners') {
      setShotsAndCornersData(item.data as CouponData);
      navigate('/shots-and-corners');
    } else if (item.type === 'goalsCoupon') {
      setGoalsData(item.data as CouponData);
      navigate('/goals-coupon');
    } else if (item.type === 'teamStats') {
      setTeamStatsData(item.data as TeamStats);
      navigate('/team-stats');
    } else {
      setSpecialData(item.data as CouponData);
      navigate('/special');
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistoryItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistoryItems([]);
    showToast("Historique vidé", "success");
  };

  useEffect(() => {
    const path = location.pathname;
    if (path === '/coupon' && !couponData && !couponLoading && !couponError) {
        handleGenerateCoupon();
    }
    if (path === '/special' && !specialData && !specialLoading && !specialError) {
        handleGenerateSpecial();
    }
    if (path === '/europe' && !europeData && !europeLoading && !europeError) {
        handleGenerateEurope();
    }
    if (path === '/high-odds' && !highOddsData && !highOddsLoading && !highOddsError) {
        handleGenerateHighOdds();
    }
    if (path === '/shots-and-corners' && !shotsAndCornersData && !shotsAndCornersLoading && !shotsAndCornersError) {
        handleGenerateShotsAndCorners();
    }
    if (path === '/goals-coupon' && !goalsData && !goalsLoading && !goalsError) {
        handleGenerateGoalsCoupon();
    }
  }, [location.pathname, couponData, specialData, europeData, highOddsData, shotsAndCornersData, goalsData, couponLoading, specialLoading, europeLoading, highOddsLoading, shotsAndCornersLoading, goalsLoading, couponError, specialError, europeError, highOddsError, shotsAndCornersError, goalsError]);

  return (
    <div className="min-h-screen bg-[#0a0e17] text-[#e0e0ff] font-sans flex flex-col">
      {/* Header */}
      <header className="py-5 px-[5%] bg-gradient-to-b from-[#0f1626] to-[#0a0e17] border-b border-[#1a2340] sticky top-0 z-50 backdrop-blur-md bg-[#0a0e17]/80">
        <div className="w-full max-w-7xl mx-auto flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-4">
            <Link to="/analysis" className="flex items-center gap-2 text-[#a5b8ff] hover:text-white transition-colors">
              <Zap className="text-[#5a7aff]" size={24} />
              <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-[#c3d7ff] to-[#a5b8ff] text-transparent bg-clip-text">
                PROBET AI
              </h1>
            </Link>

            <form onSubmit={handleSearchSubmit} className="hidden md:flex relative w-full max-w-md mx-8">
              <input
                type="text"
                placeholder="Rechercher un match (ex: Real vs Barca)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1a2340] border border-[#a5b8ff]/20 rounded-full py-2 px-10 text-sm focus:outline-none focus:border-[#a5b8ff]/50 transition-all"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a5b8ff]/50" size={16} />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#5a7aff] text-white p-1 rounded-full hover:bg-[#4a6aff] transition-colors">
                <Zap size={14} />
              </button>
            </form>

            <div className="bg-[#1a2340] p-1 rounded-full flex items-center border border-slate-700/50">
              <button 
                onClick={() => setDateMode('today')}
                className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${dateMode === 'today' ? 'bg-[#5a7aff] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Aujourd'hui
              </button>
              <button 
                onClick={() => setDateMode('tomorrow')}
                className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${dateMode === 'tomorrow' ? 'bg-[#5a7aff] text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Demain
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit} className="md:hidden relative w-full mb-4">
            <input
              type="text"
              placeholder="Rechercher un match..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#1a2340] border border-[#a5b8ff]/20 rounded-full py-2 px-10 text-sm focus:outline-none focus:border-[#a5b8ff]/50 transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a5b8ff]/50" size={16} />
          </form>
          
          {/* Navigation Tabs */}
          <nav className="flex justify-start md:justify-center gap-2 md:gap-4 w-full overflow-x-auto pb-2 scrollbar-none">
            <Link 
              to="/analysis"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/analysis' ? 'bg-[#5a7aff] text-white shadow-[0_0_20px_rgba(90,122,255,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Search size={14} /> Analyse
            </Link>
            <Link 
              to="/team-stats"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/team-stats' ? 'bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <BarChart2 size={14} /> Stats Équipe
            </Link>
            <Link 
              to="/upcoming"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/upcoming' ? 'bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Calendar size={14} /> Matchs
            </Link>
            <Link 
              to="/coupon"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/coupon' ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Ticket size={14} /> Combo Safe
            </Link>
            <Link 
              to="/special"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/special' ? 'bg-gradient-to-r from-pink-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(219,39,119,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Zap size={14} /> Stats Niche
            </Link>
            <Link 
              to="/goals-coupon"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/goals-coupon' ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Target size={14} /> Spécial Buts
            </Link>
            <Link 
              to="/shots-and-corners"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/shots-and-corners' ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-[0_0_20px_rgba(249,115,22,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Target size={14} /> Tirs & Corners
            </Link>
            <Link 
              to="/europe"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/europe' ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Globe size={14} /> Europe
            </Link>
            <Link 
              to="/high-odds"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/high-odds' ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(192,38,211,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Zap size={14} /> Mega Combo 1000+
            </Link>
            <Link 
              to="/bet-slip"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/bet-slip' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <FileText size={14} /> Analyse Ticket
            </Link>
            <Link 
              to="/history"
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-[11px] md:text-xs transition-all duration-300 shrink-0 ${location.pathname === '/history' ? 'bg-slate-600 text-white shadow-[0_0_20px_rgba(71,85,105,0.4)]' : 'bg-[#1a2340] text-slate-400 hover:bg-[#252f55]'}`}
            >
              <Clock size={14} /> Historique
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center p-4 md:p-8">
        <AnimatePresence mode="wait">
          <Routes location={location}>
            <Route path="/" element={<Navigate to="/analysis" replace />} />
            
            <Route path="/analysis" element={
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                {analysisLoading ? (
                  <div className="w-full max-w-4xl mx-auto space-y-6">
                    <Skeleton className="h-48 w-full rounded-2xl" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Skeleton className="h-64 w-full rounded-2xl" />
                      <Skeleton className="h-64 w-full rounded-2xl" />
                    </div>
                  </div>
                ) : analysisData ? (
                  <div className="w-full">
                    <div className="max-w-7xl mx-auto mb-6 flex justify-between items-center px-4">
                        <button onClick={() => setAnalysisData(null)} className="flex items-center gap-2 text-[#6b7aa3] hover:text-white transition-colors font-semibold">
                          <AlertCircle size={18} /> Nouvelle Recherche
                        </button>
                    </div>
                    <AnalysisDisplay data={analysisData} />
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center justify-center mt-8">
                      <p className="text-[#a0a8c0] mb-8 text-center max-w-md">Recherchez n'importe quel match pour obtenir des statistiques détaillées, des xG et des prédictions IA.</p>
                      <MatchForm 
                        onAnalyze={handleAnalyze} 
                        onAnalyzeTeam={handleAnalyzeTeam}
                        isLoading={analysisLoading}
                        suggestions={matches}
                        isFetchingSuggestions={matchesLoading}
                        onRefreshSuggestions={handleForceRefreshMatches}
                      />

                      {/* Mega Combo Quick Access */}
                      <div className="mt-10 flex flex-col items-center">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigate('/high-odds')}
                          className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-purple-600 rounded-2xl font-black text-white uppercase tracking-widest shadow-[0_0_30px_rgba(192,38,211,0.4)] hover:shadow-[0_0_50px_rgba(192,38,211,0.6)] transition-all flex items-center gap-3"
                        >
                          <Zap className="text-yellow-300 group-hover:animate-bounce" size={24} />
                          Générer le Mega Combo 1000+
                          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full animate-pulse">NOUVEAU</div>
                        </motion.button>
                        <p className="mt-4 text-xs text-slate-500 font-medium italic">Marchés audacieux & cotes de valeur pour aujourd'hui</p>
                      </div>
                      
                      {/* Divisions List */}
                      {divisionMatches.length > 0 && (
                        <div className="w-full max-w-6xl mt-12 px-4">
                          <div className="flex items-center gap-3 mb-8">
                            <LayoutGrid className="text-[#5a7aff]" size={20} />
                            <h2 className="text-lg font-bold uppercase tracking-widest text-white">Matchs par Division</h2>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {divisionMatches.map((division, idx) => (
                              <div key={idx} className="bg-[#1a2340]/40 border border-[#2a3560]/50 rounded-2xl p-5 backdrop-blur-sm">
                                <h3 className="text-xs font-black text-[#5a7aff] uppercase tracking-wider mb-4 pb-2 border-b border-[#2a3560]/50">
                                  {division.name}
                                </h3>
                                <div className="space-y-2">
                                  {division.matches.length > 0 ? (
                                    division.matches.map((match, mIdx) => (
                                      <button
                                        key={mIdx}
                                        onClick={() => handleAnalyze({ query: match })}
                                        className="w-full text-left p-2 rounded-lg hover:bg-[#5a7aff]/10 text-[11px] font-medium text-slate-300 hover:text-white transition-all truncate"
                                      >
                                        {match}
                                      </button>
                                    ))
                                  ) : (
                                    <p className="text-[10px] text-slate-500 italic">Aucun match prévu</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {(analysisError || matchesError) && (
                        <div className="mt-6 p-4 bg-red-900/30 border border-red-500/30 text-red-200 rounded-lg max-w-md text-center backdrop-blur-sm flex items-center gap-3">
                          <AlertCircle className="text-red-500 shrink-0" size={20} />
                          <span className="text-sm">{analysisError || matchesError}</span>
                        </div>
                      )}
                  </div>
                )}
              </motion.div>
            } />

            <Route path="/team-stats" element={
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                {teamStatsLoading ? (
                  <div className="w-full max-w-4xl mx-auto space-y-6">
                    <Skeleton className="h-48 w-full rounded-[2rem]" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <Skeleton className="h-32 w-full rounded-2xl" count={4} />
                    </div>
                    <Skeleton className="h-40 w-full rounded-2xl" />
                  </div>
                ) : teamStatsData ? (
                  <div className="w-full">
                    <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center px-4">
                        <button onClick={() => setTeamStatsData(null)} className="flex items-center gap-2 text-[#6b7aa3] hover:text-white transition-colors font-semibold">
                          <AlertCircle size={18} /> Nouvelle Recherche
                        </button>
                    </div>
                    <TeamStatsDisplay data={teamStatsData} />
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center justify-center mt-8">
                      <p className="text-[#a0a8c0] mb-8 text-center max-w-md">Obtenez les moyennes de tirs, buts, corners et tirs cadrés pour n'importe quelle équipe.</p>
                      <MatchForm 
                        onAnalyze={handleAnalyze} 
                        onAnalyzeTeam={handleAnalyzeTeam}
                        isLoading={teamStatsLoading}
                        suggestions={matches}
                        isFetchingSuggestions={matchesLoading}
                        onRefreshSuggestions={handleForceRefreshMatches}
                      />
                  </div>
                )}
              </motion.div>
            } />

            <Route path="/upcoming" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
                <UpcomingMatchesDisplay 
                  matches={matches}
                  isLoading={matchesLoading}
                  onRefresh={handleForceRefreshMatches}
                  dateMode={dateMode}
                  error={matchesError}
                  onAnalyze={(query) => handleAnalyze({ query })}
                />
              </motion.div>
            } />

            <Route path="/coupon" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {couponLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                  </div>
                ) : couponData ? (
                  <CouponDisplay data={couponData} />
                ) : couponError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{couponError}</p>
                    <button onClick={handleGenerateCoupon} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/special" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {specialLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Skeleton className="h-40 w-full rounded-xl" />
                      <Skeleton className="h-40 w-full rounded-xl" />
                      <Skeleton className="h-40 w-full rounded-xl" />
                    </div>
                  </div>
                ) : specialData ? (
                  <SpecialMarketsDisplay data={specialData} />
                ) : specialError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{specialError}</p>
                    <button onClick={handleGenerateSpecial} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/shots-and-corners" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {shotsAndCornersLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                  </div>
                ) : shotsAndCornersData ? (
                  <CouponDisplay data={shotsAndCornersData} />
                ) : shotsAndCornersError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{shotsAndCornersError}</p>
                    <button onClick={handleGenerateShotsAndCorners} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/goals-coupon" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {goalsLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                  </div>
                ) : goalsData ? (
                  <CouponDisplay data={goalsData} />
                ) : goalsError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{goalsError}</p>
                    <button onClick={handleGenerateGoalsCoupon} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/europe" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {europeLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                  </div>
                ) : europeData ? (
                  <CouponDisplay data={europeData} />
                ) : europeError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{europeError}</p>
                    <button onClick={handleGenerateEurope} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/high-odds" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {highOddsLoading ? (
                  <div className="w-full max-w-4xl space-y-4">
                    <Skeleton className="h-12 w-48 mx-auto rounded-full" />
                    <Skeleton className="h-64 w-full rounded-2xl" />
                  </div>
                ) : highOddsData ? (
                  <CouponDisplay data={highOddsData} />
                ) : highOddsError ? (
                  <div className="mt-10 p-6 bg-red-900/20 border border-red-500/30 rounded-2xl text-center">
                    <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                    <p className="text-red-200">{highOddsError}</p>
                    <button onClick={handleGenerateHighOdds} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors">Réessayer</button>
                  </div>
                ) : null}
              </motion.div>
            } />

            <Route path="/bet-slip" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full flex flex-col items-center">
                {betSlipLoading ? (
                  <div className="w-full max-w-4xl space-y-6">
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <Skeleton className="h-32 w-full rounded-2xl" />
                  </div>
                ) : betSlipData ? (
                  <div className="w-full">
                    <div className="max-w-7xl mx-auto mb-6 flex justify-between items-center px-4">
                        <button onClick={() => setBetSlipData(null)} className="flex items-center gap-2 text-[#6b7aa3] hover:text-white transition-colors font-semibold">
                          <AlertCircle size={18} /> Nouvelle Analyse
                        </button>
                    </div>
                    <BetSlipAnalysisDisplay data={betSlipData} />
                  </div>
                ) : (
                  <BetSlipAnalysisForm onAnalyze={handleAnalyzeBetSlip} isLoading={betSlipLoading} />
                )}
              </motion.div>
            } />

            <Route path="/history" element={
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full">
                <HistoryDisplay 
                  items={historyItems}
                  onSelectItem={handleSelectHistoryItem}
                  onDeleteItem={handleDeleteHistoryItem}
                  onClearAll={handleClearHistory}
                />
              </motion.div>
            } />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
