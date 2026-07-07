import mongoose from 'mongoose';

const readEventSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    article: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    articleTitle: { type: String, required: true },
    category: { type: String, required: true },
    viewCount: { type: Number, default: 1 },
    timeSpentSeconds: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    lastReadAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

readEventSchema.index({ user: 1, article: 1 }, { unique: true });

const ReadEvent = mongoose.model('ReadEvent', readEventSchema);

export default ReadEvent;

