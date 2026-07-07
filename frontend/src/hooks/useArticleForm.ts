import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import type { Article, ContentBlock } from '../types';

const emptyBlock = (): ContentBlock => ({ type: 'text', value: '', caption: '', order: 0 });

const emptyArticle = (): Article => ({
  _id: '',
  title: '',
  slug: '',
  summary: '',
  category: '',
  tags: [],
  coverImage: '',
  status: 'draft',
  contentBlocks: [emptyBlock()],
});

const parseTags = (value: string) =>
  value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

export const useArticleForm = (editMode = false) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<Article>(emptyArticle());
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(editMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editMode || !id) return;
    api
      .get(`/articles/${id}`)
      .then(({ data }) => {
        setForm({
          ...emptyArticle(),
          ...data.article,
          contentBlocks: data.article.contentBlocks?.length ? data.article.contentBlocks : [emptyBlock()],
        });
        setTagInput((data.article.tags || []).join(', '));
      })
      .catch((loadError) => setError(loadError?.response?.data?.message || 'Unable to load article'))
      .finally(() => setLoading(false));
  }, [editMode, id]);

  const updateBlock = (index: number, patch: Partial<ContentBlock>) => {
    setForm((current) => ({
      ...current,
      contentBlocks: current.contentBlocks.map((block, position) => (position === index ? { ...block, ...patch } : block)),
    }));
  };

  const addBlock = () =>
    setForm((current) => ({
      ...current,
      contentBlocks: [...current.contentBlocks, { ...emptyBlock(), order: current.contentBlocks.length }],
    }));

  const removeBlock = (index: number) =>
    setForm((current) => ({
      ...current,
      contentBlocks: current.contentBlocks.filter((_, position) => position !== index),
    }));

  const setFileForBlock = async (index: number, file?: File | null) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    updateBlock(index, { value: dataUrl });
  };

  const submit = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title,
        summary: form.summary,
        category: form.category,
        tags: parseTags(tagInput),
        coverImage: form.coverImage,
        status: form.status,
        contentBlocks: form.contentBlocks,
      };

      if (editMode && id) {
        await api.put(`/articles/${id}`, payload);
      } else {
        await api.post('/articles', payload);
      }

      navigate('/articles');
    } catch (submitError: any) {
      setError(submitError?.response?.data?.message || 'Unable to save article');
    } finally {
      setSaving(false);
    }
  };

  return {
    id,
    form,
    setForm,
    tagInput,
    setTagInput,
    loading,
    saving,
    error,
    updateBlock,
    addBlock,
    removeBlock,
    setFileForBlock,
    submit,
  };
};

