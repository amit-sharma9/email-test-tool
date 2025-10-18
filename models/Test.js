import mongoose from 'mongoose';

const TestSchema = new mongoose.Schema({
  testCode: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  userEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
  results: [
    {
      inbox: {
        type: String,
        required: true,
      },
      provider: {
        type: String,
        enum: ['gmail', 'outlook', 'yahoo'],
        required: true,
      },
      status: {
        type: String,
        enum: ['pending', 'received', 'not_received', 'error'],
        default: 'pending',
      },
      folder: {
        type: String,
        enum: ['inbox', 'spam', 'promotions', 'not_found'],
        default: 'not_found',
      },
      receivedAt: {
        type: Date,
      },
      checkedAt: {
        type: Date,
        default: Date.now,
      },
      emailSubject: {
        type: String,
      },
      errorMessage: {
        type: String,
      }
    }
  ],
  deliverabilityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  reportUrl: {
    type: String,
  },
  reportSent: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
  completedAt: {
    type: Date,
  },
  expiresAt: {
    type: Date,
    default: () => Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    index: true,
  }
}, {
  timestamps: true,
});

// Index for quick lookups
TestSchema.index({ testCode: 1, createdAt: -1 });
TestSchema.index({ userEmail: 1, createdAt: -1 });

// Virtual for calculating inbox count
TestSchema.virtual('inboxCount').get(function() {
  return this.results.filter(r => r.folder === 'inbox').length;
});

// Virtual for calculating spam count
TestSchema.virtual('spamCount').get(function() {
  return this.results.filter(r => r.folder === 'spam').length;
});

// Virtual for calculating promotions count
TestSchema.virtual('promotionsCount').get(function() {
  return this.results.filter(r => r.folder === 'promotions').length;
});

// Method to calculate deliverability score
TestSchema.methods.calculateScore = function() {
  const totalInboxes = this.results.length;
  if (totalInboxes === 0) return 0;

  const receivedCount = this.results.filter(r => r.status === 'received').length;
  const inboxCount = this.results.filter(r => r.folder === 'inbox').length;
  
  // Score calculation: 
  // - Full points for inbox (20 per inbox)
  // - Half points for promotions (10 per promotions)
  // - No points for spam or not received
  const inboxPoints = inboxCount * 20;
  const promotionsPoints = this.promotionsCount * 10;
  
  this.deliverabilityScore = Math.round((inboxPoints + promotionsPoints) / totalInboxes);
  return this.deliverabilityScore;
};

// Static method to find recent tests
TestSchema.statics.findRecent = function(limit = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to find by user email
TestSchema.statics.findByUserEmail = function(email, limit = 10) {
  return this.find({ userEmail: email.toLowerCase() })
    .sort({ createdAt: -1 })
    .limit(limit);
};

export default mongoose.models.Test || mongoose.model('Test', TestSchema);