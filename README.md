# Inkwell — Full-Stack Blog Management Application

A modular, full-stack Blog Management Application built with **Next.js (App Router + TypeScript + Tailwind CSS)**, **Node.js + Express.js**, and **MySQL**.

Designed around **SOLID principles** and clean separation of concerns so every layer—database queries, business logic, validation, HTTP controllers, and UI components—is straightforward to understand, test, and extend.

---

## Features

- **Create Blog Posts (`/posts/new`)**: Add a new post with **Title**, **Description**, **Cover Image** (drag-and-drop or file picker with live preview), and **Publish Date**.
- **Homepage Feed (`/`)**: View all blog posts sorted by publish date (`Newest First` / `Oldest First`) with live search filtering.
- **Article Detail View (`/posts/[id]`)**: Read the full formatted article with cover image, publish date, reading time estimate, and quick edit/delete actions.
- **Edit Existing Posts (`/posts/[id]/edit`)**: Pre-fills all fields and existing cover image; supports updating text fields with or without replacing the image.
- **Delete Posts**: Accessible confirmation modal that deletes both the MySQL record and its stored image file.
- **Client & Server Validation**: Field-level validation for title length, description length, valid calendar publish dates (`YYYY-MM-DD`), and image MIME type / file size checks (JPG, PNG, WebP, GIF up to 5 MB).

---

## Technology Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express.js (ES Modules), Multer 2.x (file uploads), CORS, dotenv
- **Database**: MySQL 8.0+ (`mysql2/promise` connection pool with parameterized SQL queries)
- **Testing**: Node.js built-in test runner (`node --test`) for unit and Express HTTP integration tests

---

## Architecture & SOLID Design

### Backend (`backend/src/`)

| Layer | File | Responsibility |
| --- | --- | --- |
| **Config** | `config/env.js`, `config/database.js` | Centralizes environment parsing and creates the `mysql2/promise` connection pool (`dateStrings: ['DATE']` avoids timezone shifts). |
| **Validator** | `validators/postValidator.js` | Pure, side-effect-free validation for `title`, `description`, `publishDate`, and route IDs. |
| **Repository** | `repositories/postRepository.js` | Encapsulates all parameterized MySQL queries (`findAll`, `findById`, `create`, `update`, `deleteById`). |
| **File Storage** | `services/fileStorageService.js` | Manages local upload directory creation and safe deletion of replaced/removed images. |
| **Service** | `services/postService.js` | Orchestrates validation, repository calls, and orphan/old image cleanup via Dependency Injection. |
| **Controller** | `controllers/postController.js` | Translates Express HTTP requests/responses to `PostService` calls. |
| **Middleware** | `middleware/uploadMiddleware.js`, `middleware/errorMiddleware.js` | Configures Multer MIME/size rules and formats `AppError` / `MulterError` responses consistently. |
| **App & Server** | `app.js`, `server.js` | Separates Express wiring (`createApp`) from server startup (`bootstrap`) for clean integration testing. |

### Frontend (`frontend/src/`)

- `types/post.ts` — Shared TypeScript contracts (`BlogPost`, `PostFormValues`, `PostFormErrors`).
- `lib/api/postsApi.ts` — Centralized REST API client (`fetchPosts`, `fetchPostById`, `createPost`, `updatePost`, `deletePost`).
- `lib/validation/postValidation.ts` — Client-side validation rules mirroring the backend.
- `components/posts/PostForm.tsx` — Reusable Create/Edit form with drag-and-drop image upload, live preview, and inline errors.
- `components/posts/PostCard.tsx` & `PostListClient.tsx` — Editorial grid cards, search/sort controls, loading skeletons, and delete modal.

---

## Project Structure

```text
Blog_Management_System/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── uploads/
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Setup & Installation

### Prerequisites

- **Node.js** v20+ (tested on Node v24)
- **MySQL** 8.0+ (standalone MySQL Server, MySQL Workbench, or XAMPP/MariaDB)

### 1. Set Up the MySQL Database

Run `database/schema.sql` in MySQL Workbench or the MySQL CLI to create the `blog_management` database and `posts` table:

```bash
mysql -u root -p < database/schema.sql
```

*(Optional)* Load three sample editorial posts with included SVG cover art:

```bash
mysql -u root -p < database/seed.sql
```

### 2. Configure and Start the Backend

```bash
cd backend
npm install
```

Copy the environment template and update your MySQL credentials in `backend/.env`:

```bash
cp .env.example .env
```

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=blog_management

MAX_FILE_SIZE_MB=5
UPLOAD_DIR=uploads
```

Start the Express API server:

```bash
npm run dev
```

The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

Run backend unit & integration tests:

```bash
npm test
```

### 3. Configure and Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
```

Verify `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## REST API Reference

| Method | Endpoint | Content-Type | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | `application/json` | Server health check |
| `GET` | `/api/posts?search=&sort=newest\|oldest` | `application/json` | List all blog posts |
| `GET` | `/api/posts/:id` | `application/json` | Get single blog post details |
| `POST` | `/api/posts` | `multipart/form-data` | Create a post (`title`, `description`, `publishDate`, `image`) |
| `PUT` | `/api/posts/:id` | `multipart/form-data` | Update a post (`image` optional) |
| `DELETE` | `/api/posts/:id` | `application/json` | Delete a post and its uploaded image |

### Standard Error Response (`400` / `404` / `500`)

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": {
    "title": "Title must be at least 3 characters.",
    "image": "Cover image is required."
  }
}
```
