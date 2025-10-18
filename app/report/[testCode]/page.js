import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import TestResults from '@/components/TestResults';

// Generate metadata for the page
export async function generateMetadata({ params }) {
  return {
    title: `Email Test Report - ${params.testCode}`,
    description: 'View your email deliverability test results',
  };
}

// This is a Server Component - fetches data directly
export default async function ReportPage({ params }) {
  const { testCode } = params;

  // Connect to database
  await connectDB();

  // Find the test
  const test = await Test.findOne({ testCode: testCode.toUpperCase() }).lean();

  // If test not found, show 404
  if (!test) {
    notFound();
  }

  // Convert MongoDB ObjectId to string for serialization
  const testData = {
    testCode: test.testCode,
    userEmail: test.userEmail,
    status: test.status,
    deliverabilityScore: test.deliverabilityScore,
    results: test.results.map(r => ({
      inbox: r.inbox,
      provider: r.provider,
      status: r.status,
      folder: r.folder,
      emailSubject: r.emailSubject,
    })),
    reportUrl: test.reportUrl,
    createdAt: test.createdAt.toISOString(),
    completedAt: test.completedAt ? test.completedAt.toISOString() : null,
    inboxCount: test.results.filter(r => r.folder === 'inbox').length,
    spamCount: test.results.filter(r => r.folder === 'spam').length,
    promotionsCount: test.results.filter(r => r.folder === 'promotions').length,
  };

  // If test is not completed, show message
  if (test.status !== 'completed') {
    return (
      <div className="min-h-[calc(100vh-200px)] py-8">
        <div className="card max-w-2xl mx-auto text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Test In Progress</h2>
          <p className="text-gray-600 mb-6">
            This test is currently being processed. Please check back in a few minutes.
          </p>
          <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-primary-600 rounded-full animate-pulse"></div>
            <span>Status: {test.status}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] py-8">
      {/* Report Header */}
      <div className="max-w-6xl mx-auto mb-8 text-center">
        <div className="inline-flex items-center space-x-2 bg-primary-100 text-primary-800 px-4 py-2 rounded-full text-sm font-medium mb-4">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>Shareable Report</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Email Deliverability Report
        </h1>
        <p className="text-gray-600">
          Test Code: <code className="bg-gray-100 px-2 py-1 rounded text-primary-600 font-mono">{testData.testCode}</code>
        </p>
      </div>

      {/* Results Component */}
      <TestResults testData={testData} />
    </div>
  );
}