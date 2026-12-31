const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');

const { poolPromise } = require('./config/db');
const authService = require('./services/AuthService');
const userDao = require('./dao/userDao');
const filter = require('./middleware/filter');
const { requireLogin, trackOnline } = require('./middleware/listener');
const authController = require('./controllers/authController');
const bookController = require('./controllers/bookController');

// Session 签名密钥必须来自环境变量，不能使用硬编码的默认值
const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error('缺少环境变量 SESSION_SECRET，请复制 .env.example 为 .env 并填写配置');
}

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 过滤器：统一全站 UTF-8 编码
app.use(filter);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 30 * 60 * 1000 }
}));

// 三天免登录：没有 Session 时根据 Cookie 中的 token 恢复登录
app.use(async (req, res, next) => {
  try {
    if (!req.session.user && req.cookies.remember_token) {
      const user = await authService.resolveRememberToken(req.cookies.remember_token);
      if (user) {
        req.session.user = { userId: user.UserId, username: user.Username };
      }
    }
    next();
  } catch (error) {
    next(error);
  }
});

// 监听器：统计当前在线人数
app.use(trackOnline);

// 登录、退出
app.get('/login', authController.showLogin);
app.post('/login', authController.login);
app.get('/logout', authController.logout);

// 查询：未登录用户也可以访问
app.get('/books', bookController.list);

// 管理功能：必须登录后才能访问
app.get('/books/create', requireLogin, bookController.showCreate);
app.post('/books/create', requireLogin, bookController.create);
app.get('/books/edit/:id', requireLogin, bookController.showEdit);
app.post('/books/edit/:id', requireLogin, bookController.edit);
app.post('/books/delete/:id', requireLogin, bookController.delete);
app.post('/books/deleteBatch', requireLogin, bookController.deleteBatch);
app.post('/books/createBatch', requireLogin, bookController.createBatch);

app.get('/', (req, res) => res.redirect('/books'));

// 统一错误处理
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send('服务器内部错误：' + error.message);
});

// 启动前连接数据库；如通过环境变量提供了管理员账号则确保其存在
(async () => {
  await poolPromise;
  if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
    await userDao.ensureAdmin(process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD);
  }
  app.listen(3000, () => {
    console.log('BookSystem 已启动：http://localhost:3000');
  });
})().catch(error => {
  console.error('启动失败：', error.message);
  process.exit(1);
});
