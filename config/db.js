const sql = require('mssql');

// 读取必填的环境变量，缺失时直接报错，避免把默认凭据写进代码
const required = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`缺少环境变量 ${name}，请复制 .env.example 为 .env 并填写配置`);
  }
  return value;
};

// 数据库配置：敏感凭据只从环境变量读取
const config = {
  server: process.env.DB_SERVER || '127.0.0.1',
  port: Number(process.env.DB_PORT || 1433),
  database: process.env.DB_NAME || 'BookManageDB',
  user: required('DB_USER'),
  password: required('DB_PASSWORD'),
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// 全局连接池，避免每次请求重复建立数据库连接
const poolPromise = new sql.ConnectionPool(config).connect();

module.exports = { sql, poolPromise };