import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import type { Article } from '../types';

export const useArticleReader = (id?: string) => {
  const { user, refreshUser } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [note, setNote] = useState('');
  const timeSpent = useRef(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/articles/${id}`)
      .then(({ data }) => setArticle(data.article))
      .catch((loadError) => setError(loadError?.response?.data?.message || 'Unable to load article'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!article) return;

    api.post('/tracking/read', {
      articleId: article._id,
      timeSpentSeconds: 0,
      incrementView: true,
      completed: false,
    }).catch(() => undefined);

    const timer = setInterval(() => {
      timeSpent.current += 10;
      api.post('/tracking/read', {
        articleId: article._id,
        timeSpentSeconds: 10,
        incrementView: false,
        completed: false,
      }).catch(() => undefined);
    }, 10000);

    const onBeforeUnload = () => {
      api.post('/tracking/read', {
        articleId: article._id,
        timeSpentSeconds: 0,
        incrementView: false,
        completed: true,
      });
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', onBeforeUnload);
      api.post('/tracking/read', {
        articleId: article._id,
        timeSpentSeconds: 0,
        incrementView: false,
        completed: true,
      }).catch(() => undefined);
    };
  }, [article]);

  const saveHighlight = async () => {
    if (!article || !selectedText.trim()) return;
    await api.post('/highlights', {
      articleId: article._id,
      selectedText,
      note,
      color: '#fde68a',
    });
    setSelectedText('');
    setNote('');
    await refreshUser();
  };

  return {
    user,
    article,
    loading,
    error,
    selectedText,
    setSelectedText,
    note,
    setNote,
    saveHighlight,
  };
};
