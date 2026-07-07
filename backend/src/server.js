import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

dotenv.config();

const start = async () => {
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Backend listening on ${port}`);
  });
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});

