export type Role = 'teacher' | 'student';

export interface Note {
  _id?: string;
  article?: string;
  title?: string;
  body: string;
  createdAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  notes?: Note[];
}

export interface ContentBlock {
  _id?: string;
  type: 'text' | 'image' | 'video' | 'model3d';
  value: string;
  caption?: string;
  order?: number;
}

export interface Article {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  tags: string[];
  coverImage?: string;
  status: 'draft' | 'published';
  author?: { _id: string; name: string; email?: string };
  contentBlocks: ContentBlock[];
  totalViews?: number;
  totalReadingTimeSeconds?: number;
  lastReadAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReadEvent {
  _id: string;
  article: Article;
  articleTitle: string;
  category: string;
  viewCount: number;
  timeSpentSeconds: number;
  completed: boolean;
  lastReadAt: string;
}

export interface Highlight {
  _id: string;
  article: Article;
  articleTitle: string;
  selectedText: string;
  note: string;
  color: string;
  createdAt: string;
}

