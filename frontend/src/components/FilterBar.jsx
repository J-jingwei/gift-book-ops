import { useState } from 'react';

const RELATIONSHIPS = [
  { value: '', label: '全部关系' },
  { value: 'FAMILY', label: '亲戚' },
  { value: 'FRIEND', label: '朋友' },
  { value: 'COLLEAGUE', label: '同事' },
  { value: 'NEIGHBOR', label: '邻居' },
  { value: 'OTHER', label: '其他' },
];

export default function FilterBar({ onFilter, regions = [] }) {
  const [search, setSearch] = useState('');
  const [relationship, setRelationship] = useState('');
  const [region, setRegion] = useState('');

  const handleChange = (field, value) => {
    const state = { search, relationship, region, [field]: value };
    if (field === 'search') setSearch(value);
    if (field === 'relationship') setRelationship(value);
    if (field === 'region') setRegion(value);
    onFilter(state);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4">
      <input
        type="text"
        placeholder="搜索姓名..."
        value={search}
        onChange={(e) => handleChange('search', e.target.value)}
        className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
      />
      <select
        value={relationship}
        onChange={(e) => handleChange('relationship', e.target.value)}
        className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
      >
        {RELATIONSHIPS.map((r) => (
          <option key={r.value} value={r.value}>{r.label}</option>
        ))}
      </select>
      <select
        value={region}
        onChange={(e) => handleChange('region', e.target.value)}
        className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base min-h-[44px]"
      >
        <option value="">全部地域</option>
        {regions.map((r) => (
          <option key={r} value={r}>{r}</option>
        ))}
      </select>
    </div>
  );
}
