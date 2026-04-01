const prisma = require('../lib/prisma');

async function list(req, res, next) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where: { userId: req.user.id },
        skip,
        take: Number(limit),
        orderBy: { eventDate: 'desc' },
        include: {
          transactions: {
            select: { direction: true, amount: true },
          },
        },
      }),
      prisma.event.count({ where: { userId: req.user.id } }),
    ]);

    const data = events.map((e) => {
      const totalIncome = e.transactions
        .filter((t) => t.direction === 'INCOME')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const totalExpense = e.transactions
        .filter((t) => t.direction === 'EXPENSE')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const { transactions, ...event } = e;
      return { ...event, totalIncome, totalExpense };
    });

    res.json({ data, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const event = await prisma.event.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        transactions: {
          include: { contact: { select: { id: true, name: true } } },
          orderBy: { date: 'desc' },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: '事件不存在' });
    }

    const totalIncome = event.transactions
      .filter((t) => t.direction === 'INCOME')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalExpense = event.transactions
      .filter((t) => t.direction === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    res.json({
      ...event,
      summary: { totalIncome, totalExpense, netAmount: totalIncome - totalExpense },
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { title, eventType, eventDate, description } = req.body;
    const event = await prisma.event.create({
      data: {
        userId: req.user.id,
        title,
        eventType,
        eventDate: new Date(eventDate),
        description,
      },
    });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { title, eventType, eventDate, description } = req.body;
    const data = { title, eventType, description };
    if (eventDate) data.eventDate = new Date(eventDate);

    const result = await prisma.event.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data,
    });

    if (result.count === 0) {
      return res.status(404).json({ error: '事件不存在' });
    }

    const updated = await prisma.event.findUnique({ where: { id: req.params.id } });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await prisma.event.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: '事件不存在' });
    }

    res.json({ message: '删除成功' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };
