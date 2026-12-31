const bookService = require('../services/BookService');
const userDao = require('../dao/userDao');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.list = wrap(async (req, res) => {
  const keyword = req.query.q || '';
  const books = await bookService.list(keyword);
  const totalLogin = await userDao.getTotalLoginCount();

  res.render('books', {
    books,
    keyword,
    user: req.session.user || null,
    onlineCount: req.onlineCount || 0,
    totalLogin,
    message: req.query.msg || ''
  });
});

exports.showCreate = (req, res) => {
  res.render('bookForm', { book: null, action: '/books/create', error: null });
};

exports.create = wrap(async (req, res) => {
  try {
    await bookService.add(req.body, req.session.user.userId);
    res.redirect('/books?msg=' + encodeURIComponent('新增成功'));
  } catch (error) {
    res.status(400).render('bookForm', {
      book: req.body,
      action: '/books/create',
      error: error.message
    });
  }
});

exports.showEdit = wrap(async (req, res) => {
  const book = await bookService.get(Number(req.params.id));
  if (!book) return res.redirect('/books');
  res.render('bookForm', {
    book,
    action: '/books/edit/' + book.BookId,
    error: null
  });
});

exports.edit = wrap(async (req, res) => {
  try {
    await bookService.edit(Number(req.params.id), req.body);
    res.redirect('/books?msg=' + encodeURIComponent('修改成功'));
  } catch (error) {
    res.status(400).render('bookForm', {
      book: Object.assign({}, req.body, { BookId: req.params.id }),
      action: '/books/edit/' + req.params.id,
      error: error.message
    });
  }
});

exports.delete = wrap(async (req, res) => {
  await bookService.remove(Number(req.params.id));
  res.redirect('/books?msg=' + encodeURIComponent('删除成功'));
});

exports.deleteBatch = wrap(async (req, res) => {
  let ids = req.body.ids;
  if (!ids) return res.redirect('/books');
  if (!Array.isArray(ids)) ids = [ids];
  ids = ids.map(Number).filter(Boolean);
  await bookService.removeBatch(ids);
  res.redirect('/books?msg=' + encodeURIComponent('已批量删除 ' + ids.length + ' 本'));
});

exports.createBatch = wrap(async (req, res) => {
  try {
    await bookService.addBatch(req.body.batch, req.session.user.userId);
    res.redirect('/books?msg=' + encodeURIComponent('批量新增成功'));
  } catch (error) {
    res.redirect('/books?msg=' + encodeURIComponent(error.message));
  }
});
