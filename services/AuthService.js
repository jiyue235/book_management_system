const crypto = require('crypto');
const userDao = require('../dao/userDao');

class AuthService {
  // 数据库认证：账号密码交给 DAO 查询
  async login(username, password) {
    return userDao.findByCredentials(username, password);
  }

  // 生成随机的三天免登录 token
  async createRememberToken(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    await userDao.saveToken(userId, token, expiresAt);
    return token;
  }

  async resolveRememberToken(token) {
    if (!token) return null;
    return userDao.findUserByToken(token);
  }

  async deleteRememberToken(token) {
    if (token) await userDao.deleteToken(token);
  }
}

module.exports = new AuthService();