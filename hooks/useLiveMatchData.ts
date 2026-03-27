import { useState, useEffect, useRef } from 'react';
import { LiveMatchData } from '../types';
import { fetchLiveMatchData } from '../services/geminiService';

/**
 * Hook to manage live match data via Gemini polling.
 */
export const useLiveMatchData = (matchQuery: string, isLiveContext: boolean) => {
  const [liveData, setLiveData] = useState<LiveMatchData>({
    status: 'SCHEDULED',
    minute: 0,
    homeScore: 0,
    awayScore: 0,
    hasUpdates: false
  });
  const [loading, setLoading] = useState(false);
  const errorCountRef = useRef(0);

  const fetchData = async () => {
    if (!matchQuery) return;
    // Stop polling if we've had too many consecutive errors
    if (errorCountRef.current >= 3) return;

    setLoading(true);
    try {
      const data = await fetchLiveMatchData(matchQuery);
      setLiveData(data);
      errorCountRef.current = 0; // Reset error count on success
    } catch (error) {
      console.error("Failed to fetch live data", error);
      errorCountRef.current += 1;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLiveContext || !matchQuery) return;

    fetchData(); // Initial fetch

    // Poll every 5 minutes (300 seconds) to reduce "refreshing" feeling
    const intervalId = setInterval(fetchData, 300000);

    return () => clearInterval(intervalId);
  }, [matchQuery, isLiveContext]);

  return { ...liveData, loading, refresh: fetchData };
};
