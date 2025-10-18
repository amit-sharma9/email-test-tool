import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';
import EmailChecker from '@/lib/emailChecker';
import EmailSender from '@/lib/emailSender';

/**
 * POST /api/test/check
 * Checks all test inboxes for the email with test code
 * Body: { testCode: string }
 */
export async function POST(request) {
  try {
    // Parse request body
    const body = await request.json();
    const { testCode } = body;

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
        { error: 'Test not found. Please check your test code.' },
        { status: 404 }
      );
    }

    // Check if test is already completed
    if (test.status === 'completed') {
      return NextResponse.json({
        success: true,
        message: 'Test already completed',
        test: {
          testCode: test.testCode,
          status: test.status,
          results: test.results,
          deliverabilityScore: test.deliverabilityScore,
          reportUrl: test.reportUrl,
        }
      });
    }

    // Update status to processing
    test.status = 'processing';
    await test.save();

    console.log(`🔍 Starting email check for test: ${testCode}`);

    // Initialize email checker
    const emailChecker = new EmailChecker();

    // Check all inboxes
    const checkResults = await emailChecker.checkAllInboxes(testCode);

    // Update test results
    test.results = checkResults;

    // Calculate deliverability score
    test.calculateScore();

    // Mark as completed
    test.status = 'completed';
    test.completedAt = new Date();

    await test.save();

    console.log(`✅ Test completed: ${testCode} - Score: ${test.deliverabilityScore}%`);

    // Send report email to user (async, don't wait)
    sendReportEmail(test);

    // Return results
    return NextResponse.json({
      success: true,
      message: 'Email check completed successfully',
      test: {
        testCode: test.testCode,
        status: test.status,
        results: test.results,
        deliverabilityScore: test.deliverabilityScore,
        reportUrl: test.reportUrl,
        inboxCount: test.inboxCount,
        spamCount: test.spamCount,
        promotionsCount: test.promotionsCount,
      }
    });

  } catch (error) {
    console.error('Error checking test:', error);
    
    // Try to update test status to failed
    try {
      if (body?.testCode) {
        await connectDB();
        await Test.findOneAndUpdate(
          { testCode: body.testCode.toUpperCase() },
          { status: 'failed' }
        );
      }
    } catch (updateError) {
      console.error('Error updating test status:', updateError);
    }

    return NextResponse.json(
      { 
        error: 'Failed to check emails',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

/**
 * Helper function to send report email
 * Runs asynchronously without blocking the response
 */
async function sendReportEmail(test) {
  try {
    const emailSender = new EmailSender();
    
    const testData = {
      testCode: test.testCode,
      deliverabilityScore: test.deliverabilityScore,
      results: test.results,
      reportUrl: test.reportUrl,
    };

    const result = await emailSender.sendReport(test.userEmail, testData);

    if (result.success) {
      test.reportSent = true;
      await test.save();
      console.log(`📧 Report email sent to ${test.userEmail}`);
    }
  } catch (error) {
    console.error('Error sending report email:', error);
  }
}

/**
 * GET /api/test/check
 * Returns method not allowed
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to check a test.' },
    { status: 405 }
  );
}