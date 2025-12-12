import { useState, useEffect } from 'react';
import { toast } from 'sonner';

// Simple mock user type
export interface User {
  username: string;
  isLoggedIn: boolean;
}

// Simple karma record
export interface KarmaRecord {
  id: string;
  timestamp: number;
  value: number; // +1 or -1
  note?: string;
}

const STORAGE_KEY_KARMA = 'karma_app_records';
const STORAGE_KEY_USER = 'karma_app_user';

export function useKarma() {
  const [records, setRecords] = useState<KarmaRecord[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  // Load initial data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY_KARMA);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRecords(parsed);
      } catch (e) {
        console.error("Failed to parse karma records", e);
      }
    }
  }, []);

  // Calculate derived state
  useEffect(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    const today = records.filter(r => r.timestamp >= startOfDay);
    const total = records.reduce((acc, curr) => acc + curr.value, 0);
    const todaySum = today.reduce((acc, curr) => acc + curr.value, 0);

    setTodayCount(todaySum);
    setTotalCount(total);
  }, [records]);

  const addKarma = (value: number) => {
    const newRecord: KarmaRecord = {
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      value
    };

    const newRecords = [...records, newRecord];
    setRecords(newRecords);
    localStorage.setItem(STORAGE_KEY_KARMA, JSON.stringify(newRecords));

    // Daily Notification Logic (Mock)
    // In a real app, this would be a push notification service.
    // Here we just toast if they hit a milestone for the day.
    const newTodayCount = todayCount + value;
    if (newTodayCount === 5 && value > 0) {
      toast.success("Karma Flowing!", {
        description: "You've done 5 good deeds today. Keep it up!",
      });
    } else if (newTodayCount === -5 && value < 0) {
      toast.info("Rough Day?", {
        description: "Remember to breathe. Tomorrow is a new start.",
      });
    }
  };

  const resetData = () => {
    setRecords([]);
    localStorage.removeItem(STORAGE_KEY_KARMA);
  };

  return {
    records,
    todayCount,
    totalCount,
    addKarma,
    resetData
  };
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY_USER);
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  const login = (username: string) => {
    const newUser = { username, isLoggedIn: true };
    setUser(newUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(newUser));
    toast.success(`Welcome back, ${username}`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY_USER);
    toast.success("Logged out successfully");
  };

  return { user, login, logout };
}
