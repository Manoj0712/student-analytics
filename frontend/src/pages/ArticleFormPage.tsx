import type { FormEvent } from 'react';
import { Card } from '../components/ui/Card';
import { FullPageMessage } from '../components/ui/StateViews';
import { useArticleForm } from '../hooks/useArticleForm';
import type { ContentBlock } from '../types';

export const ArticleFormPage = ({ editMode = false }: { editMode?: boolean }) => {
  const { form, setForm, tagInput, setTagInput, loading, saving, error, updateBlock, addBlock, removeBlock, setFileForBlock, submit } = useArticleForm(editMode);

  if (loading) return <FullPageMessage title="Loading article..." subtitle="Preparing editor." />;

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await submit();
  };

  return (
    <Card title={editMode ? 'Edit article' : 'New article'}>
      <form className="form article-form" onSubmit={onSubmit}>
        <div className="grid two">
          <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
          <label>Category<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required /></label>
        </div>
        <label>Summary<textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={4} required /></label>
        <div className="grid two">
          <label>Cover image URL<input value={form.coverImage || ''} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="https://..." /></label>
          <label>Tags<input value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="analytics, reading, class" /></label>
        </div>
        <label>
          Status
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <div className="section-header">
          <h3>Content blocks</h3>
          <button type="button" className="btn btn-secondary" onClick={addBlock}>Add block</button>
        </div>
        <div className="stack">
          {form.contentBlocks.map((block, index) => (
            <div className="block-editor" key={index}>
              <div className="grid two">
                <label>
                  Type
                  <select value={block.type} onChange={(e) => updateBlock(index, { type: e.target.value as ContentBlock['type'] })}>
                    <option value="text">Text</option>
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                    <option value="model3d">3D object</option>
                  </select>
                </label>
                <label>Caption<input value={block.caption || ''} onChange={(e) => updateBlock(index, { caption: e.target.value })} /></label>
              </div>
              <label>{block.type === 'text' ? 'Text' : 'URL or data URL'}<textarea value={block.value} onChange={(e) => updateBlock(index, { value: e.target.value })} rows={block.type === 'text' ? 6 : 3} /></label>
              {(block.type === 'image' || block.type === 'video') && <label>Upload file<input type="file" accept={block.type === 'image' ? 'image/*' : 'video/*'} onChange={(e) => setFileForBlock(index, e.target.files?.[0])} /></label>}
              {block.type === 'model3d' && <p className="muted">Use a public `.glb`, `.gltf`, or viewer URL.</p>}
              <button type="button" className="btn btn-danger" onClick={() => removeBlock(index)} disabled={form.contentBlocks.length === 1}>Remove block</button>
            </div>
          ))}
        </div>
        {error && <div className="error">{error}</div>}
        <div className="toolbar">
          <button className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save article'}</button>
          <button type="button" className="btn btn-secondary" onClick={() => history.back()}>Cancel</button>
        </div>
      </form>
    </Card>
  );
};

