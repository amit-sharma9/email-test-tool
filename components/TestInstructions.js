'use client';

import { useState } from 'react';
import { copyToClipboard } from '@/lib/utils';

export default function TestInstructions({ testData, onStartCheck }) {
  const [copied, setCopied] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(null);
  const [checking, setChecking] = useState(false);

  const handleCopyCode = async () => {
    const success = await copyToClipboard(testData.testCode);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyEmail = async (email) => {
    const success = await copyToClipboard(email);
    if (success) {
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    }
  };

  const handleCopyAllEmails = async () => {
    const allEmails = testData.testInboxes.join(', ');
    const success = await copyToClipboard(allEmails);
    if (success) {
      setCopiedEmail('all');
      setTimeout(() => setCopiedEmail(null), 2000);
    }
  };

  const handleStartCheck = async () => {
    setChecking(true);
    await onStartCheck();
    // Don't set checking to false - parent will handle navigation
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Success Message */}
      <div className="card bg-gradient-to-br from-success-50 to-success-100 border-success-200">
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-success-600 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-success-900 mb-1">Test Created Successfully!</h3>
            <p className="text-success-700">Your unique test code has been generated. Follow the instructions below to complete your email deliverability test.</p>
          </div>
        </div>
      </div>

      {/* Test Code Display */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Your Test Code</h3>
        <div className="bg-gradient-to-br from-primary-50 to-purple-50 rounded-xl p-6 border-2 border-primary-200">
          <p className="text-sm text-gray-600 mb-2">Include this code in your email subject or body:</p>
          <div className="flex items-center justify-between bg-white rounded-lg p-4 shadow-sm">
            <code className="text-3xl font-bold text-primary-600 tracking-wider">
              {testData.testCode}
            </code>
            <button
              onClick={handleCopyCode}
              className="btn btn-secondary flex items-center space-x-2"
            >
              {copied ? (
                <>
                  <svg className="w-5 h-5 text-success-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-success-600 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Test Inboxes */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Send Your Email To These Inboxes</h3>
          <button
            onClick={handleCopyAllEmails}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center space-x-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span>{copiedEmail === 'all' ? 'Copied!' : 'Copy All'}</span>
          </button>
        </div>
        
        <div className="space-y-3">
          {testData.testInboxes.map((email, index) => {
            const provider = email.includes('gmail') ? 'Gmail' : 
                           email.includes('outlook') ? 'Outlook' : 'Yahoo';
            const providerColor = email.includes('gmail') ? 'bg-red-50 text-red-700' : 
                                 email.includes('outlook') ? 'bg-blue-50 text-blue-700' : 
                                 'bg-purple-50 text-purple-700';
            
            return (
              <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-mono text-gray-900">{email}</p>
                    <span className={`inline-block text-xs font-medium px-2 py-1 rounded mt-1 ${providerColor}`}>
                      {provider}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleCopyEmail(email)}
                  className="text-gray-600 hover:text-primary-600 transition-colors"
                >
                  {copiedEmail === email ? (
                    <svg className="w-5 h-5 text-success-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Instructions */}
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center space-x-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Instructions</span>
        </h3>
        <ol className="space-y-3 text-blue-800">
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
            <p>Compose a new email from your email account</p>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
            <p>Add all 5 test inbox addresses to the "To" field (or copy them one by one)</p>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</span>
            <p>Include your test code <strong>({testData.testCode})</strong> in the subject line or email body</p>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">4</span>
            <p>Send the email and wait a few seconds for delivery</p>
          </li>
          <li className="flex items-start space-x-3">
            <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">5</span>
            <p>Click "Check Results" below to see where your email landed</p>
          </li>
        </ol>
      </div>

      {/* Action Button */}
      <div className="text-center">
        <button
          onClick={handleStartCheck}
          disabled={checking}
          className="btn btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center space-x-2"
        >
          {checking ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Checking Inboxes...</span>
            </>
          ) : (
            <>
              <span>Check Results</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </>
          )}
        </button>
        <p className="text-sm text-gray-500 mt-3">
          Make sure you've sent the email before checking results
        </p>
      </div>
    </div>
  );
}