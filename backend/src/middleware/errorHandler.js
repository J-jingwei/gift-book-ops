function errorHandler(err, req, res, _next) {
  console.error(err.stack);

  if (err.code === 'P2025') {
    return res.status(404).json({ error: '记录不存在' });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({ error: '数据已存在（唯一约束冲突）' });
  }

  res.status(500).json({ error: '服务器内部错误' });
}

module.exports = errorHandler;
