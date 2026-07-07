import Article from '../models/Article.js';
import Highlight from '../models/Highlight.js';
import ReadEvent from '../models/ReadEvent.js';
import User from '../models/User.js';

const round = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const buildCategoryStats = async (userId = null) => {
  const match = userId ? { user: userId } : {};
  const events = await ReadEvent.find(match).select('category timeSpentSeconds viewCount articleTitle completed lastReadAt');

  const stats = new Map();
  events.forEach((event) => {
    const current = stats.get(event.category) || {
      category: event.category,
      articlesRead: 0,
      viewCount: 0,
      timeSpentSeconds: 0,
    };

    current.articlesRead += 1;
    current.viewCount += event.viewCount || 0;
    current.timeSpentSeconds += event.timeSpentSeconds || 0;
    stats.set(event.category, current);
  });

  return Array.from(stats.values()).sort((a, b) => b.viewCount - a.viewCount);
};

export const getTeacherDashboard = async (req, res) => {
  const [totalArticles, publishedArticles, totalStudents, totalReads, recentArticles, recentReads, topHighlights] =
    await Promise.all([
      Article.countDocuments(),
      Article.countDocuments({ status: 'published' }),
      User.countDocuments({ role: 'student' }),
      ReadEvent.countDocuments(),
      Article.find().populate('author', 'name').sort({ createdAt: -1 }).limit(5),
      ReadEvent.find().populate('article', 'title category coverImage').populate('user', 'name').sort({ lastReadAt: -1 }).limit(5),
      Highlight.find().populate('article', 'title category').populate('user', 'name').sort({ createdAt: -1 }).limit(5),
    ]);

  const categoryStats = await buildCategoryStats();
  const totalReadingTimeSeconds = await ReadEvent.aggregate([
    { $group: { _id: null, total: { $sum: '$timeSpentSeconds' } } },
  ]);

  res.json({
    summary: {
      totalArticles,
      publishedArticles,
      totalStudents,
      totalReads,
      totalReadingTimeMinutes: round((totalReadingTimeSeconds[0]?.total || 0) / 60),
    },
    categoryStats,
    recentArticles,
    recentReads,
    topHighlights,
    topCategories: categoryStats.slice(0, 3),
    articlesByStatus: [
      { label: 'Published', value: publishedArticles },
      { label: 'Draft', value: totalArticles - publishedArticles },
    ],
  });
};

export const getStudentDashboard = async (req, res) => {
  const [events, highlights] = await Promise.all([
    ReadEvent.find({ user: req.user._id }).populate('article', 'title category coverImage slug').sort({ lastReadAt: -1 }),
    Highlight.find({ user: req.user._id }).populate('article', 'title category slug').sort({ createdAt: -1 }).limit(10),
  ]);

  const totalArticlesRead = new Set(events.map((event) => String(event.article?._id || event.article))).size;
  const totalReadingTimeSeconds = events.reduce((sum, event) => sum + (event.timeSpentSeconds || 0), 0);
  const categoryStats = await buildCategoryStats(req.user._id);

  const dailyTime = new Map();
  events.forEach((event) => {
    const dateKey = new Date(event.lastReadAt).toISOString().slice(0, 10);
    dailyTime.set(dateKey, (dailyTime.get(dateKey) || 0) + (event.timeSpentSeconds || 0));
  });

  const readingTrend = Array.from(dailyTime.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, seconds]) => ({
      date,
      minutes: round(seconds / 60),
    }));

  res.json({
    summary: {
      totalArticlesRead,
      totalReadingTimeMinutes: round(totalReadingTimeSeconds / 60),
      totalHighlights: highlights.length,
    },
    categoryStats,
    recentReads: events.slice(0, 8),
    recentHighlights: highlights.slice(0, 8),
    readingTrend,
  });
};

