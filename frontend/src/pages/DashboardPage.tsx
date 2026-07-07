import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Card } from '../components/ui/Card';
import { DataTable } from '../components/ui/DataTable';
import { MetricGrid } from '../components/ui/MetricGrid';
import { FullPageMessage, EmptyState } from '../components/ui/StateViews';
import { useDashboard } from '../hooks/useDashboard';
import type { Highlight, ReadEvent } from '../types';

export const DashboardPage = () => {
  const { data, loading, error } = useDashboard();
  if (error) return <EmptyState title="Dashboard error" subtitle={error} />;
  if (loading || !data) return <FullPageMessage title="Loading dashboard..." subtitle="Fetching analytics." />;
  return data.summary.totalStudents !== undefined ? <TeacherDashboardView data={data} /> : <StudentDashboardView data={data} />;
};

const TeacherDashboardView = ({ data }: { data: any }) => {
  const articlesStatusChart = {
    labels: data.articlesByStatus.map((item: any) => item.label),
    datasets: [{ data: data.articlesByStatus.map((item: any) => item.value), backgroundColor: ['#2563eb', '#94a3b8'] }],
  };
  const categoryChart = {
    labels: data.categoryStats.map((item: any) => item.category),
    datasets: [{ label: 'Views', data: data.categoryStats.map((item: any) => item.viewCount), backgroundColor: '#2563eb' }],
  };

  return (
    <div className="stack">
      <MetricGrid
        items={[
          { label: 'Total articles', value: data.summary.totalArticles },
          { label: 'Published', value: data.summary.publishedArticles },
          { label: 'Students', value: data.summary.totalStudents },
          { label: 'Reads', value: data.summary.totalReads },
          { label: 'Reading time', value: `${data.summary.totalReadingTimeMinutes} min` },
        ]}
      />
      <div className="grid two">
        <Card title="Article status"><div className="chart-box"><Doughnut data={articlesStatusChart} /></div></Card>
        <Card title="Views by category"><div className="chart-box"><Bar data={categoryChart} options={{ responsive: true, maintainAspectRatio: false }} /></div></Card>
      </div>
      <div className="grid two">
        <Card title="Recent articles">
          <DataTable columns={['Title', 'Category', 'Status', 'Updated']} rows={data.recentArticles.map((article: any) => [article.title, article.category, article.status, article.updatedAt ? new Date(article.updatedAt).toLocaleString() : '—'])} />
        </Card>
        <Card title="Recent reads">
          <DataTable columns={['Student', 'Article', 'Minutes', 'Completed']} rows={data.recentReads.map((event: ReadEvent) => [event.article?.title || event.articleTitle, event.article?.category || event.category, Math.round((event.timeSpentSeconds || 0) / 60 * 10) / 10, event.completed ? 'Yes' : 'No'])} />
        </Card>
      </div>
      <Card title="Top highlights">
        <div className="list">
          {data.topHighlights.map((highlight: Highlight) => (
            <div className="list-item" key={highlight._id}>
              <strong>{highlight.articleTitle}</strong>
              <span className="muted">{highlight.selectedText}</span>
              <span className="muted">{highlight.note || 'No note'}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

const StudentDashboardView = ({ data }: { data: any }) => {
  const categoryChart = {
    labels: data.categoryStats.map((item: any) => item.category),
    datasets: [{ label: 'Minutes', data: data.categoryStats.map((item: any) => Math.round((item.timeSpentSeconds || 0) / 60)), backgroundColor: '#7c3aed' }],
  };
  const trendChart = {
    labels: data.readingTrend.map((item: any) => item.date),
    datasets: [{ label: 'Reading minutes', data: data.readingTrend.map((item: any) => item.minutes), borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,0.15)', fill: true }],
  };

  return (
    <div className="stack">
      <MetricGrid items={[{ label: 'Articles read', value: data.summary.totalArticlesRead }, { label: 'Reading time', value: `${data.summary.totalReadingTimeMinutes} min` }, { label: 'Highlights', value: data.summary.totalHighlights }]} />
      <div className="grid two">
        <Card title="Reading time by category"><div className="chart-box"><Bar data={categoryChart} options={{ responsive: true, maintainAspectRatio: false }} /></div></Card>
        <Card title="Reading trend"><div className="chart-box"><Line data={trendChart} options={{ responsive: true, maintainAspectRatio: false }} /></div></Card>
      </div>
      <div className="grid two">
        <Card title="Recent reads">
          <DataTable columns={['Article', 'Category', 'Minutes', 'Last read']} rows={data.recentReads.map((event: ReadEvent) => [event.article?.title || event.articleTitle, event.category, Math.round((event.timeSpentSeconds || 0) / 60 * 10) / 10, event.lastReadAt ? new Date(event.lastReadAt).toLocaleString() : '—'])} />
        </Card>
        <Card title="Saved highlights">
          <div className="list">
            {data.recentHighlights.map((highlight: Highlight) => (
              <div className="list-item" key={highlight._id}>
                <strong>{highlight.articleTitle}</strong>
                <span className="muted">{highlight.selectedText}</span>
                <span className="muted">{highlight.note || 'No note'}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

