// backend/models/Portfolio.js
// MongoDB model for portfolio holdings

const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  scriptName: {
    type: String,
    required: true,
    uppercase: true
  },
  totalQuantity: {
    type: Number,
    required: true,
    default: 0
  },
  averagePrice: {
    type: Number,
    required: true,
    default: 0
  },
  totalInvestment: {
    type: Number,
    required: true,
    default: 0
  },
  currentPrice: {
    type: Number,
    default: 0
  },
  lastPriceUpdate: {
    type: Date
  },
  sector: {
    type: String
  },
  exchange: {
    type: String,
    enum: ['NSE', 'BSE'],
    default: 'NSE'
  }
}, {
  timestamps: true
});

// Compound index for unique user-script combinations
portfolioSchema.index({ userId: 1, scriptName: 1 }, { unique: true });

// Virtual for current value
portfolioSchema.virtual('currentValue').get(function () {
  return this.totalQuantity * (this.currentPrice || this.averagePrice);
});

// Virtual for P&L
portfolioSchema.virtual('profitLoss').get(function () {
  const currentVal = this.totalQuantity * (this.currentPrice || this.averagePrice);
  return currentVal - this.totalInvestment;
});

// Virtual for P&L percentage
portfolioSchema.virtual('profitLossPercent').get(function () {
  if (this.totalInvestment === 0) return 0;
  const pl = this.profitLoss;
  return (pl / this.totalInvestment) * 100;
});

// Method to update current price
portfolioSchema.methods.updateCurrentPrice = function (price) {
  this.currentPrice = price;
  this.lastPriceUpdate = new Date();
  return this.save();
};

// Static method to get portfolio summary
portfolioSchema.statics.getPortfolioSummary = async function (userId) {
  const holdings = await this.find({ userId, totalQuantity: { $gt: 0 } });

  const summary = {
    totalInvestment: 0,
    currentValue: 0,
    profitLoss: 0,
    profitLossPercent: 0,
    holdingsCount: holdings.length,
    holdings: []
  };

  holdings.forEach(holding => {
    const currentVal = holding.totalQuantity * (holding.currentPrice || holding.averagePrice);

    summary.totalInvestment += holding.totalInvestment;
    summary.currentValue += currentVal;

    summary.holdings.push({
      scriptName: holding.scriptName,
      quantity: holding.totalQuantity,
      avgPrice: holding.averagePrice,
      currentPrice: holding.currentPrice || holding.averagePrice,
      investment: holding.totalInvestment,
      currentValue: currentVal,
      profitLoss: currentVal - holding.totalInvestment,
      profitLossPercent: ((currentVal - holding.totalInvestment) / holding.totalInvestment) * 100
    });
  });

  summary.profitLoss = summary.currentValue - summary.totalInvestment;
  summary.profitLossPercent = summary.totalInvestment > 0
    ? (summary.profitLoss / summary.totalInvestment) * 100
    : 0;

  return summary;
};

// Set virtuals to be included in JSON
portfolioSchema.set('toJSON', { virtuals: true });
portfolioSchema.set('toObject', { virtuals: true });

// module.exports = mongoose.mode.ls.Portfolio || mongoose.model("Portfolio", portfolioSchema);
module.exports = mongoose.model('Portfolio', portfolioSchema);
