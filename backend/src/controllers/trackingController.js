import Article from '../models/Article.js';
import ReadEvent from '../models/ReadEvent.js';

export const recordRead = async (req, res) => {
  const {
    articleId,
    timeSpentSeconds = 0,
    completed = false,
    incrementView = false,
  } = req.body;

  if (!articleId) {
    return res.status(400).json({ message: 'articleId is required' });
  }

  const article = await Article.findById(articleId);
  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  const update = {
    $set: {
      articleTitle: article.title,
      category: article.category,
      lastReadAt: new Date(),
    },
    $inc: {
      timeSpentSeconds: Math.max(0, Number(timeSpentSeconds) || 0),
    },
    $setOnInsert: { user: req.user._id, article: article._id },
  };

  if (incrementView) {
    update.$inc.viewCount = 1;
  }

  const event = await ReadEvent.findOneAndUpdate(
    { user: req.user._id, article: article._id },
    update,
    { new: true, upsert: true }
  );

  if (incrementView) {
    article.totalViews += 1;
  }
  article.totalReadingTimeSeconds += Math.max(0, Number(timeSpentSeconds) || 0);
  article.lastReadAt = new Date();
  await article.save();

  if (completed) {
    event.completed = true;
    await event.save();
  }

  res.json({ event });
};

export const getMyTracking = async (req, res) => {
  const events = await ReadEvent.find({ user: req.user._id })
    .populate('article', 'title slug coverImage category status')
    .sort({ lastReadAt: -1 });

  res.json({ events });
};
