const prisma = require('../lib/prisma');

async function getDashboard(req, res, next) {
  try {
    const userId = req.user.id;
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(`${currentYear}-01-01`);
    const yearEnd = new Date(`${currentYear + 1}-01-01`);

    const [yearlyTransactions, recentTransactions, pendingReciprocations] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          userId,
          date: { gte: yearStart, lt: yearEnd },
        },
        select: { direction: true, amount: true },
      }),
      prisma.transaction.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        take: 10,
        include: {
          contact: { select: { id: true, name: true } },
          event: { select: { id: true, title: true } },
        },
      }),
      prisma.transaction.findMany({
        where: { userId, isReciprocated: false, direction: 'INCOME' },
        orderBy: { date: 'desc' },
        include: {
          contact: { select: { id: true, name: true } },
          event: { select: { id: true, title: true } },
        },
      }),
    ]);

    const totalIncome = yearlyTransactions
      .filter((t) => t.direction === 'INCOME')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalExpense = yearlyTransactions
      .filter((t) => t.direction === 'EXPENSE')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    res.json({
      yearlyStats: { year: currentYear, totalIncome, totalExpense },
      recentTransactions,
      pendingReciprocations,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard };
