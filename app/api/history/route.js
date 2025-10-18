import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

/**
 * GET /api/history
 * Gets recent test history
 * Query params: email (optional), limit (optional)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');
    const limit = parseInt(searchParams.get('limit')) || 10;

    // Connect to database
    await connectDB();

    let query = {};
    
    // If email provided, filter by user email
    if (email) {
      query.userEmail = email.toLowerCase().trim();
    }

    // Only show completed or failed tests
    query.status = { $in: ['completed', 'failed'] };

    // Find tests
    const tests = await Test.find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 50)) // Max 50 results
      .select('testCode userEmail status deliverabilityScore results createdAt completedAt reportUrl');

    // Format results
    const formattedTests = tests.map(test => ({
      testCode: test.testCode,
      userEmail: test.userEmail,
      status: test.status,
      deliverabilityScore: test.deliverabilityScore,
      inboxCount: test.results.filter(r => r.folder === 'inbox').length,
      spamCount: test.results.filter(r => r.folder === 'spam').length,
      promotionsCount: test.results.filter(r => r.folder === 'promotions').length,
      createdAt: test.createdAt,
      completedAt: test.completedAt,
      reportUrl: test.reportUrl,
    }));

    return NextResponse.json({
      success: true,
      count: formattedTests.length,
      tests: formattedTests,
    });

  } catch (error) {
    console.error('Error fetching history:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch test history',
        details: error.message 
      },
      { status: 500 }
    );
  }
}