import mongoose from 'mongoose';

const contentBlockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'model3d'],
      required: true,
    },
    value: { type: String, required: true },
    caption: { type: String, default: '' },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    coverImage: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    contentBlocks: [contentBlockSchema],
    totalViews: { type: Number, default: 0 },
    totalReadingTimeSeconds: { type: Number, default: 0 },
    lastReadAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Article = mongoose.model('Article', articleSchema);

export default Article;

