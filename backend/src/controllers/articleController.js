import Article from '../models/Article.js';
import ReadEvent from '../models/ReadEvent.js';

const slugify = (value) =>
  value
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const uniqueSlug = async (title, articleId = null) => {
  const base = slugify(title);
  let slug = base;
  let counter = 1;

  while (
    await Article.findOne({
      slug,
      ...(articleId ? { _id: { $ne: articleId } } : {}),
    })
  ) {
    slug = `${base}-${counter += 1}`;
  }

  return slug;
};

const normalizeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((tag) => tag.trim()).filter(Boolean);
  return String(tags)
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const normalizeBlocks = (blocks) => {
  if (!Array.isArray(blocks)) return [];
  return blocks
    .map((block, index) => ({
      type: block.type,
      value: block.value,
      caption: block.caption || '',
      order: Number.isFinite(block.order) ? block.order : index,
    }))
    .filter((block) => block.type && block.value);
};

export const listArticles = async (req, res) => {
  const { q = '', category = '', status = '', author = '' } = req.query;
  const filter = {};

  if (req.user.role === 'student') {
    filter.status = 'published';
  } else if (status) {
    filter.status = status;
  }

  if (category) filter.category = category;
  if (author) filter.author = author;
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { summary: { $regex: q, $options: 'i' } },
      { tags: { $elemMatch: { $regex: q, $options: 'i' } } },
    ];
  }

  const articles = await Article.find(filter)
    .populate('author', 'name email role')
    .sort({ updatedAt: -1 });

  res.json({ articles });
};

export const getArticleById = async (req, res) => {
  const article = await Article.findById(req.params.id).populate('author', 'name email role');

  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  if (req.user.role === 'student' && article.status !== 'published') {
    return res.status(403).json({ message: 'Article is not available' });
  }

  res.json({ article });
};

export const createArticle = async (req, res) => {
  const { title, summary, category, tags, coverImage, status, contentBlocks } = req.body;

  if (!title || !summary || !category) {
    return res.status(400).json({ message: 'Title, summary and category are required' });
  }

  const article = await Article.create({
    title,
    slug: await uniqueSlug(title),
    summary,
    category,
    tags: normalizeTags(tags),
    coverImage: coverImage || '',
    status: status === 'published' ? 'published' : 'draft',
    author: req.user._id,
    contentBlocks: normalizeBlocks(contentBlocks),
  });

  res.status(201).json({ article });
};

export const updateArticle = async (req, res) => {
  const article = await Article.findById(req.params.id);

  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  const { title, summary, category, tags, coverImage, status, contentBlocks } = req.body;

  if (title) {
    article.title = title;
    article.slug = await uniqueSlug(title, article._id);
  }
  if (summary) article.summary = summary;
  if (category) article.category = category;
  if (tags !== undefined) article.tags = normalizeTags(tags);
  if (coverImage !== undefined) article.coverImage = coverImage;
  if (status) article.status = status;
  if (contentBlocks !== undefined) article.contentBlocks = normalizeBlocks(contentBlocks);

  await article.save();
  res.json({ article });
};

export const deleteArticle = async (req, res) => {
  const article = await Article.findByIdAndDelete(req.params.id);

  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  await ReadEvent.deleteMany({ article: article._id });
  res.json({ message: 'Article deleted' });
};

export const publishArticle = async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) {
    return res.status(404).json({ message: 'Article not found' });
  }

  article.status = 'published';
  await article.save();
  res.json({ article });
};
