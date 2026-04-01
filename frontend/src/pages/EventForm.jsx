import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEvent } from '../api/events';

const EVENT_TYPES = [
  { value: 'WEDDING', label: '婚礼' },
  { value: 'FUNERAL', label: '葬礼' },
  { value: 'BIRTHDAY', label: '生日' },
  { value: 'FULL_MOON', label: '满月' },
  { value: 'GRADUATION', label: '升学' },
  { value: 'OTHER', label: '其他' },
];

export default function EventForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '', eventType: 'WEDDING', eventDate: new Date().toISOString().split('T')[0], description: '',
  });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      navigate('/events');
    },
    onError: (err) => setError(err.response?.data?.error || '创建失败'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  const set = (field, value) => setForm({ ...form, [field]: value });

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">新增事件</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-medium mb-1">事件名称 *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="如：儿子婚礼"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">事件类型</label>
          <select
            value={form.eventType}
            onChange={(e) => set('eventType', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">日期 *</label>
          <input
            type="date"
            required
            value={form.eventDate}
            onChange={(e) => set('eventDate', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">备注</label>
          <textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base"
          />
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium min-h-[44px] disabled:opacity-50"
          >
            {mutation.isPending ? '创建中...' : '创建'}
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
