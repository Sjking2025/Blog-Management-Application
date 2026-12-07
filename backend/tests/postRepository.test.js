import test from 'node:test';
import assert from 'node:assert/strict';
import { PostRepository } from '../src/repositories/postRepository.js';

test('PostRepository.findAll builds parameterized search and sort queries', async () => {
  const calls = [];
  const mockPool = {
    async execute(query, params) {
      calls.push({ query, params });
      return [
        [
          {
            id: 3,
            title: 'MySQL Integration',
            description: 'Using parameterized queries.',
            image_path: '/uploads/sample.svg',
            publish_date: '2026-12-07',
            created_at: '2026-12-07T10:00:00Z',
            updated_at: '2026-12-07T10:00:00Z',
          },
        ],
      ];
    },
  };

  const repo = new PostRepository(mockPool);
  const posts = await repo.findAll({ search: 'MySQL', sort: 'oldest' });

  assert.equal(calls.length, 1);
  assert.match(calls[0].query, /WHERE title LIKE \? OR description LIKE \?/);
  assert.match(calls[0].query, /ORDER BY publish_date ASC, id ASC/);
  assert.deepEqual(calls[0].params, ['%MySQL%', '%MySQL%']);
  assert.equal(posts[0].imageUrl, '/uploads/sample.svg');
  assert.equal(posts[0].publishDate, '2026-12-07');
});

test('PostRepository.create inserts row and fetches created record', async () => {
  let step = 0;
  const mockPool = {
    async execute(query, params) {
      step += 1;
      if (step === 1) {
        assert.match(query, /INSERT INTO posts/);
        assert.deepEqual(params, ['Title', 'Long description text', '/uploads/a.png', '2026-12-07']);
        return [{ insertId: 12 }];
      }
      assert.match(query, /WHERE id = \?/);
      assert.deepEqual(params, [12]);
      return [
        [
          {
            id: 12,
            title: 'Title',
            description: 'Long description text',
            image_path: '/uploads/a.png',
            publish_date: new Date('2026-12-07T00:00:00.000Z'),
            created_at: '2026-12-07T10:00:00Z',
            updated_at: '2026-12-07T10:00:00Z',
          },
        ],
      ];
    },
  };

  const repo = new PostRepository(mockPool);
  const created = await repo.create({
    title: 'Title',
    description: 'Long description text',
    imagePath: '/uploads/a.png',
    publishDate: '2026-12-07',
  });

  assert.equal(created.id, 12);
  assert.equal(created.publishDate, '2026-12-07');
});
