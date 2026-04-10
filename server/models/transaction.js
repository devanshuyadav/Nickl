// backend/models/Transaction.js
// MongoDB model for stock transactions

const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    date: {
        type: Date,
        required: true,
        index: true
    },
    type: {
        type: String,
        enum: ['BUY', 'SELL'],
        required: true
    },
    scriptName: {
        type: String,
        required: true,
        uppercase: true,
        index: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    amount: {
        type: Number,
        required: true
    },
    charges: {
        brokerage: { type: Number, default: 0 },
        stt: { type: Number, default: 0 },
        exchangeCharges: { type: Number, default: 0 },
        gst: { type: Number, default: 0 },
        sebiCharges: { type: Number, default: 0 },
        stampDuty: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
    },
    netAmount: {
        type: Number,
        required: true
    },
    contractNoteFile: {
        type: String
    },
    source: {
        type: String,
        enum: ['groww', 'zerodha', 'upstox', 'manual', 'other'],
        default: 'manual'
    },
    notes: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
transactionSchema.index({ userId: 1, scriptName: 1, date: -1 });
transactionSchema.index({ userId: 1, date: -1 });

// Virtual for transaction year
transactionSchema.virtual('year').get(function () {
    return this.date.getFullYear();
});

// Method to calculate P&L if selling
transactionSchema.methods.calculateProfitLoss = function (buyPrice) {
    if (this.type === 'SELL') {
        const saleAmount = this.netAmount;
        const purchaseAmount = this.quantity * buyPrice;
        return saleAmount - purchaseAmount;
    }
    return 0;
};
// module.exports = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
// module.exports = mongoose.model('Transaction', transactionSchema);
module.exports = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
