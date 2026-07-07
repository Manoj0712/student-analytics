# Student Analytics Dashboard

MERN stack dashboard for teacher and student analytics.

## Structure

- `backend`: Node.js + Express + MongoDB API
- `frontend`: React + TypeScript + Chart.js UI

## Backend

1. Set `backend/.env`
2. Run `npm install`
3. Start with `npm run dev`

Required env vars:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student-analytics
JWT_SECRET=change-me
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

## Frontend

1. Set `frontend/.env` if your API runs on another host
2. Run `npm install`
3. Start with `npm run dev`

Optional env var:

```env
VITE_API_URL=http://localhost:5000/api
```

## Demo accounts

Use `backend/src/seed/seed.js` to create demo teacher and student accounts.

## API Reference

Base URL: `http://localhost:5000/api`

All protected routes require:

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Auth

#### `POST /auth/register`
Register a teacher or student.

Request example:

```json
{
  "name": "Demo Teacher",
  "email": "teacher@example.com",
  "password": "Password123!",
  "role": "teacher"
}
```

Response example:

```json
{
  "user": {
    "id": "66a1...",
    "name": "Demo Teacher",
    "email": "teacher@example.com",
    "role": "teacher",
    "avatarUrl": "",
    "notes": []
  },
  "token": "jwt-token-here"
}
```

#### `POST /auth/login`
Login with email and password.

Request example:

```json
{
  "email": "student@example.com",
  "password": "Password123!"
}
```

#### `GET /auth/me`
Get the current logged-in user profile.

---

### Articles

#### `GET /articles`
List articles.

Query params:
- `q` search text
- `category` category filter
- `status` `draft` or `published`
- `author` author user id

Example:

```http
GET /articles?q=analytics&category=Education
```

#### `GET /articles/:id`
Get a single article by id.

Example:

```http
GET /articles/66a1...
```

#### `POST /articles`
Create a new article. Teacher only.

Request example:

```json
{
  "title": "Reading Patterns in Class 10",
  "summary": "A sample article for student analytics.",
  "category": "Education",
  "tags": ["reading", "analytics"],
  "coverImage": "https://example.com/cover.jpg",
  "status": "draft",
  "contentBlocks": [
    {
      "type": "text",
      "value": "First paragraph of the article",
      "caption": "",
      "order": 0
    },
    {
      "type": "image",
      "value": "https://example.com/image.jpg",
      "caption": "Reference image",
      "order": 1
    }
  ]
}
```

#### `PUT /articles/:id`
Update an article. Teacher only.

#### `DELETE /articles/:id`
Delete an article. Teacher only.

#### `POST /articles/:id/publish`
Publish a draft article. Teacher only.

---

### Tracking

#### `POST /tracking/read`
Save reading progress and time spent.

Request example:

```json
{
  "articleId": "66a1...",
  "timeSpentSeconds": 10,
  "incrementView": true,
  "completed": false
}
```

Field meaning:
- `articleId`: article being read
- `timeSpentSeconds`: seconds spent since the last ping
- `incrementView`: set `true` only for the first open of the article
- `completed`: mark `true` when the reader closes the page

#### `GET /tracking/mine`
Get the current user’s read history.

---

### Highlights

#### `POST /highlights`
Save a highlight and optional note.

Request example:

```json
{
  "articleId": "66a1...",
  "selectedText": "Important sentence from the article",
  "note": "This is useful for revision",
  "color": "#fde68a"
}
```

#### `GET /highlights/mine`
Get the current user’s saved highlights.

#### `DELETE /highlights/:id`
Delete a saved highlight.

---

### Dashboard

#### `GET /dashboard/teacher`
Teacher analytics dashboard.

Returns:
- total articles
- published articles
- total students
- total reads
- total reading time
- top categories
- recent articles
- recent reads

#### `GET /dashboard/student`
Student analytics dashboard.

Returns:
- articles read
- total reading time
- total highlights
- category-wise reading time
- reading trend

---

### Analytics alias

`/analytics` points to the same dashboard routes:

- `GET /analytics/teacher`
- `GET /analytics/student`

---

## Quick start flow

1. Run the backend.
2. Seed demo accounts with `npm run seed` inside `backend`.
3. Login from the frontend.
4. Open articles and read time/views will be tracked automatically.
