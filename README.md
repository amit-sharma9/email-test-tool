# Email Spam Report Tool

A full-stack web application that tests email deliverability across multiple email providers (Gmail, Outlook, Yahoo). Users can send test emails and receive detailed reports on where their emails land (Inbox, Spam, or Promotions).

## 🎯 Features

- **Multi-Provider Testing**: Test deliverability across Gmail, Outlook, and Yahoo
- **Real-Time Analysis**: Check 5 different inboxes simultaneously
- **Detailed Reports**: See exactly where your emails landed
- **Deliverability Score**: Get a percentage score based on inbox placement
- **Shareable Reports**: Generate shareable links for reports
- **Email Notifications**: Receive detailed reports via email
- **Test History**: View and manage previous tests
- **Modern UI**: Clean, professional interface with loading states

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (App Router, no TypeScript)
- **React 18**
- **Tailwind CSS** for styling
- **Client-side state management**

### Backend
- **Next.js API Routes**
- **Node.js**
- **MongoDB** (via Mongoose)
- **Gmail API** (Google OAuth2)
- **Microsoft Graph API** (for Outlook)
- **Nodemailer** (for sending reports)

### APIs & Services
- Gmail API for checking Gmail inboxes
- Microsoft Graph API for checking Outlook inboxes
- SMTP for sending report emails
- MongoDB Atlas for data storage

## 📋 Prerequisites

Before running this project, you need:

1. **Node.js** (v18 or higher)
2. **MongoDB Atlas account** (free tier works)
3. **Google Cloud Console account** (for Gmail API)
4. **Microsoft Azure account** (for Outlook API)
5. **Test email accounts** (2 Gmail, 2 Outlook, 1 Yahoo)

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd email-spam-tool
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Then fill in all the required values (see Setup Guide below).

### 4. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚙️ Setup Guide

### MongoDB Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for all IPs)
5. Get your connection string and add it to `MONGODB_URI` in `.env.local`

### Gmail API Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Gmail API
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/gmail/callback`
5. Add `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` to `.env.local`
6. Generate refresh token (instructions below)

**Generating Gmail Refresh Token**:
```bash
# Use OAuth2 Playground or implement a quick auth flow
# Add test Gmail accounts to your project's test users
```

### Microsoft Graph API Setup

1. Go to [Azure Portal](https://portal.azure.com/)
2. Register a new application
3. Add API permissions: Mail.Read
4. Create a client secret
5. Add `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, and `MICROSOFT_TENANT_ID` to `.env.local`

### SMTP Setup (Gmail)

1. Use a Gmail account for sending reports
2. Enable 2-factor authentication
3. Generate an App Password:
   - Go to Google Account → Security → App Passwords
   - Create password for "Mail"
4. Add `SMTP_USER` (your Gmail) and `SMTP_PASS` (app password) to `.env.local`

### Test Email Accounts

Create or use existing email accounts:
- 2 Gmail accounts
- 2 Outlook/Hotmail accounts
- 1 Yahoo account

Add these to your `.env.local` file.

## 📁 Project Structure
```
email-spam-tool/
├── app/
│   ├── api/
│   │   ├── test/
│   │   │   ├── create/route.js      # Create new test
│   │   │   ├── check/route.js       # Check emails
│   │   │   └── status/[testCode]/route.js
│   │   └── history/route.js         # Get test history
│   ├── report/[testCode]/page.js    # Shareable report page
│   ├── history/page.js              # Test history page
│   ├── layout.js                    # Root layout
│   ├── page.js                      # Home page
│   ├── globals.css                  # Global styles
│   └── not-found.js                 # 404 page
├── components/
│   ├── TestCreator.js               # Initial form
│   ├── TestInstructions.js          # Instructions display
│   ├── TestResults.js               # Results display
│   ├── LoadingSpinner.js            # Loading component
│   └── EmptyState.js                # Empty state component
├── lib/
│   ├── mongodb.js                   # MongoDB connection
│   ├── emailChecker.js              # Email checking logic
│   ├── emailSender.js               # Email sending logic
│   └── utils.js                     # Utility functions
├── models/
│   └── Test.js                      # MongoDB schema
├── .env.local                       # Environment variables (DO NOT COMMIT)
├── .env.example                     # Example env file
├── .gitignore                       # Git ignore rules
├── next.config.js                   # Next.js config
├── tailwind.config.js               # Tailwind config
├── postcss.config.js                # PostCSS config
├── package.json                     # Dependencies
└── README.md                        # This file
```

## 🎯 How It Works

