const DIRECTION_LABELS = { INCOME: '收礼', EXPENSE: '送礼' };

export default function TransactionItem({ transaction, showContact = false }) {
  const isIncome = transaction.direction === 'INCOME';

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`text-xs px-2 py-0.5 rounded font-medium ${
              isIncome
                ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            {DIRECTION_LABELS[transaction.direction]}
          </span>
          {showContact && transaction.contact && (
            <span className="text-sm font-medium">{transaction.contact.name}</span>
          )}
          {transaction.event && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {transaction.event.title}
            </span>
          )}
        </div>
        <div className="flex gap-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
          <span>{new Date(transaction.date).toLocaleDateString('zh-CN')}</span>
          {transaction.reason && <span>· {transaction.reason}</span>}
          {transaction.isReciprocated && (
            <span className="text-blue-600 dark:text-blue-400">已还礼</span>
          )}
        </div>
      </div>
      <span
        className={`font-semibold text-base ${
          isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
        }`}
      >
        {isIncome ? '+' : '-'}{Number(transaction.amount).toFixed(2)}
      </span>
    </div>
  );
}
