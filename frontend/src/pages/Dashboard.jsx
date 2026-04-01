import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api/dashboard';
import TransactionItem from '../components/TransactionItem';
import NetBadge from '../components/NetBadge';

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-500">加载中...</div>;
  }

  const stats = data?.yearlyStats;
  const recent = data?.recentTransactions || [];
  const pending = data?.pendingReciprocations || [];

  return (
    <div className="space-y-6">
      {/* 年度统计 */}
      <div>
        <h2 className="text-lg font-bold mb-3">{stats?.year} 年度统计</h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">收礼</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              {Number(stats?.totalIncome || 0).toFixed(0)}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">送礼</p>
            <p className="text-lg font-bold text-red-600 dark:text-red-400">
              {Number(stats?.totalExpense || 0).toFixed(0)}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">净额</p>
            <NetBadge amount={(stats?.totalIncome || 0) - (stats?.totalExpense || 0)} />
          </div>
        </div>
      </div>

      {/* 待还礼 */}
      {pending.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-3">待还礼 ({pending.length})</h2>
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            {pending.slice(0, 5).map((t) => (
              <TransactionItem key={t.id} transaction={t} showContact />
            ))}
            {pending.length > 5 && (
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-2 text-center">
                还有 {pending.length - 5} 条待还礼记录
              </p>
            )}
          </div>
        </div>
      )}

      {/* 近期往来 */}
      <div>
        <h2 className="text-lg font-bold mb-3">近期往来</h2>
        {recent.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>还没有往来记录</p>
            <Link to="/transactions/new" className="text-blue-600 dark:text-blue-400 hover:underline">
              去记账
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            {recent.map((t) => (
              <TransactionItem key={t.id} transaction={t} showContact />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
