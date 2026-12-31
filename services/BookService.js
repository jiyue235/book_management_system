const bookDao = require('../dao/bookDao');

class BookService {
  // 服务端二次校验，防止绕过前端 JavaScript
  validate(book) {
    if (!book.isbn || !book.isbn.trim()) throw new Error('ISBN 不能为空');
    if (!book.title || !book.title.trim()) throw new Error('书名不能为空');
    if (!book.publisher || !book.publisher.trim()) throw new Error('出版社不能为空');

    const price = Number(book.price);
    if (Number.isNaN(price) || price < 0) {
      throw new Error('价格必须是不小于 0 的数字');
    }

    return {
      isbn: book.isbn.trim(),
      title: book.title.trim(),
      publisher: book.publisher.trim(),
      price,
      description: (book.description || '').trim(),
      publisherUserId: Number(book.publisherUserId)
    };
  }

  async list(keyword) {
    return bookDao.findAll(keyword || '');
  }

  async get(bookId) {
    return bookDao.findById(bookId);
  }

  async add(book, publisherUserId) {
    const data = this.validate({ ...book, publisherUserId });
    return bookDao.create(data);
  }

  async edit(bookId, book) {
    const data = this.validate({ ...book, publisherUserId: 1 });
    await bookDao.update(bookId, data);
  }

  async remove(bookId) {
    await bookDao.remove(bookId);
  }

  async removeBatch(ids) {
    await bookDao.removeBatch(ids);
  }

  // 批量新增文本格式：ISBN,书名,出版社,价格,介绍
  async addBatch(text, publisherUserId) {
    const lines = String(text || '')
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) throw new Error('批量内容不能为空');

    const books = lines.map((line, index) => {
      const parts = line.split(',').map(item => item.trim());
      if (parts.length < 4) {
        throw new Error(`第 ${index + 1} 行格式错误，应为：ISBN,书名,出版社,价格,介绍`);
      }
      return this.validate({
        isbn: parts[0],
        title: parts[1],
        publisher: parts[2],
        price: parts[3],
        description: parts[4] || '',
        publisherUserId
      });
    });

    await bookDao.createBatch(books);
  }
}

module.exports = new BookService();