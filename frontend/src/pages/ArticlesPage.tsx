import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { FullPageMessage } from '../components/ui/StateViews';
import { useArticles } from '../hooks/useArticles';

export const ArticlesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { articles, categories, loading, query, setQuery, category, setCategory, refresh, publishArticle, deleteArticle } = useArticles();

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="toolbar-group">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={refresh}>Filter</button>
        </div>
        {user?.role === 'teacher' && <button className="btn" onClick={() => navigate('/articles/new')}>New article</button>}
      </div>

      {loading ? <FullPageMessage title="Loading articles..." subtitle="Fetching your library." /> : (
        <div className="article-grid">
          {articles.map((article) => (
            <article className="article-card" key={article._id}>
              {article.coverImage ? <img src={article.coverImage} alt={article.title} /> : <div className="cover-placeholder" />}
              <div className="article-card-body">
                <div className="article-meta">
                  <span>{article.category}</span>
                  <span className={`badge ${article.status}`}>{article.status}</span>
                </div>
                <h3>{article.title}</h3>
                <p className="muted">{article.summary}</p>
                <div className="article-actions">
                  <button className="btn btn-secondary" onClick={() => navigate(`/articles/${article._id}`)}>Read</button>
                  {user?.role === 'teacher' && (
                    <>
                      <button className="btn btn-secondary" onClick={() => navigate(`/articles/${article._id}/edit`)}>Edit</button>
                      {article.status === 'draft' && <button className="btn btn-secondary" onClick={() => publishArticle(article._id)}>Publish</button>}
                      <button className="btn btn-danger" onClick={() => deleteArticle(article._id)}>Delete</button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
