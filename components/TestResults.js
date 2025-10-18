'use client';

import { getFolderBadge, getScoreColor, getScoreBgColor, copyToClipboard } from '@/lib/utils';
import { useState } from 'react';

export default function TestResults({ testData }) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCopyUrl = async () => {
    const success = await copyToClipboard(testData.reportUrl);
    if (success) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  // Calculate counts
  const inboxCount = testData.inboxCount || 0;
  const spamCount = testData.spamCount || 0;
  const promotionsCount = testData.promotionsCount || 0;
  const notReceivedCount = testData.results.filter(r => r.status === 'not_received').length;

  // Get score styling
  const scoreColor = getScoreColor(testData.deliverabilityScore);
  const scoreBgColor = getScoreBgColor(testData.deliverabilityScore);

  // Determine score message
  let scoreMessage = '';
  let scoreIcon = '';
  if (testData.deliverabilityScore >= 70) {
    scoreMessage = 'Excellent deliverability! Your emails are landing in inboxes.';
    scoreIcon = '🎉';
  } else if (testData.deliverabilityScore >= 40) {
    scoreMessage = 'Good deliverability, but there\'s room for improvement.';
    scoreIcon = '👍';
  } else {
    scoreMessage = 'Poor deliverability. Your emails may need optimization.';
    scoreIcon = '⚠️';
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Test Results</h2>
        <p className="text-gray-600">Here's where your email landed across different providers</p>
      </div>

      {/* Score Card */}
      <div className={`card text-center ${scoreBgColor} border-2`}>
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-2">
            Deliverability Score
          </p>
          <div className={`text-6xl font-bold mb-2 ${scoreColor}`}>
            {testData.deliverabilityScore}%
          </div>
          <p className="text-lg text-gray-700 flex items-center justify-center space-x-2">
            <span>{scoreIcon}</span>
            <span>{scoreMessage}</span>
          </p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
          <div className="text-center">
            <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-success-600">{inboxCount}</p>
            <p className="text-sm text-gray-600 font-medium">Inbox</p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-warning-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-warning-600">{promotionsCount}</p>
            <p className="text-sm text-gray-600 font-medium">Promotions</p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-danger-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-danger-600">{spamCount}</p>
            <p className="text-sm text-gray-600 font-medium">Spam</p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-gray-600">{notReceivedCount}</p>
            <p className="text-sm text-gray-600 font-medium">Not Received</p>
          </div>
        </div>
      </div>

      {/* Detailed Results Table */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Detailed Results</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                  Inbox
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                  Provider
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                  Status
                </th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                  Folder
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {testData.results.map((result, index) => {
                const folderBadge = getFolderBadge(result.folder);
                const providerColor = result.provider === 'gmail' ? 'bg-red-100 text-red-700' :
                                     result.provider === 'outlook' ? 'bg-blue-100 text-blue-700' :
                                     'bg-purple-100 text-purple-700';
                
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="font-mono text-sm text-gray-900">{result.inbox}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase ${providerColor}`}>
                        {result.provider}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {result.status === 'received' ? (
                        <span className="badge badge-success">
                          ✓ Received
                        </span>
                      ) : result.status === 'not_received' ? (
                        <span className="badge badge-danger">
                          ✗ Not Received
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          ! Error
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className={`badge ${folderBadge.className}`}>
                        {folderBadge.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Share Report */}
      <div className="card bg-gradient-to-br from-primary-50 to-purple-50 border-primary-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Share Your Report</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your report has been saved and is accessible via this shareable link:
            </p>
            <div className="flex items-center space-x-2 bg-white rounded-lg p-3 border border-gray-200">
              <input
                type="text"
                value={testData.reportUrl}
                readOnly
                className="flex-1 text-sm font-mono text-gray-700 bg-transparent border-none outline-none"
              />
              <button
                onClick={handleCopyUrl}
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {copiedUrl ? (
                  <span className="text-success-600 font-medium">Copied!</span>
                ) : (
                  'Copy Link'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Email Notification */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <svg className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Email Report Sent</h4>
            <p className="text-sm text-blue-800">
              A detailed report has been sent to <strong>{testData.userEmail}</strong>. 
              Please check your inbox (including spam folder) for the complete analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      {/* Actions */}
<div className="flex flex-col sm:flex-row gap-4 justify-center">
  <a
    href="/"
    className="btn btn-primary inline-flex items-center justify-center space-x-2"
  >
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
    <span>Run Another Test</span>
  </a>

  <a
    href="/history"
    className="btn btn-secondary inline-flex items-center justify-center space-x-2"
  >
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <span>View History</span>
  </a>
</div>
    </div>
  );
}