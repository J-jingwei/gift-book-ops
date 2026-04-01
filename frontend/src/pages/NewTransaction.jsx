import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTransaction } from '../api/transactions';
import { getContacts } from '../api/contacts';
import { getEvents } from '../api/events';

export default function NewTransaction() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    contactId: searchParams.get('contactId') || '',
    eventId: '',
    direction: 'INCOME',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    reason: '',
    isReciprocated: false,
    notes: '',
  });
  const [contactSearch, setContactSearch] = useState('');
  const [error, setError] = useState('');

  const { data: contactsData } = useQuery({
    queryKey: ['contacts', 'all', contactSearch],
    queryFn: () => getContacts({ search: contactSearch, limit: 100 }),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['events', 'all'],
    queryFn: () => getEvents({ limit: 100 }),
  });

  const contacts = contactsData?.data || [];
  const events = eventsData?.data || [];

  const mutation = useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      navigate(-1);
    },
    onError: (err) => setError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || '创建失败'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.contactId) {
      setError('请选择联系人');
      return;
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setError('请输入有效金额');
      return;
    }
    mutation.mutate({
      ...form,
      amount: Number(form.amount),
      eventId: form.eventId || null,
    });
  };

  const set = (field, value) => setForm({ ...form, [field]: value });

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">快速记账</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        {/* 收/送切换 */}
        <div>
          <label className="block text-sm font-medium mb-2">类型</label>
          <div className="flex rounded-lg overflow-hidden border border-gray-300 dark:border-gray-600">
            <button
              type="button"
              onClick={() => set('direction', 'INCOME')}
              className={`flex-1 py-2.5 text-center font-medium min-h-[44px] transition-colors ${
                form.direction === 'INCOME'
                  ? 'bg-green-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              收礼
            </button>
            <button
              type="button"
              onClick={() => set('direction', 'EXPENSE')}
              className={`flex-1 py-2.5 text-center font-medium min-h-[44px] transition-colors ${
                form.direction === 'EXPENSE'
                  ? 'bg-red-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              送礼
            </button>
          </div>
        </div>

        {/* 联系人选择 */}
        <div>
          <label className="block text-sm font-medium mb-1">联系人 *</label>
          <input
            type="text"
            placeholder="搜索联系人..."
            value={contactSearch}
            onChange={(e) => setContactSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px] mb-2"
          />
          <select
            value={form.contactId}
            onChange={(e) => set('contactId', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          >
            <option value="">-- 选择联系人 --</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* 金额 */}
        <div>
          <label className="block text-sm font-medium mb-1">金额 *</label>
          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            placeholder="0.00"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px] text-xl font-bold"
          />
        </div>

        {/* 日期 */}
        <div>
          <label className="block text-sm font-medium mb-1">日期</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>

        {/* 关联事件 */}
        <div>
          <label className="block text-sm font-medium mb-1">关联事件（可选）</label>
          <select
            value={form.eventId}
            onChange={(e) => set('eventId', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          >
            <option value="">-- 不关联事件 --</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </select>
        </div>

        {/* 事由 */}
        <div>
          <label className="block text-sm font-medium mb-1">事由</label>
          <input
            type="text"
            value={form.reason}
            onChange={(e) => set('reason', e.target.value)}
            placeholder="如：结婚、满月"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>

        {/* 备注 */}
        <div>
          <label className="block text-sm font-medium mb-1">备注</label>
          <textarea
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base"
          />
        </div>

        {/* 还礼标记 */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={form.isReciprocated}
              onChange={(e) => set('isReciprocated', e.target.checked)}
              className="w-5 h-5 rounded"
            />
            <span className="text-sm">已还礼</span>
          </label>
          <span className="text-xs text-gray-400">此标记不影响金额统计</span>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium min-h-[44px] disabled:opacity-50"
          >
            {mutation.isPending ? '提交中...' : '提交'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg min-h-[44px]"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
