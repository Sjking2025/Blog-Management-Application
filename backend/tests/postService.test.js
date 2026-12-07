import test from 'node:test';
import assert from 'node:assert/strict';
import { PostService } from '../src/services/postService.js';
import { AppError } from '../src/utils/appError.js';

function createMockRepository(initialPosts = []) {
  let nextId = 1;
  const posts = [...initialPosts];

  return {
    async findAll() {
      return posts;
    },
    async findById(id) {
      return posts.find((post) => post.id === id) || null;
    },
    async create({ title, description, imagePath, publishDate }) {
      const created = {
        id: nextId++,
        title,
        description,
        imageUrl: imagePath,
        publishDate,
      };
      posts.push(created);
      return created;
    },
    async update(id, { title, description, imagePath, publishDate }) {
      const index = posts.findIndex((post) => post.id === id);
      if (index === -1) return null;
      posts[index] = {
        ...posts[index],
        title,
        description,
        imageUrl: imagePath,
        publishDate,
      };
      return posts[index];
    },
    async deleteById(id) {
      const index = posts.findIndex((post) => post.id === id);
      if (index === -1) return false;
      posts.splice(index, 1);
      return true;
    },
  };
}

function createMockFileStorage() {
  const deletedPaths = [];
  return {
    deletedPaths,
    toPublicPath(filename) {
      return `/uploads/${filename}`;
    },
    async deleteByPublicPath(publicPath) {
      deletedPaths.push(publicPath);
    },
  };
}

test('PostService.createPost cleans up uploaded file when validation fails', async () => {
  const repo = createMockRepository();
  const storage = createMockFileStorage();
  const service = new PostService(repo, storage);

  await assert.rejects(
    () => service.createPost({ title: '', description: '', publishDate: '' }, { filename: 'temp.png' }),
    (err) => err instanceof AppError && err.statusCode === 400
  );

  assert.deepEqual(storage.deletedPaths, ['temp.png']);
});

test('PostService.updatePost replaces image and removes the previous file', async () => {
  const repo = createMockRepository([
    {
      id: 1,
      title: 'Initial Title',
      description: 'Initial long enough description.',
      imageUrl: '/uploads/old-image.png',
      publishDate: '2026-12-01',
    },
  ]);
  const storage = createMockFileStorage();
  const service = new PostService(repo, storage);

  const updated = await service.updatePost(
    1,
    {
      title: 'Revised Title',
      description: 'Revised long enough description.',
      publishDate: '2026-12-07',
    },
    { filename: 'new-image.png' }
  );

  assert.equal(updated.imageUrl, '/uploads/new-image.png');
  assert.deepEqual(storage.deletedPaths, ['/uploads/old-image.png']);
});

test('PostService.deletePost removes database record and image file', async () => {
  const repo = createMockRepository([
    {
      id: 7,
      title: 'To Remove',
      description: 'Post slated for deletion.',
      imageUrl: '/uploads/delete-me.jpg',
      publishDate: '2026-12-05',
    },
  ]);
  const storage = createMockFileStorage();
  const service = new PostService(repo, storage);

  await service.deletePost(7);

  assert.equal(await repo.findById(7), null);
  assert.deepEqual(storage.deletedPaths, ['/uploads/delete-me.jpg']);
});
