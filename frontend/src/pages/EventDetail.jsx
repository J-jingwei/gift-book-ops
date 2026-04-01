import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getEvent, deleteEvent } from '../api/events';
import TransactionItem from '../components/TransactionItem';

const EVENT_TYPE_LABELS = {
  WEDDING: '婚礼', FUNERAL: '葬礼', BIRTHDAY: '生日', FULL_MOON: '满月', GRADUATION: '升学', OTHER: '其他',
};

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => getEvent(id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      navigate('/events');
    },
  });

  const handleDelete = () => {
    if (window.confirm('确定删除此事件？（关联的往来记录不会被删除）')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) return <div className="text-center py-8 text-gray-500">加载中...</div>;
  if (!event) return <div className="text-center py-8 text-gray-500">事件不存在</div>;

  const summary = event.summary;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{event.title}</h2>
            <div className="flex gap-2 mt-2">
              <span className="text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                {EVENT_TYPE_LABELS[event.eventType]}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {new Date(event.eventDate).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
          <button
            onClick={handleDelete}
            className="text-red-600 dark:text-red-400 text-sm hover:underline min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            删除
          </button>
        </div>
        {event.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">{event.description}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">总收礼</p>
          <p className="font-bold text-green-600 dark:text-green-400">{Number(summary.totalIncome).toFixed(0)}</p>
        </div>
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">总送礼</p>
          <p className="font-bold text-red-600 dark:text-red-400">{Number(summary.totalExpense).toFixed(0)}</p>
        </div>
        <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">净额</p>
          <p className="font-bold">{Number(summary.netAmount).toFixed(0)}</p>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold mb-3">往来记录</h3>
        {event.transactions.length === 0 ? (
          <div className="text-center py-4 text-gray-400">暂无记录</div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            {event.transactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} showContact />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
