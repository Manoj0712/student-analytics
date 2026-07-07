import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api';
import type { Article } from '../types';

export const useArticles = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/articles', { params: { q: query, category } });
      setArticles(data.articles);
    } catch (loadError: any) {
      setError(loadError?.response?.data?.message || 'Unable to load articles');
    } finally {
      setLoading(false);
    }
  }, [query, category]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const categories = useMemo(() => Array.from(new Set(articles.map((article) => article.category))), [articles]);

  const refresh = async () => {
    await loadArticles();
  };

  const publishArticle = async (articleId: string) => {
    await api.post(`/articles/${articleId}/publish`);
    await loadArticles();
  };

  const deleteArticle = async (articleId: string) => {
    await api.delete(`/articles/${articleId}`);
    await loadArticles();
  };

  return {
    articles,
    categories,
    loading,
    error,
    query,
    setQuery,
    category,
    setCategory,
    refresh,
    publishArticle,
    deleteArticle,
  };
};

