const { poolPromise, sql } = require('../config/db');
const { IUserDao } = require('./interfaces');

class UserDao extends IUserDao {
  // 首次启动时确保管理员账号存在（账号密码由环境变量提供）
  async ensureAdmin(username, password) {
    const pool = await poolPromise;
    await pool.request()
      .input('username', sql.NVarChar(50), username)
      .input('password', sql.NVarChar(100), password)
      .query(`
        IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = @username)
          INSERT INTO Users(Username, Password) VALUES(@username, @password)
      `);
  }

  // 数据库认证：用户名和密码必须同时匹配
  async findByCredentials(username, password) {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('username', sql.NVarChar(50), username)
      .input('password', sql.NVarChar(100), password)
      .query(`
        SELECT UserId, Username
        FROM Users
        WHERE Username = @username AND Password = @password
      `);
    return result.recordset[0] || null;
  }

  // 成功登录人次 +1，保存在数据库中，服务重启不会归零
  async incrementLoginCount() {
    const pool = await poolPromise;
    await pool.request().query(
      'UPDATE LoginStats SET TotalCount = TotalCount + 1 WHERE Id = 1'
    );
  }

  async getTotalLoginCount() {
    const pool = await poolPromise;
    const result = await pool.request().query(
      'SELECT TotalCount FROM LoginStats WHERE Id = 1'
    );
    return result.recordset[0] ? result.recordset[0].TotalCount : 0;
  }

  // 保存三天免登录令牌
  async saveToken(userId, token, expiresAt) {
    const pool = await poolPromise;
    await pool.request()
      .input('userId', sql.Int, userId)
      .input('token', sql.Char(64), token)
      .input('expiresAt', sql.DateTime2, expiresAt)
      .query(`
        INSERT INTO RememberTokens(UserId, Token, ExpiresAt)
        VALUES(@userId, @token, @expiresAt)
      `);
  }

  // 根据 Cookie 中的 token 自动找回用户
  async findUserByToken(token) {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('token', sql.Char(64), token)
      .query(`
        SELECT u.UserId, u.Username
        FROM RememberTokens rt
        JOIN Users u ON u.UserId = rt.UserId
        WHERE rt.Token = @token AND rt.ExpiresAt > SYSDATETIME()
      `);
    return result.recordset[0] || null;
  }

  async deleteToken(token) {
    const pool = await poolPromise;
    await pool.request()
      .input('token', sql.Char(64), token)
      .query('DELETE FROM RememberTokens WHERE Token = @token');
  }
}

module.exports = new UserDao();