import { google } from 'googleapis';
import { Client } from '@microsoft/microsoft-graph-client';
import { ClientSecretCredential } from '@azure/identity';

/**
 * Gmail Email Checker
 * Uses Gmail API to search for emails with the test code
 */
class GmailChecker {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      process.env.GMAIL_REDIRECT_URI
    );
  }

  async checkInbox(testCode, emailAccount) {
    try {
      // Set credentials for the specific test account
      // In production, you'd store refresh tokens for each test account
      this.oauth2Client.setCredentials({
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
      });

      const gmail = google.gmail({ version: 'v1', auth: this.oauth2Client });

      // Search for email with test code in subject or body
      const query = `${testCode}`;
      
      const response = await gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: 1,
      });

      if (!response.data.messages || response.data.messages.length === 0) {
        return {
          status: 'not_received',
          folder: 'not_found',
          message: 'Email not found',
        };
      }

      // Get the full message details
      const messageId = response.data.messages[0].id;
      const message = await gmail.users.messages.get({
        userId: 'me',
        id: messageId,
      });

      // Determine which folder the email is in
      const labels = message.data.labelIds || [];
      let folder = 'inbox';

      if (labels.includes('SPAM')) {
        folder = 'spam';
      } else if (labels.includes('CATEGORY_PROMOTIONS')) {
        folder = 'promotions';
      } else if (labels.includes('INBOX')) {
        folder = 'inbox';
      }

      // Extract subject
      const headers = message.data.payload.headers;
      const subjectHeader = headers.find(h => h.name.toLowerCase() === 'subject');
      const subject = subjectHeader ? subjectHeader.value : 'No Subject';

      // Get received date
      const dateHeader = headers.find(h => h.name.toLowerCase() === 'date');
      const receivedAt = dateHeader ? new Date(dateHeader.value) : new Date();

      return {
        status: 'received',
        folder: folder,
        emailSubject: subject,
        receivedAt: receivedAt,
        message: 'Email found successfully',
      };

    } catch (error) {
      console.error('Gmail check error:', error);
      return {
        status: 'error',
        folder: 'not_found',
        errorMessage: error.message,
      };
    }
  }
}

/**
 * Outlook/Microsoft Email Checker
 * Uses Microsoft Graph API
 */
class OutlookChecker {
  constructor() {
    const credential = new ClientSecretCredential(
      process.env.MICROSOFT_TENANT_ID,
      process.env.MICROSOFT_CLIENT_ID,
      process.env.MICROSOFT_CLIENT_SECRET
    );

    this.client = Client.initWithMiddleware({
      authProvider: {
        getAccessToken: async () => {
          const token = await credential.getToken('https://graph.microsoft.com/.default');
          return token.token;
        },
      },
    });
  }

  async checkInbox(testCode, emailAccount) {
    try {
      // Search for messages containing the test code
      const messages = await this.client
        .api(`/users/${emailAccount}/messages`)
        .filter(`contains(subject,'${testCode}') or contains(body/content,'${testCode}')`)
        .top(1)
        .get();

      if (!messages.value || messages.value.length === 0) {
        return {
          status: 'not_received',
          folder: 'not_found',
          message: 'Email not found',
        };
      }

      const message = messages.value[0];

      // Determine folder
      let folder = 'inbox';
      
      // Check if in Junk Email folder
      if (message.parentFolderId) {
        const folderInfo = await this.client
          .api(`/users/${emailAccount}/mailFolders/${message.parentFolderId}`)
          .get();
        
        const folderName = folderInfo.displayName.toLowerCase();
        
        if (folderName.includes('junk') || folderName.includes('spam')) {
          folder = 'spam';
        } else if (folderName.includes('promotions') || folderName.includes('clutter')) {
          folder = 'promotions';
        } else if (folderName.includes('inbox')) {
          folder = 'inbox';
        }
      }

      return {
        status: 'received',
        folder: folder,
        emailSubject: message.subject,
        receivedAt: new Date(message.receivedDateTime),
        message: 'Email found successfully',
      };

    } catch (error) {
      console.error('Outlook check error:', error);
      return {
        status: 'error',
        folder: 'not_found',
        errorMessage: error.message,
      };
    }
  }
}

/**
 * Yahoo Email Checker
 * Note: Yahoo requires OAuth and IMAP access
 * For simplicity, we'll simulate this or use a workaround
 */
class YahooChecker {
  async checkInbox(testCode, emailAccount) {
    try {
      // Yahoo doesn't have an easy-to-use API like Gmail/Outlook
      // You would typically use IMAP with OAuth
      // For this assignment, we'll return a simulated response
      
      // In production, you would:
      // 1. Use nodemailer with IMAP
      // 2. Connect with OAuth tokens
      // 3. Search mailbox for test code
      
      console.log(`Checking Yahoo inbox for ${emailAccount} with code ${testCode}`);
      
      // Simulated response for now
      return {
        status: 'not_received',
        folder: 'not_found',
        message: 'Yahoo checking not fully implemented - requires IMAP setup',
      };

    } catch (error) {
      console.error('Yahoo check error:', error);
      return {
        status: 'error',
        folder: 'not_found',
        errorMessage: error.message,
      };
    }
  }
}

/**
 * Main Email Checker Class
 * Coordinates checking across all providers
 */
export class EmailChecker {
  constructor() {
    this.gmailChecker = new GmailChecker();
    this.outlookChecker = new OutlookChecker();
    this.yahooChecker = new YahooChecker();
  }

  /**
   * Check a single inbox for an email with the test code
   */
  async checkSingleInbox(testCode, inbox, provider) {
    let checker;
    
    switch (provider) {
      case 'gmail':
        checker = this.gmailChecker;
        break;
      case 'outlook':
        checker = this.outlookChecker;
        break;
      case 'yahoo':
        checker = this.yahooChecker;
        break;
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }

    return await checker.checkInbox(testCode, inbox);
  }

  /**
   * Check all configured test inboxes
   */
  async checkAllInboxes(testCode) {
    const testInboxes = [
      { email: process.env.TEST_GMAIL_1, provider: 'gmail' },
      { email: process.env.TEST_GMAIL_2, provider: 'gmail' },
      { email: process.env.TEST_OUTLOOK_1, provider: 'outlook' },
      { email: process.env.TEST_OUTLOOK_2, provider: 'outlook' },
      { email: process.env.TEST_YAHOO_1, provider: 'yahoo' },
    ];

    const results = [];

    for (const inbox of testInboxes) {
      console.log(`Checking ${inbox.email}...`);
      
      const result = await this.checkSingleInbox(testCode, inbox.email, inbox.provider);
      
      results.push({
        inbox: inbox.email,
        provider: inbox.provider,
        ...result,
        checkedAt: new Date(),
      });

      // Small delay between checks to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return results;
  }
}

export default EmailChecker;