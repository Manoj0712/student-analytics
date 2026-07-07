import mongoose from 'mongoose';

const highlightSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    article: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    articleTitle: { type: String, required: true },
    selectedText: { type: String, required: true },
    note: { type: String, default: '' },
    color: { type: String, default: '#fde047' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Highlight = mongoose.model('Highlight', highlightSchema);

export default Highlight;

