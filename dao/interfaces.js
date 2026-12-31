/**
 * 用抽象类模拟 Java Interface。
 * 顶层业务只依赖接口，具体实现由 userDao.js / bookDao.js 提供。
 */
class IUserDao {
  async ensureAdmin() { throw new Error('IUserDao.ensureAdmin 未实现'); }
  async findByUsername() { throw new Error('IUserDao.findByUsername 未实现'); }
  async incrementLoginCount() { throw new Error('IUserDao.incrementLoginCount 未实现'); }
  async getTotalLoginCount() { throw new Error('IUserDao.getTotalLoginCount 未实现'); }
  async saveToken() { throw new Error('IUserDao.saveToken 未实现'); }
  async findUserByToken() { throw new Error('IUserDao.findUserByToken 未实现'); }
  async deleteToken() { throw new Error('IUserDao.deleteToken 未实现'); }
}

class IBookDao {
  async findAll() { throw new Error('IBookDao.findAll 未实现'); }
  async findById() { throw new Error('IBookDao.findById 未实现'); }
  async create() { throw new Error('IBookDao.create 未实现'); }
  async update() { throw new Error('IBookDao.update 未实现'); }
  async remove() { throw new Error('IBookDao.remove 未实现'); }
  async removeBatch() { throw new Error('IBookDao.removeBatch 未实现'); }
  async createBatch() { throw new Error('IBookDao.createBatch 未实现'); }
}

module.exports = { IUserDao, IBookDao };