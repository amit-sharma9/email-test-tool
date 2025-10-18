import nodemailer from 'nodemailer';

/**
 * Email Sender Class
 * Handles sending report emails to users
 */
class EmailSender {
  constructor() {
    // Create transporter using Gmail SMTP
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  /**
   * Verify the transporter connection
   */
  async verify() {
    try {
      await this.transporter.verify();
      console.log('✅ Email transporter is ready');
      return true;
    } catch (error) {
      console.error('❌ Email transporter error:', error);
      return false;
    }
  }

  /**
   * Generate HTML email template for the report
   */
  generateReportHTML(testData) {
    const { testCode, deliverabilityScore, results, reportUrl } = testData;

    // Calculate counts
    const inboxCount = results.filter(r => r.folder === 'inbox').length;
    const spamCount = results.filter(r => r.folder === 'spam').length;
    const promotionsCount = results.filter(r => r.folder === 'promotions').length;
    const notReceivedCount = results.filter(r => r.status === 'not_received').length;

    // Determine score color
    let scoreColor = '#ef4444'; // red
    if (deliverabilityScore >= 70) scoreColor = '#22c55e'; // green
    else if (deliverabilityScore >= 40) scoreColor = '#f59e0b'; // orange

    // Generate results rows
    const resultsHTML = results.map(result => {
      let statusBadge = '';
      let folderBadge = '';

      // Status badge
      if (result.status === 'received') {
        statusBadge = '<span style="background: #dcfce7; color: #16a34a; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Received</span>';
      } else if (result.status === 'not_received') {
        statusBadge = '<span style="background: #fee2e2; color: #dc2626; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Not Received</span>';
      } else {
        statusBadge = '<span style="background: #fef3c7; color: #d97706; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">Error</span>';
      }

      // Folder badge
      if (result.folder === 'inbox') {
        folderBadge = '<span style="background: #dcfce7; color: #16a34a; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">📥 Inbox</span>';
      } else if (result.folder === 'spam') {
        folderBadge = '<span style="background: #fee2e2; color: #dc2626; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">🚫 Spam</span>';
      } else if (result.folder === 'promotions') {
        folderBadge = '<span style="background: #fef3c7; color: #d97706; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">🏷️ Promotions</span>';
      } else {
        folderBadge = '<span style="background: #f3f4f6; color: #6b7280; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">❌ Not Found</span>';
      }

      return `
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <td style="padding: 16px; font-size: 14px; color: #374151;">${result.inbox}</td>
          <td style="padding: 16px; text-align: center;">${statusBadge}</td>
          <td style="padding: 16px; text-align: center;">${folderBadge}</td>
        </tr>
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Deliverability Report</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">📧 Email Deliverability Report</h1>
                    <p style="margin: 10px 0 0 0; color: #dbeafe; font-size: 14px;">Test Code: <strong>${testCode}</strong></p>
                  </td>
                </tr>

                <!-- Score Section -->
                <tr>
                  <td style="padding: 40px 30px; text-align: center; background-color: #f9fafb;">
                    <div style="display: inline-block; background-color: #ffffff; padding: 30px 40px; border-radius: 12px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);">
                      <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Deliverability Score</p>
                      <h2 style="margin: 0; color: ${scoreColor}; font-size: 48px; font-weight: 700;">${deliverabilityScore}%</h2>
                    </div>
                  </td>
                </tr>

                <!-- Summary Stats -->
                <tr>
                  <td style="padding: 0 30px 30px 30px;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td width="25%" style="text-align: center; padding: 20px; background-color: #f0fdf4; border-radius: 8px;">
                          <p style="margin: 0 0 5px 0; color: #16a34a; font-size: 24px; font-weight: 700;">${inboxCount}</p>
                          <p style="margin: 0; color: #16a34a; font-size: 12px; font-weight: 600;">Inbox</p>
                        </td>
                        <td width="5%"></td>
                        <td width="25%" style="text-align: center; padding: 20px; background-color: #fffbeb; border-radius: 8px;">
                          <p style="margin: 0 0 5px 0; color: #d97706; font-size: 24px; font-weight: 700;">${promotionsCount}</p>
                          <p style="margin: 0; color: #d97706; font-size: 12px; font-weight: 600;">Promotions</p>
                        </td>
                        <td width="5%"></td>
                        <td width="25%" style="text-align: center; padding: 20px; background-color: #fef2f2; border-radius: 8px;">
                          <p style="margin: 0 0 5px 0; color: #dc2626; font-size: 24px; font-weight: 700;">${spamCount}</p>
                          <p style="margin: 0; color: #dc2626; font-size: 12px; font-weight: 600;">Spam</p>
                        </td>
                        <td width="5%"></td>
                        <td width="25%" style="text-align: center; padding: 20px; background-color: #f3f4f6; border-radius: 8px;">
                          <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 24px; font-weight: 700;">${notReceivedCount}</p>
                          <p style="margin: 0; color: #6b7280; font-size: 12px; font-weight: 600;">Not Received</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Results Table -->
                <tr>
                  <td style="padding: 0 30px 40px 30px;">
                    <h3 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">Detailed Results</h3>
                    <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
                      <thead>
                        <tr style="background-color: #f9fafb;">
                          <th style="padding: 16px; text-align: left; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Inbox</th>
                          <th style="padding: 16px; text-align: center; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Status</th>
                          <th style="padding: 16px; text-align: center; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px;">Folder</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${resultsHTML}
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- CTA Button -->
                <tr>
                  <td style="padding: 0 30px 40px 30px; text-align: center;">
                    <a href="${reportUrl}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">View Full Report Online</a>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="padding: 30px; background-color: #f9fafb; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">Thank you for using Email Deliverability Test</p>
                    <p style="margin: 0; color: #9ca3af; font-size: 12px;">This report will be available for 7 days</p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  /**
   * Send the report email to the user
   */
  async sendReport(userEmail, testData) {
    try {
      const htmlContent = this.generateReportHTML(testData);

      const mailOptions = {
        from: `"Email Deliverability Test" <${process.env.SMTP_USER}>`,
        to: userEmail,
        subject: `📊 Your Email Deliverability Report - Test ${testData.testCode}`,
        html: htmlContent,
        text: `Your email deliverability test is complete!\n\nTest Code: ${testData.testCode}\nDeliverability Score: ${testData.deliverabilityScore}%\n\nView full report: ${testData.reportUrl}`,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Report email sent:', info.messageId);
      
      return {
        success: true,
        messageId: info.messageId,
      };

    } catch (error) {
      console.error('❌ Error sending report email:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

export default EmailSender;