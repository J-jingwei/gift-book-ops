const prisma = require('../lib/prisma');

async function list(req, res, next) {
  try {
    const { contact_id, event_id, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = { userId: req.user.id };
    if (contact_id) where.contactId = contact_id;
    if (event_id) where.eventId = event_id;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { date: 'desc' },
        include: {
          contact: { select: { id: true, name: true } },
          event: { select: { id: true, title: true } },
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({ data: transactions, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const transaction = await prisma.transaction.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        contact: { select: { id: true, name: true } },
        event: { select: { id: true, title: true } },
      },
    });

    if (!transaction) {
      return res.status(404).json({ error: '记录不存在' });
    }

    res.json(transaction);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { contactId, eventId, direction, amount, currency, date, reason, isReciprocated, notes } = req.body;

    const contact = await prisma.contact.findFirst({
      where: { id: contactId, userId: req.user.id },
    });
    if (!contact) {
      return res.status(400).json({ error: '联系人不存在' });
    }

    if (eventId) {
      const event = await prisma.event.findFirst({
        where: { id: eventId, userId: req.user.id },
      });
      if (!event) {
        return res.status(400).json({ error: '事件不存在' });
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.user.id,
        contactId,
        eventId: eventId || null,
        direction,
        amount,
        currency: currency || 'CNY',
        date: new Date(date),
        reason,
        isReciprocated: isReciprocated || false,
        notes,
      },
      include: {
        contact: { select: { id: true, name: true } },
        event: { select: { id: true, title: true } },
      },
    });

    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { contactId, eventId, direction, amount, currency, date, reason, isReciprocated, notes } = req.body;

    const existing = await prisma.transaction.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: '记录不存在' });
    }

    const data = {};
    if (contactId !== undefined) data.contactId = contactId;
    if (eventId !== undefined) data.eventId = eventId;
    if (direction !== undefined) data.direction = direction;
    if (amount !== undefined) data.amount = amount;
    if (currency !== undefined) data.currency = currency;
    if (date !== undefined) data.date = new Date(date);
    if (reason !== undefined) data.reason = reason;
    if (isReciprocated !== undefined) data.isReciprocated = isReciprocated;
    if (notes !== undefined) data.notes = notes;

    const transaction = await prisma.transaction.update({
      where: { id: req.params.id },
      data,
      include: {
        contact: { select: { id: true, name: true } },
        event: { select: { id: true, title: true } },
      },
    });

    res.json(transaction);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const result = await prisma.transaction.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    res.json({ message: '删除成功' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById, create, update, remove };
