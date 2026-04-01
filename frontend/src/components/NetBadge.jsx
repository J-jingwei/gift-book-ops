export default function NetBadge({ amount }) {
  const value = Number(amount);
  let colorClass = 'text-gray-500 dark:text-gray-400';
  let prefix = '';

  if (value > 0) {
    colorClass = 'text-green-600 dark:text-green-400';
    prefix = '+';
  } else if (value < 0) {
    colorClass = 'text-red-600 dark:text-red-400';
  }

  return (
    <span className={`font-semibold ${colorClass}`}>
      {prefix}{value.toFixed(2)}
    </span>
  );
}
