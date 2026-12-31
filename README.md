# BookSystem 书籍管理系统

基于 Node.js + Express + EJS + SQL Server 的书籍管理系统，支持登录、书籍增删改查、批量操作、三天免登录、在线人数统计。

## 一、环境要求

| 软件 | 版本 / 说明 |
|---|---|
| Node.js | **22.9 及以上**（推荐 LTS；本项目在 v24 下测试） |
| npm | 随 Node.js 安装即可 |
| SQL Server | 任一版本（推荐 SQL Server Express） |
| SSMS | SQL Server Management Studio，用于执行初始化脚本 |
| Git | 可选，用于克隆代码（也可直接下载 ZIP） |

> 为什么需要 Node 22.9+：启动脚本使用了 `--env-file-if-exists=.env` 参数。如果必须使用更低的 Node 版本，请把 `package.json` 的 `start`/`dev` 改成 `node app.js`，并自行用系统环境变量或引入 `dotenv` 包来加载 `.env`。

## 二、获取代码

方式一（推荐）：克隆仓库

```powershell
git clone https://github.com/jiyue235/book_management_system.git
cd book_management_system
```

方式二：在 GitHub 页面点击 **Code → Download ZIP**，解压后进入项目目录。

> 仓库不包含 `node_modules/` 和 `.env`，需要按下文自行生成。

## 三、准备数据库

1. 安装并启动 SQL Server，确认已启用 **SQL Server 身份验证**（混合模式）：
   - 在 SSMS 中右键服务器 → 属性 → 安全性 → 选择“SQL Server 和 Windows 身份验证模式”，重启 SQL Server 生效。
2. 确认 TCP/IP 已启用且端口为 **1433**（SQL Server 配置管理器 → SQL Server 网络配置 → 协议 → TCP/IP）。
3. 重置或记下 `sa` 账号的密码（本项目的数据库用户由 `.env` 配置）。
4. 打开 SSMS，连接数据库服务器，执行项目中的 `sql/init.sql`（文件 → 打开 → 执行）。
   - 脚本会创建 `BookManageDB` 数据库及 `Users`、`Books`、`LoginStats`、`RememberTokens` 表。

## 四、配置环境变量

1. 复制模板文件：

```powershell
Copy-Item .env.example .env
```

2. 打开 `.env`，把占位符替换为你的真实配置：

```ini
DB_SERVER=127.0.0.1
DB_PORT=1433
DB_NAME=BookManageDB
DB_USER=sa
DB_PASSWORD=你的数据库密码

SESSION_SECRET=一串随机字符串

ADMIN_USERNAME=admin
ADMIN_PASSWORD=你的管理员密码
```

- `SESSION_SECRET` 用于 Session 签名，请使用随机值，可用以下命令生成：

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- `ADMIN_USERNAME` / `ADMIN_PASSWORD` 是首次启动时自动创建的管理员账号；不填则不会自动创建。

> `.env` 已被 `.gitignore` 忽略，**不要提交到 Git，也不要把真实密码写进任何源码或 SQL 文件**。

## 五、安装依赖并启动

```powershell
npm install
npm start
```

看到 `BookSystem 已启动：http://localhost:3000` 即表示启动成功。

## 六、访问与登录

1. 浏览器打开 <http://localhost:3000>。
2. 未登录可以浏览书籍列表（只读）。
3. 点击“登录”，使用 `.env` 中的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 登录。
4. 登录后可进行新增、修改、删除、批量删除、批量新增等操作。

## 七、功能说明

- 登录 / 退出、三天免登录（`remember_token` + `RememberTokens` 表）
- 书籍列表查询（支持筛选）
- 新增、编辑、删除、批量删除、批量新增
- 在线人数统计、登录人次统计（`LoginStats` 表）
- 前端表单校验
- 统一 UTF-8 编码过滤器

## 八、项目结构

```
config/       数据库连接配置（读取环境变量）
controllers/  路由控制器
services/     业务逻辑
dao/          数据访问层（Interface + DAO）
middleware/   编码过滤器、登录校验、在线统计
views/        EJS 页面模板
public/       前端静态资源（JS / CSS）
sql/          数据库初始化脚本
app.js        应用入口
.env.example  环境变量模板
```

## 九、常见问题

| 现象 | 可能原因 / 解决 |
|---|---|
| `缺少环境变量 DB_USER` / `DB_PASSWORD` / `SESSION_SECRET` | `.env` 未创建或字段为空，按“第四节”填写 |
| 启动报数据库连接失败（Login failed） | SQL Server 未启用混合模式，或 `sa` 密码/账号填写错误 |
| 连接超时 / 无法连接 `127.0.0.1:1433` | SQL Server 服务未启动，或 TCP/IP 未启用、端口不是 1433 |
| 页面显示 500 错误 | 查看终端报错信息；常见为数据库未初始化（未执行 `sql/init.sql`） |
| 端口 3000 被占用 | 关闭占用进程，或修改 `app.js` 中的 `app.listen(3000, ...)` 端口 |
| `unknown option '--env-file-if-exists'` | Node.js 版本低于 22.9，升级 Node 或按“第一节”修改启动脚本 |
| 示例书籍没有生成 | `sql/init.sql` 执行时管理员尚不存在，先启动应用创建管理员后再执行一次示例数据部分 |

## 十、安全说明

- 本示例的密码以明文形式存储在数据库中，**仅适合学习 / 演示**；用于生产环境前请改为 bcrypt 等哈希存储。
- 请勿把 `.env`、真实密码、数据库凭据提交到代码仓库。
