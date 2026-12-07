import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { PostController } from '../src/controllers/postController.js';
import { createImageUploadMiddleware } from '../src/middleware/uploadMiddleware.js';
import { FileStorageService } from '../src/services/fileStorageService.js';
import { PostService } from '../src/services/postService.js';

function createInMemoryPostRepository() {
  let sequence = 1;
  const store = new Map();

  return {
    async findAll({ search = '', sort = 'newest' } = {}) {
      let items = Array.from(store.values());
      if (search.trim()) {
        const needle = search.trim().toLowerCase();
        items = items.filter(
          (item) =>
            item.title.toLowerCase().includes(needle) ||
            item.description.toLowerCase().includes(needle)
        );
      }
      items.sort((a, b) =>
        sort === 'oldest'
          ? a.publishDate.localeCompare(b.publishDate)
          : b.publishDate.localeCompare(a.publishDate)
      );
      return items;
    },
    async findById(id) {
      return store.get(id) || null;
    },
    async create({ title, description, imagePath, publishDate }) {
      const id = sequence++;
      const record = {
        id,
        title,
        description,
        imageUrl: imagePath,
        publishDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.set(id, record);
      return record;
    },
    async update(id, { title, description, imagePath, publishDate }) {
      const existing = store.get(id);
      if (!existing) return null;
      const updated = {
        ...existing,
        title,
        description,
        imageUrl: imagePath,
        publishDate,
        updatedAt: new Date().toISOString(),
      };
      store.set(id, updated);
      return updated;
    },
    async deleteById(id) {
      return store.delete(id);
    },
  };
}

test('POST, GET, PUT, DELETE /api/posts end-to-end HTTP lifecycle', async (t) => {
  const tempUploadDir = await fs.mkdtemp(path.join(os.tmpdir(), 'blog-uploads-'));
  const fileStorage = new FileStorageService(tempUploadDir);
  const repository = createInMemoryPostRepository();
  const service = new PostService(repository, fileStorage);
  const controller = new PostController(service);
  const uploadMiddleware = createImageUploadMiddleware({
    uploadDirectory: tempUploadDir,
    maxFileSizeBytes: 5 * 1024 * 1024,
  });

  const app = createApp({
    postController: controller,
    uploadMiddleware,
    uploadDirectory: tempUploadDir,
    corsOrigin: '*',
    maxFileSizeMb: 5,
  });

  const server = app.listen(0);
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempUploadDir, { recursive: true, force: true });
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  // 1. Create post with multipart image upload
  const createForm = new FormData();
  createForm.append('title', 'First Integration Post');
  createForm.append('description', 'Testing full Express multipart upload and JSON response.');
  createForm.append('publishDate', '2026-12-07');
  createForm.append('image', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'cover.png');

  const createRes = await fetch(`${baseUrl}/api/posts`, {
    method: 'POST',
    body: createForm,
  });
  assert.equal(createRes.status, 201);
  const createdJson = await createRes.json();
  assert.equal(createdJson.success, true);
  assert.equal(createdJson.data.title, 'First Integration Post');
  assert.match(createdJson.data.imageUrl, /^\/uploads\/post-/);

  const postId = createdJson.data.id;

  // 2. Reject invalid create request with 400 and field errors
  const invalidForm = new FormData();
  invalidForm.append('title', 'No');
  invalidForm.append('description', 'Short');
  invalidForm.append('publishDate', 'invalid-date');

  const invalidRes = await fetch(`${baseUrl}/api/posts`, {
    method: 'POST',
    body: invalidForm,
  });
  assert.equal(invalidRes.status, 400);
  const invalidJson = await invalidRes.json();
  assert.equal(invalidJson.success, false);
  assert.ok(invalidJson.errors.title);
  assert.ok(invalidJson.errors.image);

  // 3. List posts
  const listRes = await fetch(`${baseUrl}/api/posts`);
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.equal(listJson.data.length, 1);

  // 4. Update post without replacing image
  const updateForm = new FormData();
  updateForm.append('title', 'Updated Integration Post');
  updateForm.append('description', 'Updated body text that exceeds the minimum character threshold.');
  updateForm.append('publishDate', '2026-12-08');

  const updateRes = await fetch(`${baseUrl}/api/posts/${postId}`, {
    method: 'PUT',
    body: updateForm,
  });
  assert.equal(updateRes.status, 200);
  const updateJson = await updateRes.json();
  assert.equal(updateJson.data.title, 'Updated Integration Post');
  assert.equal(updateJson.data.imageUrl, createdJson.data.imageUrl);

  // 5. Delete post and verify 404 afterwards
  const deleteRes = await fetch(`${baseUrl}/api/posts/${postId}`, { method: 'DELETE' });
  assert.equal(deleteRes.status, 200);

  const missingRes = await fetch(`${baseUrl}/api/posts/${postId}`);
  assert.equal(missingRes.status, 404);
});
