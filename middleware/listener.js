// 模拟 HttpSessionListener：统计当前在线用户
const onlineUsers = new Map();

// 未登录用户不能访问管理功能
function requireLogin(req, res, next) {
  if (req.session.user) return next();
  return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
}

// 每次请求更新在线状态
function trackOnline(req, res, next) {
  if (req.session.user) {
    onlineUsers.set(req.sessionID, {
      userId: req.session.user.userId,
      username: req.session.user.username,
      lastSeen: Date.now()
    });
  }

  // 清理 30 分钟未活动的会话
  const now = Date.now();
  for (const [sessionId, info] of onlineUsers) {
    if (now - info.lastSeen > 30 * 60 * 1000) {
      onlineUsers.delete(sessionId);
    }
  }

  req.onlineCount = onlineUsers.size;
  res.locals.onlineCount = onlineUsers.size;
  next();
}

function removeOnline(sessionId) {
  onlineUsers.delete(sessionId);
}

module.exports = { requireLogin, trackOnline, removeOnline, onlineUsers };