const prisma = require('../lib/prisma');

async function list(req, res, next) {
  try {
    const { search, relationship, region, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = { userId: req.user.id };
    if (relationship) where.relationship = relationship;
    if (region) where.region = region;
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          transactions: {
            select: { direction: true, amount: true, date: true },
          },
        },
      }),
      prisma.contact.count({ where }),
    ]);

    const data = contacts.map((c) => {
      const income = c.transactions
        .filter((t) => t.direction === 'INCOME')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const expense = c.transactions
        .filter((t) => t.direction === 'EXPENSE')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const lastDate = c.transactions.length > 0
        ? c.transactions.reduce((latest, t) =>
            t.date > latest ? t.date : latest, c.transactions[0].date)
        : null;

      const { transactions, ...contact } = c;
      return { ...contact, netAmount: income - expense, lastTransactionDate: lastDate };
    });

    res.json({ data, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const contact = await prisma.contact.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        transactions: {
          orderBy: { date: 'desc' },
          include: { event: { select: { id: true, title: true } } },
        },
      },
    });

    if (!contact) {
      return res.status(404).json({ error: '联系人不存在' });
    }

    const income = contact.transactions
      .filter((t) => t.direction === 'INCOME')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expense = contact.transactions
      .filter((t) => t.direction === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    res.json({
      ...contact,
      summary: { totalIncome: income, totalExpense: expense, netAmount: income - expense },
    });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { name, phone, address, relationship, region, notes } = req.body;
    const contact = await prisma.contact.create({
      data: { userId: req.user.id, name, phone, address, relationship, region, notes },
    });
    res.status(201).json(contact);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { name, phone, address, relationship, region, notes } = req.body;
    const contact = await prisma.contact.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data: { name, phone, address, relationship, region, notes },
    });

    if (contact.count === 0) {
      return res.status(404).json({ error: '联系人不存在' });
    }

    const updated = await prisma.contact.findUnique({ where: { id: req.params.id } });
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await prisma.contact.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: '联系人不存在' });
    }

    res.json({ message: '删除成功' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };
