import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: '总览', icon: '📊' },
  { to: '/contacts', label: '联系人', icon: '👥' },
  { to: '/events', label: '事件', icon: '🎉' },
  { to: '/transactions/new', label: '记账', icon: '✏️' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 md:hidden z-50">
      <div className="flex justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 px-3 min-w-[64px] min-h-[48px] text-xs ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`
            }
          >
            <span className="text-xl mb-0.5">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
