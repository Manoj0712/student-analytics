import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Article from '../models/Article.js';

dotenv.config();

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Article.deleteMany({})]);

  const teacher = await User.create({
    name: 'Demo Teacher',
    email: 'teacher@example.com',
    password: 'Password123!',
    role: 'teacher',
  });

  const student = await User.create({
    name: 'Demo Student',
    email: 'student@example.com',
    password: 'Password123!',
    role: 'student',
  });

  await Article.create([
    {
      title: 'Reading Patterns in Class 10',
      slug: 'reading-patterns-in-class-10',
      summary: 'A sample article showing text, image, video and 3D content blocks.',
      category: 'Education',
      tags: ['reading', 'classroom', 'analytics'],
      status: 'published',
      author: teacher._id,
      contentBlocks: [
        { type: 'text', value: 'Students with structured reading routines perform better over time.', order: 0 },
        {
          type: 'image',
          value: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80',
          caption: 'Sample study group',
          order: 1,
        },
        {
          type: 'video',
          value: 'https://www.w3schools.com/html/mov_bbb.mp4',
          caption: 'Sample video block',
          order: 2,
        },
        {
          type: 'model3d',
          value: 'https://example.com/model.glb',
          caption: 'Placeholder 3D model URL',
          order: 3,
        },
      ],
    },
    {
      title: 'Analytics Basics for Teachers',
      slug: 'analytics-basics-for-teachers',
      summary: 'How to interpret reading time, category trends and top articles.',
      category: 'Analytics',
      tags: ['dashboard', 'teacher', 'insights'],
      status: 'published',
      author: teacher._id,
      contentBlocks: [
        { type: 'text', value: 'Use category trends to identify where students need support.', order: 0 },
      ],
    },
  ]);

  console.log(`Seeded demo teacher ${teacher.email} and student ${student.email}`);
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});

