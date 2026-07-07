import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

export const useDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    const endpoint = user.role === 'teacher' ? '/dashboard/teacher' : '/dashboard/student';
    setLoading(true);
    setError('');
    api
      .get(endpoint)
      .then(({ data: next }) => setData(next))
      .catch((dashboardError) => setError(dashboardError?.response?.data?.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, [user]);

  return { data, loading, error };
};

