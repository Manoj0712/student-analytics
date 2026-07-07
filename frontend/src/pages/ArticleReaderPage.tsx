import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { EmptyState, FullPageMessage } from '../components/ui/StateViews';
import { useArticleReader } from '../hooks/useArticleReader';

export const ArticleReaderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, article, loading, error, selectedText, setSelectedText, note, setNote, saveHighlight } = useArticleReader(id);

  if (loading) return <FullPageMessage title="Loading article..." subtitle="Fetching content." />;
  if (error || !article) return <EmptyState title="Article unavailable" subtitle={error || 'No article found'} />;

  return (
    <div className="stack">
      <Card>
        <div className="article-reader-header">
          <div>
            <div className="article-meta">
              <span>{article.category}</span>
              <span className={`badge ${article.status}`}>{article.status}</span>
            </div>
            <h2>{article.title}</h2>
            <p className="muted">{article.summary}</p>
          </div>
          {user?.role === 'teacher' && <button className="btn btn-secondary" onClick={() => navigate(`/articles/${article._id}/edit`)}>Edit article</button>}
        </div>
        {article.coverImage && <img className="reader-cover" src={article.coverImage} alt={article.title} />}
      </Card>

      <div className="reader-grid">
        <Card title="Reading view">
          <div className="reader" onMouseUp={() => setSelectedText(String(window.getSelection?.()?.toString() || '').trim())}>
            {article.contentBlocks.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((block, index) => (
              <div key={index} className={`reader-block type-${block.type}`}>
                {block.type === 'text' && <p>{block.value}</p>}
                {block.type === 'image' && <img src={block.value} alt={block.caption || article.title} />}
                {block.type === 'video' && <video controls src={block.value} />}
                {block.type === 'model3d' && <a href={block.value} target="_blank" rel="noreferrer">Open 3D model resource</a>}
                {block.caption && <div className="muted small">{block.caption}</div>}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Highlight and note">
          <div className="form">
            <label>Selected text<textarea value={selectedText} onChange={(e) => setSelectedText(e.target.value)} rows={5} /></label>
            <label>Note<textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} placeholder="Add your note here" /></label>
            <button type="button" className="btn" onClick={saveHighlight}>Save highlight</button>
          </div>
        </Card>
      </div>
    </div>
  );
};

