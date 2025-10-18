'use client';

export default function EmptyState({ 
  icon = '📭', 
  title = 'No data found', 
  description = 'There is nothing to display here yet.',
  actionText = null,
  actionHref = null 
}) {
  return (
    <div className="card max-w-md mx-auto text-center py-12">
      {/* Icon */}
      <div className="text-6xl mb-4">
        {icon}
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold text-gray-900 mb-2">
        {title}
      </h3>

      {/* Description */}
      <p className="text-gray-600 mb-6">
        {description}
      </p>

      {/* Optional Action Button */}
      {actionText && actionHref && (
        <a
          href={actionHref}
          className="btn btn-primary inline-flex items-center space-x-2"
        >
          <span>{actionText}</span>
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </a>
      )}
    </div>
  );
}
