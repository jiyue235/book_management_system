// 模拟 Java Filter：统一全站 UTF-8 编码
module.exports = function encodingFilter(req, res, next) {
  res.charset = 'utf-8';
  // 只补默认响应编码，不能对请求流调用 setEncoding，否则 body-parser 无法读取表单
  if (!res.getHeader('Content-Type')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
  }
  next();
};
