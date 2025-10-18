import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import connectDB from '@/lib/mongodb';
import Test from '@/models/Test';

/**
 * POST /api/test/create
 * Creates a new email deliverability test
 * Body: { userEmail: string }
 */
export async function POST(request) {
  try {
    // Parse request body
    const body = await request.json();
    const { userEmail } = body;

    // Validate email
    if (!userEmail || !userEmail.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email address is required' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Generate unique test code (8 characters, easy to type)
    const testCode = nanoid(8).toUpperCase();

    // Get test inbox addresses from environment
    const testInboxes = [
      { email: process.env.TEST_GMAIL_1, provider: 'gmail' },
      { email: process.env.TEST_GMAIL_2, provider: 'gmail' },
      { email: process.env.TEST_OUTLOOK_1, provider: 'outlook' },
      { email: process.env.TEST_OUTLOOK_2, provider: 'outlook' },
      { email: process.env.TEST_YAHOO_1, provider: 'yahoo' },
    ].filter(inbox => inbox.email); // Filter out any undefined inboxes

    // Create test document
    const test = new Test({
      testCode,
      userEmail: userEmail.toLowerCase().trim(),
      status: 'pending',
      results: testInboxes.map(inbox => ({
        inbox: inbox.email,
        provider: inbox.provider,
        status: 'pending',
        folder: 'not_found',
      })),
      deliverabilityScore: 0,
      reportUrl: `${process.env.NEXT_PUBLIC_APP_URL}/report/${testCode}`,
    });

    // Save to database
    await test.save();

    console.log(`✅ Test created: ${testCode} for ${userEmail}`);

    // Return success response
    return NextResponse.json({
      success: true,
      testCode,
      testInboxes: testInboxes.map(i => i.email),
      reportUrl: test.reportUrl,
      message: 'Test created successfully. Send your email to the test inboxes with this code in the subject or body.',
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating test:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to create test',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/test/create
 * Returns method not allowed
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to create a test.' },
    { status: 405 }
  );
}