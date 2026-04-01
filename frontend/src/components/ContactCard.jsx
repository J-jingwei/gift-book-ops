import { Link } from 'react-router-dom';
import NetBadge from './NetBadge';

const RELATIONSHIP_LABELS = {
  FAMILY: '亲戚',
  FRIEND: '朋友',
  COLLEAGUE: '同事',
  NEIGHBOR: '邻居',
  OTHER: '其他',
};

export default function ContactCard({ contact }) {
  return (
    <Link
      to={`/contacts/${contact.id}`}
      className="block p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-medium text-base">{contact.name}</h3>
          <div className="flex gap-2 mt-1">
            {contact.relationship && (
              <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                {RELATIONSHIP_LABELS[contact.relationship] || contact.relationship}
              </span>
            )}
            {contact.region && (
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                {contact.region}
              </span>
            )}
          </div>
        </div>
        <div className="text-right">
          <NetBadge amount={contact.netAmount} />
          {contact.lastTransactionDate && (
            <p className="text-xs text-gray-400 mt-1">
              {new Date(contact.lastTransactionDate).toLocaleDateString('zh-CN')}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
