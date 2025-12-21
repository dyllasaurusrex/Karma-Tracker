import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface User {
  id: string;
  username: string;
  avatarUrl?: string;
}

export interface KarmaRecord {
  id: number;
  userId: string;
  timestamp: Date;
  value: number;
}

// API calls
async function fetchCurrentUser(): Promise<User | null> {
  const response = await fetch('/api/auth/me', {
    credentials: 'include',
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error('Failed to fetch user');
  }
  return response.json();
}

async function registerUser(username: string, password: string): Promise<User> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
    credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Registration failed');
  }
  return data;
}

async function loginUser(username: string, password: string): Promise<User> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
    credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }
  return data;
}

async function logoutUser(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Logout failed');
  }
}

async function updateUserAvatar(avatarUrl: string): Promise<void> {
  const response = await fetch('/api/user/avatar', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ avatarUrl }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to update avatar');
  }
}

async function fetchKarmaRecords(): Promise<KarmaRecord[]> {
  const response = await fetch('/api/karma/records', {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to fetch karma records');
  }
  return response.json();
}

async function fetchTodayKarma(): Promise<number> {
  const response = await fetch('/api/karma/today', {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to fetch today karma');
  }
  const data = await response.json();
  return data.count;
}

async function fetchTotalKarma(): Promise<number> {
  const response = await fetch('/api/karma/total', {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to fetch total karma');
  }
  const data = await response.json();
  return data.count;
}

async function addKarmaRecord(value: number): Promise<KarmaRecord> {
  const response = await fetch('/api/karma', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value, timestamp: new Date() }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error('Failed to add karma');
  }
  return response.json();
}

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: fetchCurrentUser,
    retry: false,
  });

  const registerMutation = useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      registerUser(username, password),
    onSuccess: (data) => {
      queryClient.setQueryData(['currentUser'], data);
      queryClient.invalidateQueries({ queryKey: ['todayKarma'] });
      queryClient.invalidateQueries({ queryKey: ['totalKarma'] });
      queryClient.invalidateQueries({ queryKey: ['karmaRecords'] });
      toast.success(`Welcome, ${data.username}`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const loginMutation = useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      loginUser(username, password),
    onSuccess: (data) => {
      queryClient.setQueryData(['currentUser'], data);
      queryClient.invalidateQueries({ queryKey: ['todayKarma'] });
      queryClient.invalidateQueries({ queryKey: ['totalKarma'] });
      queryClient.invalidateQueries({ queryKey: ['karmaRecords'] });
      toast.success(`Welcome back, ${data.username}`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.setQueryData(['currentUser'], null);
      queryClient.invalidateQueries({ queryKey: ['todayKarma'] });
      queryClient.invalidateQueries({ queryKey: ['totalKarma'] });
      queryClient.invalidateQueries({ queryKey: ['karmaRecords'] });
      toast.success('Logged out successfully');
    },
  });

  const updateAvatarMutation = useMutation({
    mutationFn: updateUserAvatar,
    onSuccess: (_, avatarUrl) => {
      queryClient.setQueryData(['currentUser'], (old: User | null) => 
        old ? { ...old, avatarUrl } : null
      );
      toast.success('Profile photo updated');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return {
    user: user || null,
    isLoading,
    register: (username: string, password: string) => {
      registerMutation.mutate({ username, password });
    },
    login: (username: string, password: string) => {
      loginMutation.mutate({ username, password });
    },
    logout: () => {
      logoutMutation.mutate();
    },
    updateAvatar: (url: string) => {
      updateAvatarMutation.mutate(url);
    },
  };
}

export function useKarma() {
  const queryClient = useQueryClient();
  const [prevTodayCount, setPrevTodayCount] = useState(0);

  const { data: records = [] } = useQuery({
    queryKey: ['karmaRecords'],
    queryFn: fetchKarmaRecords,
  });

  const { data: todayCount = 0 } = useQuery({
    queryKey: ['todayKarma'],
    queryFn: fetchTodayKarma,
  });

  const { data: totalCount = 0 } = useQuery({
    queryKey: ['totalKarma'],
    queryFn: fetchTotalKarma,
  });

  const addKarmaMutation = useMutation({
    mutationFn: addKarmaRecord,
    onSuccess: (_, value) => {
      queryClient.invalidateQueries({ queryKey: ['karmaRecords'] });
      queryClient.invalidateQueries({ queryKey: ['todayKarma'] });
      queryClient.invalidateQueries({ queryKey: ['totalKarma'] });

      // Show notifications based on today's count
      const newTodayCount = todayCount + value;
      if (newTodayCount === 5 && value > 0 && prevTodayCount < 5) {
        toast.success("Karma Flowing!", {
          description: "You've done 5 good deeds today. Keep it up!",
        });
      } else if (newTodayCount === -5 && value < 0 && prevTodayCount > -5) {
        toast.info("Rough Day?", {
          description: "Remember to breathe. Tomorrow is a new start.",
        });
      }
      setPrevTodayCount(newTodayCount);
    },
  });

  useEffect(() => {
    setPrevTodayCount(todayCount);
  }, [todayCount]);

  return {
    records,
    todayCount,
    totalCount,
    addKarma: (value: number) => {
      addKarmaMutation.mutate(value);
    },
  };
}
