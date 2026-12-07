/**
 * Maps a raw MySQL row to the public API post object.
 */
function mapRowToPost(row) {
  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_path,
    publishDate:
      row.publish_date instanceof Date
        ? row.publish_date.toISOString().slice(0, 10)
        : String(row.publish_date).slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Data-access repository for the `posts` MySQL table.
 * All SQL queries live exclusively in this module (Single Responsibility).
 */
export class PostRepository {
  constructor(dbPool) {
    this.db = dbPool;
  }

  /**
   * Lists all blog posts with optional search filtering and sort order.
   */
  async findAll({ search = '', sort = 'newest' } = {}) {
    const orderDirection = sort === 'oldest' ? 'ASC' : 'DESC';
    const trimmedSearch = typeof search === 'string' ? search.trim() : '';

    let query = `
      SELECT id, title, description, image_path, publish_date, created_at, updated_at
      FROM posts
    `;
    const params = [];

    if (trimmedSearch) {
      query += ' WHERE title LIKE ? OR description LIKE ? ';
      const likePattern = `%${trimmedSearch}%`;
      params.push(likePattern, likePattern);
    }

    query += ` ORDER BY publish_date ${orderDirection}, id ${orderDirection}`;

    const [rows] = await this.db.execute(query, params);
    return rows.map(mapRowToPost);
  }

  /**
   * Finds a single post by its primary key ID.
   */
  async findById(id) {
    const [rows] = await this.db.execute(
      `
        SELECT id, title, description, image_path, publish_date, created_at, updated_at
        FROM posts
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    return rows.length > 0 ? mapRowToPost(rows[0]) : null;
  }

  /**
   * Inserts a new post record and returns the created entity.
   */
  async create({ title, description, imagePath, publishDate }) {
    const [result] = await this.db.execute(
      `
        INSERT INTO posts (title, description, image_path, publish_date)
        VALUES (?, ?, ?, ?)
      `,
      [title, description, imagePath, publishDate]
    );

    return this.findById(result.insertId);
  }

  /**
   * Updates an existing post record and returns the updated entity.
   */
  async update(id, { title, description, imagePath, publishDate }) {
    await this.db.execute(
      `
        UPDATE posts
        SET title = ?, description = ?, image_path = ?, publish_date = ?
        WHERE id = ?
      `,
      [title, description, imagePath, publishDate, id]
    );

    return this.findById(id);
  }

  /**
   * Deletes a post record by ID. Returns true if a row was removed.
   */
  async deleteById(id) {
    const [result] = await this.db.execute('DELETE FROM posts WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}
