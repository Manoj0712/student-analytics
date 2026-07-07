import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import { MetricGrid } from '../components/ui/MetricGrid';
import { FullPageMessage } from '../components/ui/StateViews';
import { useProfile } from '../hooks/useProfile';
import type { Note } from '../types';

export const ProfilePage = () => {
  const { user, tracking, highlights, loading } = useProfile();
  if (loading) return <FullPageMessage title="Loading profile..." subtitle="Gathering your notes and activity." />;

  return (
    <div className="stack">
      <MetricGrid items={[{ label: 'Saved notes', value: user?.notes?.length || 0 }, { label: 'Highlights', value: highlights.length }, { label: 'Read items', value: tracking.length }]} />
      <div className="grid two">
        <Card title="Profile notes">
          <div className="list">
            {(user?.notes || []).map((note: Note, index: number) => (
              <div className="list-item" key={note._id || index}>
                <strong>{note.title || 'Note'}</strong>
                <span className="muted">{note.body}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Saved highlights">
          <div className="list">
            {highlights.map((highlight) => (
              <div className="list-item" key={highlight._id}>
                <strong>{highlight.articleTitle}</strong>
                <span className="muted">{highlight.selectedText}</span>
                <span className="muted">{highlight.note || 'No note'}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <Card title="Reading history">
        <DataTable columns={['Article', 'Category', 'Views', 'Minutes', 'Last read']} rows={tracking.map((event) => [event.article?.title || event.articleTitle, event.category, event.viewCount, Math.round((event.timeSpentSeconds || 0) / 60 * 10) / 10, event.lastReadAt ? new Date(event.lastReadAt).toLocaleString() : '—'])} />
      </Card>
    </div>
  );
};

