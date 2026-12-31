# BookSystem 书籍管理系统

运行步骤：
1. 在 SSMS 中执行 sql/init.sql。
2. 复制 `.env.example` 为 `.env`，填写数据库账号密码、`SESSION_SECRET` 和管理员账号。
3. 在项目目录执行 npm install。
4. 执行 npm start。
5. 浏览器访问 http://localhost:3000。
6. 管理员账号由 `.env` 中的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 决定（首次启动时自动创建）。

> 注意：`.env` 已加入 `.gitignore`，请勿提交；不要在任何文件中写死真实密码。

功能对应：
- HTML/CSS：views/*.ejs、public/style.css
- JavaScript 前端验证：public/front.js
- EJS 模拟 JSP/EL/JSTL
- 数据库认证：services/AuthService.js、dao/userDao.js
- 三天免登录：remember_token + RememberTokens 表
- 查询、新增、修改、删除、批量删除、批量新增：controllers/bookController.js、dao/bookDao.js
- 过滤器统一编码：middleware/filter.js
- 监听器统计在线人数：middleware/listener.js
- 登录人次持久化：LoginStats 表
- MVC + Interface + DAO：controllers、services、dao、views
- 多表关联查询：Books JOIN Users
