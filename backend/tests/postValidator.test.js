import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePostId, validatePostPayload } from '../src/validators/postValidator.js';

test('validatePostPayload accepts valid payload with uploaded image', () => {
  const result = validatePostPayload(
    {
      title: '  Editorial Typography  ',
      description: '  A thorough guide on spacing and serif pairings.  ',
      publishDate: '2026-12-07',
    },
    { requireImage: true, hasUploadedImage: true }
  );

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.sanitized, {
    title: 'Editorial Typography',
    description: 'A thorough guide on spacing and serif pairings.',
    publishDate: '2026-12-07',
  });
});

test('validatePostPayload rejects missing fields and invalid calendar dates', () => {
  const result = validatePostPayload(
    {
      title: 'Hi',
      description: 'Short',
      publishDate: '2026-02-30',
    },
    { requireImage: true, hasUploadedImage: false }
  );

  assert.equal(result.isValid, false);
  assert.ok(result.errors.title);
  assert.ok(result.errors.description);
  assert.ok(result.errors.publishDate);
  assert.ok(result.errors.image);
});

test('validatePostPayload allows omitted image during edits', () => {
  const result = validatePostPayload(
    {
      title: 'Updated Post Title',
      description: 'Updated description with sufficient length.',
      publishDate: '2026-12-07',
    },
    { requireImage: false, hasUploadedImage: false }
  );

  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('parsePostId accepts positive integers and rejects invalid values', () => {
  assert.equal(parsePostId('42'), 42);
  assert.equal(parsePostId('0'), null);
  assert.equal(parsePostId('-3'), null);
  assert.equal(parsePostId('12.5'), null);
  assert.equal(parsePostId('abc'), null);
});