### User Flow

1. **User enters email address** → System generates unique test code
2. **System displays 5 test inbox addresses** → User copies them
3. **User sends email** from their account to test inboxes (including test code in subject/body)
4. **User clicks "Check Results"** → System checks all inboxes via APIs
5. **System analyzes folder placement** → Calculates deliverability score
6. **Results displayed** → User sees where emails landed
7. **Report emailed** → User receives detailed HTML report
8. **Shareable link generated** → User can share results

### Technical Flow

1. **Frontend**: User submits email → POST to `/api/test/create`
2. **Backend**: Generates test code → Saves to MongoDB → Returns test data
3. **Frontend**: Shows instructions and test inboxes
4. **User**: Sends email manually from their email client
5. **Frontend**: User clicks check → POST to `/api/test/check`
6. **Backend**: 
   - Connects to Gmail API, Microsoft Graph API
   - Searches each inbox for email with test code
   - Checks labels/folders to determine placement
   - Calculates deliverability score
   - Saves results to MongoDB
   - Sends email report via SMTP
7. **Frontend**: Displays results and shareable link

## 🔒 Security Considerations

- All API credentials stored in environment variables
- MongoDB connection uses encrypted connection
- OAuth2 used for email provider authentication
- Test reports expire after 7 days
- No user authentication (stateless design)
- Rate limiting on email checking to prevent abuse

## 📊 Scoring Algorithm

Deliverability score is calculated as follows:

- **Inbox**: 20 points per inbox
- **Promotions**: 10 points per inbox
- **Spam**: 0 points
- **Not Received**: 0 points

**Maximum score**: 100 points (5 inboxes × 20 points)

Example:
- 3 in Inbox, 1 in Promotions, 1 in Spam = (3×20) + (1×10) = 70%

## 🚧 Known Limitations

### Yahoo Implementation
Yahoo doesn't provide an easy-to-use API like Gmail and Outlook. The current implementation returns a simulated response. For production:
- Use IMAP with OAuth
- Implement `imapflow` or `node-imap`
- Requires Yahoo App Password setup

### Rate Limits
- Gmail API: 250 quota units/user/second
- Microsoft Graph: Varies by subscription
- Implemented delays between checks to prevent hitting limits

### Test Duration
- Typical test takes 10-30 seconds
- Depends on API response times
- Email delivery time (usually instant, but can take 1-2 minutes)

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
- Check your MONGODB_URI is correct
- Ensure IP is whitelisted in MongoDB Atlas
- Verify database user credentials

### "Gmail API authentication failed"
- Verify CLIENT_ID and CLIENT_SECRET are correct
- Ensure OAuth redirect URI matches exactly
- Check refresh token is valid

### "Emails not found"
- Wait 1-2 minutes for email delivery
- Ensure test code is included in subject or body
- Check test accounts have API access enabled

### "SMTP error sending report"
- Verify Gmail App Password is correct
- Ensure 2FA is enabled on Gmail account
- Check SMTP settings (host, port)

## 🎨 Customization

### Changing Test Inboxes
Edit the test inbox addresses in `.env.local`:
```
TEST_GMAIL_1=your_test1@gmail.com
TEST_GMAIL_2=your_test2@gmail.com
...
```

### Adjusting Score Calculation
Modify the `calculateScore()` method in `models/Test.js`:
```javascript
test.deliverabilityScore = Math.round((inboxPoints + promotionsPoints) / totalInboxes);
```

### Styling
All styles use Tailwind CSS. Customize in:
- `tailwind.config.js` - Colors, fonts, themes
- `app/globals.css` - Global styles and animations

## 📝 Future Enhancements

- [ ] PDF export for reports
- [ ] Open/click tracking
- [ ] SPF/DKIM/DMARC analysis
- [ ] Email template testing
- [ ] A/B testing support
- [ ] Detailed spam filter analysis
- [ ] Bulk testing capabilities
- [ ] User authentication
- [ ] API rate limiting
- [ ] Full Yahoo IMAP implementation

## 🤝 Contributing

This is a submission for a technical assignment. If you find issues or have suggestions, please note them in your feedback.

## 📄 License

This project was created as part of a technical assessment.

## 👨‍💻 Author

Created by [Your Name] for Full Stack Developer Intern position.

## 📞 Support

For questions about this implementation, please refer to the code comments or contact via the submission email.

---

**Note**: This application was built in 72 hours as part of a technical assessment. Some features (like Yahoo checking) are simplified for the assignment scope but can be fully implemented in production.