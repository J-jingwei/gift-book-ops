import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getContact, deleteContact } from '../api/contacts';
import TransactionItem from '../components/TransactionItem';
import NetBadge from '../components/NetBadge';

const RELATIONSHIP_LABELS = {
  FAMILY: '亲戚', FRIEND: '朋友', COLLEAGUE: '同事', NEIGHBOR: '邻居', OTHER: '其他',
};

export default function ContactDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: contact, isLoading } = useQuery({
    queryKey: ['contact', id],
    queryFn: () => getContact(id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      navigate('/contacts');
    },
  });

  const handleDelete = () => {
    if (window.confirm('确定删除此联系人及其所有往来记录？')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-500">加载中...</div>;
  }

  if (!contact) {
    return <div className="text-center py-8 text-gray-500">联系人不存在</div>;
  }

  const summary = contact.summary;

  return (
    <div className="space-y-6">
      {/* 基本信息 */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{contact.name}</h2>
            <div className="flex gap-2 mt-2">
              {contact.relationship && (
                <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                  {RELATIONSHIP_LABELS[contact.relationship]}
                </span>
              )}
              {contact.region && (
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                  {contact.region}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleDelete}
            className="text-red-600 dark:text-red-400 text-sm hover:underline min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            删除
          </button>
        </div>

        {contact.phone && <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">电话：{contact.phone}</p>}
        {contact.address && <p className="text-sm text-gray-600 dark:text-gray-400">地址：{contact.address}</p>}
        {contact.notes && <p className="text-sm text-gray-600 dark:text-gray-400">备注：{contact.notes}</p>}
      </div>

      {/* 净额汇总 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">共收</p>
          <p className="font-bold text-green-600 dark:text-green-400">{Number(summary.totalIncome).toFixed(0)}</p>
        </div>
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">共送</p>
          <p className="font-bold text-red-600 dark:text-red-400">{Number(summary.totalExpense).toFixed(0)}</p>
        </div>
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">净差</p>
          <NetBadge amount={summary.netAmount} />
        </div>
      </div>

      {/* 往来记录 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold">往来记录</h3>
          <Link
            to={`/transactions/new?contactId=${id}`}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline min-h-[44px] flex items-center"
          >
            + 新增记录
          </Link>
        </div>
        {contact.transactions.length === 0 ? (
          <div className="text-center py-4 text-gray-400">暂无往来记录</div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            {contact.transactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
