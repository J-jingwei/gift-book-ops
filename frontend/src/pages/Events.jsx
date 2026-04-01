import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getEvents } from '../api/events';
import EventCard from '../components/EventCard';

export default function Events() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['events', page],
    queryFn: () => getEvents({ page, limit: 20 }),
  });

  const events = data?.data || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">酒席事件 ({total})</h2>
        <Link
          to="/events/new"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm min-h-[44px] flex items-center"
        >
          + 新增
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : events.length === 0 ? (
        <div className="text-center py-8 text-gray-400">暂无事件</div>
      ) : (
        <div className="space-y-2">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 min-h-[44px] disabled:opacity-50"
          >
            上一页
          </button>
          <span className="flex items-center text-sm text-gray-500">{page} / {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 min-h-[44px] disabled:opacity-50"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
