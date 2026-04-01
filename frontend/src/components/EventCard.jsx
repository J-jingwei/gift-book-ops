import { Link } from 'react-router-dom';

const EVENT_TYPE_LABELS = {
  WEDDING: '婚礼',
  FUNERAL: '葬礼',
  BIRTHDAY: '生日',
  FULL_MOON: '满月',
  GRADUATION: '升学',
  OTHER: '其他',
};

export default function EventCard({ event }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className="block p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-base">{event.title}</h3>
          <div className="flex gap-2 mt-1">
            <span className="text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
              {EVENT_TYPE_LABELS[event.eventType] || event.eventType}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(event.eventDate).toLocaleDateString('zh-CN')}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-green-600 dark:text-green-400">
            收 {Number(event.totalIncome).toFixed(2)}
          </p>
          <p className="text-sm text-red-600 dark:text-red-400">
            送 {Number(event.totalExpense).toFixed(2)}
          </p>
        </div>
      </div>
    </Link>
  );
}
