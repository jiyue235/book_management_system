const authService = require('../services/AuthService');
const userDao = require('../dao/userDao');
const { removeOnline } = require('../middleware/listener');

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.showLogin = (req, res) => {
  res.render('login', { error: null, next: req.query.next || '' });
};

exports.login = wrap(async (req, res) => {
  const { username = '', password = '', remember, next: nextUrl } = req.body;

  if (!username.trim() || !password) {
    return res.status(400).render('login', {
      error: '用户名和密码不能为空',
      next: nextUrl || ''
    });
  }

  const user = await authService.login(username.trim(), password);
  if (!user) {
    return res.status(401).render('login', {
      error: '用户名或密码错误',
      next: nextUrl || ''
    });
  }

  req.session.user = { userId: user.UserId, username: user.Username };
  await userDao.incrementLoginCount();

  if (remember === 'on') {
    const token = await authService.createRememberToken(user.UserId);
    res.cookie('remember_token', token, {
      maxAge: 3 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: 'lax'
    });
  }

  res.redirect(nextUrl || '/books');
});

exports.logout = wrap(async (req, res) => {
  await authService.deleteRememberToken(req.cookies.remember_token);
  removeOnline(req.sessionID);
  req.session.destroy(() => {
    res.clearCookie('remember_token');
    res.redirect('/books');
  });
});
