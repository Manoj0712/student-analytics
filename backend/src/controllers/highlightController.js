import Highlight from '../models/Highlight.js';
import User from '../models/User.js';
import Article from '../models/Article.js';

export const createHighlight = async (req, res) => {
  const { articleId, selectedText, note = '', color = '#fde047' } = req.body;

  if (!articleId || !selectedText) {
    return res.status(400).json({ message: 'articleId and selectedText are required' });
  }

  const article = await Article.findById(articleId);
  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  const highlight = await Highlight.create({
    user: req.user._id,
    article: article._id,
    articleTitle: article.title,
    selectedText,
    note,
    color,
  });

  if (note) {
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        notes: {
          article: article._id,
          title: article.title,
          body: note,
        },
      },
    });
  }

  res.status(201).json({ highlight });
};

export const getMyHighlights = async (req, res) => {
  const highlights = await Highlight.find({ user: req.user._id })
    .populate('article', 'title slug coverImage category')
    .sort({ createdAt: -1 });

  res.json({ highlights });
};

export const deleteHighlight = async (req, res) => {
  const highlight = await Highlight.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!highlight) {
    return res.status(404).json({ message: 'Highlight not found' });
  }

  res.json({ message: 'Highlight removed' });
};

