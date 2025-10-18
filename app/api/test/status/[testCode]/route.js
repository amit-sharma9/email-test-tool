import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

/**
 * GET /api/test/status/:testCode
 * Gets the current status and results of a test
 */
export async function GET(request, { params }) {
  try {
    const { testCode } = params;

    // Validate test code
    if (!testCode) {
      return NextResponse.json(
        { error: 'Test code is required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Find the test
    const test = await Test.findOne({ testCode: testCode.toUpperCase() });

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    // Return test data
    return NextResponse.json({
      success: true,
      test: {
        testCode: test.testCode,
        userEmail: test.userEmail,
        status: test.status,
        results: test.results,
        deliverabilityScore: test.deliverabilityScore,
        reportUrl: test.reportUrl,
        reportSent: test.reportSent,
        createdAt: test.createdAt,
        completedAt: test.completedAt,
        inboxCount: test.inboxCount,
        spamCount: test.spamCount,
        promotionsCount: test.promotionsCount,
      }
    });

  } catch (error) {
    console.error('Error fetching test status:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch test status',
        details: error.message 
      },
      { status: 500 }
    );
  }
}