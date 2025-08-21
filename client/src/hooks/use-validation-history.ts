import { useState, useEffect } from "react";
import { InsertValidationHistory } from "@shared/schema";

interface ValidationStats {
  filesValidated: number;
  errorsFound: number;
  warningsFound: number;
}

export function useValidationHistory() {
  const [history, setHistory] = useState<InsertValidationHistory[]>([]);
  const [stats, setStats] = useState<ValidationStats>({
    filesValidated: 0,
    errorsFound: 0,
    warningsFound: 0,
  });

  useEffect(() => {
    loadHistory();
    loadStats();
  }, []);

  const loadHistory = () => {
    const saved = localStorage.getItem('rips-validation-history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      } catch (error) {
        console.error('Error loading validation history:', error);
      }
    }
  };

  const loadStats = () => {
    const saved = localStorage.getItem('rips-stats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setStats(parsed);
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    }
  };

  const addToHistory = (item: InsertValidationHistory) => {
    const newHistory = [item, ...history].slice(0, 10); // Keep only last 10
    setHistory(newHistory);
    localStorage.setItem('rips-validation-history', JSON.stringify(newHistory));

    // Update stats
    const newStats = {
      filesValidated: stats.filesValidated + 1,
      errorsFound: stats.errorsFound + (item.errorCount || 0),
      warningsFound: stats.warningsFound + (item.warningCount || 0),
    };
    setStats(newStats);
    localStorage.setItem('rips-stats', JSON.stringify(newStats));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('rips-validation-history');
  };

  const resetStats = () => {
    const resetStats = {
      filesValidated: 0,
      errorsFound: 0,
      warningsFound: 0,
    };
    setStats(resetStats);
    localStorage.setItem('rips-stats', JSON.stringify(resetStats));
  };

  return {
    history,
    stats,
    addToHistory,
    clearHistory,
    resetStats,
  };
}
