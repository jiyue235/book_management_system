const { poolPromise, sql } = require('../config/db');
const { IBookDao } = require('./interfaces');

class BookDao extends IBookDao {
  // 多表关联查询：Books + Users，查出书籍发布者用户名
  async findAll(keyword = '') {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('kw', sql.NVarChar(120), `%${keyword}%`)
      .query(`
        SELECT b.BookId, b.ISBN, b.Title, b.Publisher, b.Price,
               b.Description, b.PublisherUserId,
               u.Username AS PublisherName
        FROM Books b
        JOIN Users u ON u.UserId = b.PublisherUserId
        WHERE @kw = N'%%'
           OR b.ISBN LIKE @kw
           OR b.Title LIKE @kw
           OR b.Publisher LIKE @kw
           OR b.Description LIKE @kw
        ORDER BY b.BookId DESC
      `);
    return result.recordset;
  }

  async findById(bookId) {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('bookId', sql.Int, bookId)
      .query(`
        SELECT b.*, u.Username AS PublisherName
        FROM Books b
        JOIN Users u ON u.UserId = b.PublisherUserId
        WHERE b.BookId = @bookId
      `);
    return result.recordset[0] || null;
  }

  async create(book) {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('isbn', sql.NVarChar(20), book.isbn)
      .input('title', sql.NVarChar(100), book.title)
      .input('publisher', sql.NVarChar(100), book.publisher)
      .input('price', sql.Decimal(10, 2), book.price)
      .input('description', sql.NVarChar(1000), book.description || '')
      .input('publisherUserId', sql.Int, book.publisherUserId)
      .query(`
        INSERT INTO Books(ISBN, Title, Publisher, Price, Description, PublisherUserId)
        OUTPUT INSERTED.BookId
        VALUES(@isbn, @title, @publisher, @price, @description, @publisherUserId)
      `);
    return result.recordset[0].BookId;
  }

  async update(bookId, book) {
    const pool = await poolPromise;
    await pool.request()
      .input('bookId', sql.Int, bookId)
      .input('isbn', sql.NVarChar(20), book.isbn)
      .input('title', sql.NVarChar(100), book.title)
      .input('publisher', sql.NVarChar(100), book.publisher)
      .input('price', sql.Decimal(10, 2), book.price)
      .input('description', sql.NVarChar(1000), book.description || '')
      .query(`
        UPDATE Books
        SET ISBN = @isbn,
            Title = @title,
            Publisher = @publisher,
            Price = @price,
            Description = @description
        WHERE BookId = @bookId
      `);
  }

  async remove(bookId) {
    const pool = await poolPromise;
    await pool.request()
      .input('bookId', sql.Int, bookId)
      .query('DELETE FROM Books WHERE BookId = @bookId');
  }

  // 批量删除
  async removeBatch(ids) {
    if (!ids.length) return;
    const pool = await poolPromise;
    const request = pool.request();
    const placeholders = ids.map((id, index) => {
      request.input(`id${index}`, sql.Int, id);
      return `@id${index}`;
    });
    await request.query(`DELETE FROM Books WHERE BookId IN (${placeholders.join(',')})`);
  }

  // 批量新增：事务保证要么全部成功，要么全部回滚
  async createBatch(books) {
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      for (const book of books) {
        await new sql.Request(transaction)
          .input('isbn', sql.NVarChar(20), book.isbn)
          .input('title', sql.NVarChar(100), book.title)
          .input('publisher', sql.NVarChar(100), book.publisher)
          .input('price', sql.Decimal(10, 2), book.price)
          .input('description', sql.NVarChar(1000), book.description || '')
          .input('publisherUserId', sql.Int, book.publisherUserId)
          .query(`
            INSERT INTO Books(ISBN, Title, Publisher, Price, Description, PublisherUserId)
            VALUES(@isbn, @title, @publisher, @price, @description, @publisherUserId)
          `);
      }
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = new BookDao();