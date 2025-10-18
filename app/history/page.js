'use client';

import { useState, useEffect } from 'react';
import { formatDate, getScoreColor, getFolderBadge } from '@/lib/utils';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';

export default function HistoryPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [emailFilter, setEmailFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async (email = '') => {
    setLoading(true);
    setError(null);

    try {
      const url = email 
        ? `/api/history?email=${encodeURIComponent(email)}&limit=20`
        : '/api/history?limit=20';

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch history');
      }

      setTests(data.tests);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setEmailFilter(searchTerm.trim());
      fetchHistory(searchTerm.trim());
    } else {
      setEmailFilter('');
      fetchHistory();
    }
  };

  const handleClearFilter = () => {
    setSearchTerm('');
    setEmailFilter('');
    fetchHistory();
  };

  // Filter tests by search term locally (for test codes)
  const filteredTests = tests.filter(test => {
    if (!searchTerm) return true;
    return test.testCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
           test.userEmail.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="min-h-[calc(100vh-200px)] py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Test History</h1>
          <p className="text-gray-600">View and manage your previous email deliverability tests</p>
        </div>

        {/* Search Bar */}
        <div className="card mb-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by email or test code..."
                className="input"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn btn-primary flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span>Search</span>
              </button>
              {(searchTerm || emailFilter) && (
                <button
                  type="button"
                  onClick={handleClearFilter}
                  className="btn btn-secondary"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {emailFilter && (
            <div className="mt-4 inline-flex items-center space-x-2 bg-primary-50 text-primary-700 px-3 py-2 rounded-lg text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span>Filtering by: <strong>{emailFilter}</strong></span>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-6 flex items-start space-x-3">
            <svg className="w-6 h-6 text-danger-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <h4 className="text-sm font-medium text-danger-800">Error</h4>
              <p className="text-sm text-danger-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <LoadingSpinner message="Loading test history..." />
        )}

        {/* Empty State */}
        {!loading && !error && filteredTests.length === 0 && (
          <EmptyState
            icon="📭"
            title="No Tests Found"
            description={searchTerm ? "No tests match your search criteria. Try a different search term." : "You haven't run any tests yet. Start your first deliverability test now!"}
            actionText={!searchTerm ? "Start New Test" : null}
            actionHref={!searchTerm ? "/" : null}
          />
        )}

        {/* Tests Grid */}
        {!loading && !error && filteredTests.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTests.map((test) => {
              const scoreColor = getScoreColor(test.deliverabilityScore);
              
              return (
                <div key={test.testCode} className="card card-hover">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-mono text-lg font-bold text-gray-900">
                        {test.testCode}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(test.createdAt)}
                      </p>
                    </div>
                    <div className={`text-2xl font-bold ${scoreColor}`}>
                      {test.deliverabilityScore}%
                    </div>
                  </div>

                  {/* Email */}
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <p className="text-sm text-gray-600 flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="truncate">{test.userEmail}</span>
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center bg-success-50 rounded-lg py-2">
                      <p className="text-xl font-bold text-success-600">{test.inboxCount}</p>
                      <p className="text-xs text-success-700">Inbox</p>
                    </div>
                    <div className="text-center bg-warning-50 rounded-lg py-2">
                      <p className="text-xl font-bold text-warning-600">{test.promotionsCount}</p>
                      <p className="text-xs text-warning-700">Promo</p>
                    </div>
                    <div className="text-center bg-danger-50 rounded-lg py-2">
                      <p className="text-xl font-bold text-danger-600">{test.spamCount}</p>
                      <p className="text-xs text-danger-700">Spam</p>
                    </div>
                  </div>

                  {/* Action */}
                  
                  <a  href={`/report/${test.testCode}`}
                    className="block text-center btn btn-secondary w-full text-sm"
                  >
                    View Report
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Info */}
        {!loading && !error && filteredTests.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Showing {filteredTests.length} test{filteredTests.length !== 1 ? 's' : ''}
              {emailFilter && ` for ${emailFilter}`}
            </p>
          </div>
        )}

        {/* Call to Action */}
        {!loading && !error && filteredTests.length > 0 && (
          <div className="mt-8 text-center">
            
              <a href="/"
              className="btn btn-primary inline-flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Run New Test</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}