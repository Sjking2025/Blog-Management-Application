-- Optional sample data for local development and testing.
-- Run after database/schema.sql.
-- Note: Sample image paths correspond to files placed in backend/uploads/.

USE blog_management;

INSERT INTO posts (title, description, image_path, publish_date)
VALUES
  (
    'Designing Readable Digital Publications',
    'Strong editorial design starts with disciplined typography, generous whitespace, and clear visual hierarchy.\n\nWhen readers land on an article, they immediately evaluate whether the layout respects their attention. Pairing a high-contrast serif display typeface for headlines with a neutral sans-serif for body copy creates effortless scannability across desktop and mobile viewports.\n\nIn this guide, we examine grid proportions, line-length targets of 60 to 75 characters, and calm color tokens that keep long-form writing comfortable to read.',
    '/uploads/sample-editorial-grid.svg',
    '2026-12-01'
  ),
  (
    'Structuring Express APIs with SOLID Principles',
    'Separating HTTP controllers, validation rules, business services, and SQL repositories makes a Node.js backend far easier to maintain and test.\n\nInstead of placing raw SQL queries inside route handlers, a dedicated repository layer encapsulates MySQL interactions behind clean method signatures. Services orchestrate business rules—such as removing obsolete uploaded images when a post is updated or deleted—while middleware handles cross-cutting concerns like multipart uploads and centralized error formatting.',
    '/uploads/sample-architecture.svg',
    '2026-12-03'
  ),
  (
    'Handling Safe Image Uploads in Full-Stack Apps',
    'File uploads introduce both user-experience and security considerations.\n\nOn the client, immediate previews, drag-and-drop zones, and upfront file-type and size checks give authors instant feedback before a request ever leaves the browser. On the server, Multer enforces strict MIME-type allowlists, randomized filenames to prevent path traversal or collisions, and size caps so storage stays predictable.',
    '/uploads/sample-upload-flow.svg',
    '2026-12-05'
  );
