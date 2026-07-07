import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import type { Highlight, ReadEvent } from '../types';

export const useProfile = () => {
  const { user, refreshUser } = useAuth();
  const [tracking, setTracking] = useState<ReadEvent[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get('/tracking/mine'), api.get('/highlights/mine'), refreshUser()])
      .then(([trackingRes, highlightsRes]) => {
        setTracking(trackingRes.data.events);
        setHighlights(highlightsRes.data.highlights);
      })
      .finally(() => setLoading(false));
  }, [refreshUser, user?.id]);

  return { user, tracking, highlights, loading };
};
