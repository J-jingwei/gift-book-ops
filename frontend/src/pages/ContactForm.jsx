import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createContact } from '../api/contacts';

const RELATIONSHIPS = [
  { value: 'FAMILY', label: '亲戚' },
  { value: 'FRIEND', label: '朋友' },
  { value: 'COLLEAGUE', label: '同事' },
  { value: 'NEIGHBOR', label: '邻居' },
  { value: 'OTHER', label: '其他' },
];

export default function ContactForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '', phone: '', address: '', relationship: 'OTHER', region: '', notes: '',
  });
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: createContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      navigate('/contacts');
    },
    onError: (err) => {
      setError(err.response?.data?.error || '创建失败');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  const set = (field, value) => setForm({ ...form, [field]: value });

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">新增联系人</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-medium mb-1">姓名 *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">关系类型</label>
          <select
            value={form.relationship}
            onChange={(e) => set('relationship', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          >
            {RELATIONSHIPS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">地域来源</label>
          <input
            type="text"
            value={form.region}
            onChange={(e) => set('region', e.target.value)}
            placeholder="如：本村、外村、城里、外地"
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">电话</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">地址</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => set('address', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">备注</label>
          <textarea
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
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
