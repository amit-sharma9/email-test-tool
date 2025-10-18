'use client';

import { useState } from 'react';
import TestCreator from '@/components/TestCreator';
import TestInstructions from '@/components/TestInstructions';
import LoadingSpinner from '@/components/LoadingSpinner';
import TestResults from '@/components/TestResults';

export default function Home() {
  const [step, setStep] = useState('create'); // create, instructions, checking, results
  const [testData, setTestData] = useState(null);
  const [error, setError] = useState(null);

  // Handle test creation
  const handleTestCreated = (data) => {
    setTestData(data);
    setStep('instructions');
  };

  // Handle starting the check
  const handleStartCheck = async () => {
    setStep('checking');
    setError(null);

    try {
      const response = await fetch('/api/test/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ testCode: testData.testCode }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to check emails');
      }

      // Update test data with results
      setTestData({
        ...testData,
        ...data.test,
      });
      
      setStep('results');

    } catch (err) {
      setError(err.message);
      setStep('instructions');
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] py-8">
      {/* Error Banner */}
      {error && (
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 flex items-start space-x-3 animate-fade-in">
            <svg className="w-6 h-6 text-danger-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-medium text-danger-800">Error</h4>
              <p className="text-sm text-danger-700 mt-1">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-danger-600 hover:text-danger-800"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Step: Create Test */}
      {step === 'create' && (
        <TestCreator onTestCreated={handleTestCreated} />
      )}

      {/* Step: Test Instructions */}
      {step === 'instructions' && testData && (
        <TestInstructions 
          testData={testData}
          onStartCheck={handleStartCheck}
        />
      )}

      {/* Step: Checking Emails */}
      {step === 'checking' && (
        <LoadingSpinner 
          message="Checking Email Deliverability"
          subMessage="Please wait while we check all test inboxes. This may take a few moments..."
        />
      )}

      {/* Step: Show Results */}
      {step === 'results' && testData && (
        <TestResults testData={testData} />
      )}
    </div>
  );
}