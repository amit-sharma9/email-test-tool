/**
 * Format date to readable string
 */
export function formatDate(date) {
  if (!date) return 'N/A';
  
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return d.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

/**
 * Format date to full string
 */
export function formatDateTime(date) {
  if (!date) return 'N/A';
  
  const d = new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
}

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Get score color class
 */
export function getScoreColor(score) {
  if (score >= 70) return 'text-success-600';
  if (score >= 40) return 'text-warning-600';
  return 'text-danger-600';
}

/**
 * Get score background color class
 */
export function getScoreBgColor(score) {
  if (score >= 70) return 'bg-success-50';
  if (score >= 40) return 'bg-warning-50';
  return 'bg-danger-50';
}

/**
 * Get folder badge styling
 */
export function getFolderBadge(folder) {
  switch (folder) {
    case 'inbox':
      return {
        text: '📥 Inbox',
        className: 'badge-success',
      };
    case 'spam':
      return {
        text: '🚫 Spam',
        className: 'badge-danger',
      };
    case 'promotions':
      return {
        text: '🏷️ Promotions',
        className: 'badge-warning',
      };
    default:
      return {
        text: '❌ Not Found',
        className: 'badge badge-info',
      };
  }
}

/**
 * Get status badge styling
 */
export function getStatusBadge(status) {
  switch (status) {
    case 'completed':
      return {
        text: 'Completed',
        className: 'badge-success',
      };
    case 'processing':
      return {
        text: 'Processing',
        className: 'badge-warning',
      };
    case 'pending':
      return {
        text: 'Pending',
        className: 'badge-info',
      };
    case 'failed':
      return {
        text: 'Failed',
        className: 'badge-danger',
      };
    default:
      return {
        text: status,
        className: 'badge',
      };
  }
}

/**
 * Calculate time remaining
 */
export function getTimeRemaining(expiresAt) {
  if (!expiresAt) return 'Unknown';
  
  const now = new Date();
  const expires = new Date(expiresAt);
  const diffMs = expires - now;
  
  if (diffMs < 0) return 'Expired';
  
  const diffDays = Math.floor(diffMs / 86400000);
  const diffHours = Math.floor((diffMs % 86400000) / 3600000);
  
  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
  return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
}