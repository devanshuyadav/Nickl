// backend/routes/contractNoteRoutes.js
// API routes for uploading and processing contract notes

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { parseContractNote } = require('../services/pdfParser');
const Transaction = require('../models/transaction');
// const Transaction = mongoose.models.Transaction || require('../transaction');
const Portfolio = require('../models/Portfolio');

// Configure multer for PDF file upload
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/contract-notes');
    await fs.mkdir(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'contract-note-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// @route   POST /api/contract-notes/upload
// @desc    Upload and process contract note PDF
// @access  Private
router.post('/upload', upload.single('contractNote'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const userId = req.user.id; // Assuming authentication middleware
    const filePath = req.file.path;

    console.log(`Processing contract note: ${req.file.originalname}`);

    // Parse PDF and extract transactions
    const extractedData = await parseContractNote(filePath);

    if (!extractedData.transactions || extractedData.transactions.length === 0) {
      return res.status(400).json({
        error: 'No transactions found in contract note',
        message: 'Please ensure the PDF is a valid Groww contract note'
      });
    }

    // Save transactions to database
    const savedTransactions = [];

    for (const txn of extractedData.transactions) {
      const transaction = new Transaction({
        userId,
        date: txn.date,
        type: txn.type,
        scriptName: txn.script_name,
        quantity: txn.quantity,
        price: txn.price,
        amount: txn.amount,
        charges: {
          brokerage: txn.brokerage,
          stt: txn.stt,
          exchangeCharges: txn.exchange_charges,
          gst: txn.gst,
          sebiCharges: txn.sebi_charges,
          stampDuty: txn.stamp_duty,
          total: txn.total_charges
        },
        netAmount: txn.net_amount,
        contractNoteFile: req.file.filename,
        source: 'groww'
      });

      const saved = await transaction.save();
      savedTransactions.push(saved);
    }

    // Update portfolio
    await updatePortfolio(userId, savedTransactions);

    res.status(201).json({
      success: true,
      message: `${savedTransactions.length} transaction(s) added successfully`,
      transactions: savedTransactions,
      filename: req.file.originalname
    });

  } catch (error) {
    console.error('Contract note upload error:', error);

    // Clean up uploaded file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }

    res.status(500).json({
      error: 'Failed to process contract note',
      message: error.message
    });
  }
});

// @route   GET /api/contract-notes
// @desc    Get all uploaded contract notes
// @access  Private
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;

    const transactions = await Transaction.find({ userId })
      .select('contractNoteFile date scriptName type quantity netAmount')
      .sort({ date: -1 });

    // Group by contract note file
    const groupedByFile = transactions.reduce((acc, txn) => {
      if (!acc[txn.contractNoteFile]) {
        acc[txn.contractNoteFile] = [];
      }
      acc[txn.contractNoteFile].push(txn);
      return acc;
    }, {});

    const contractNotes = Object.keys(groupedByFile).map(filename => ({
      filename,
      transactionCount: groupedByFile[filename].length,
      date: groupedByFile[filename][0].date,
      totalAmount: groupedByFile[filename].reduce((sum, t) => sum + t.netAmount, 0),
      transactions: groupedByFile[filename]
    }));

    res.json(contractNotes);

  } catch (error) {
    console.error('Error fetching contract notes:', error);
    res.status(500).json({ error: 'Failed to fetch contract notes' });
  }
});

// @route   DELETE /api/contract-notes/:filename
// @desc    Delete contract note and associated transactions
// @access  Private
router.delete('/:filename', async (req, res) => {
  try {
    const userId = req.user.id;
    const { filename } = req.params;

    // Find and delete transactions
    const deletedTransactions = await Transaction.deleteMany({
      userId,
      contractNoteFile: filename
    });

    // Delete file
    const filePath = path.join(__dirname, '../uploads/contract-notes', filename);
    await fs.unlink(filePath).catch(console.error);

    // Recalculate portfolio
    await recalculatePortfolio(userId);

    res.json({
      success: true,
      message: `Deleted ${deletedTransactions.deletedCount} transaction(s)`,
      deletedCount: deletedTransactions.deletedCount
    });

  } catch (error) {
    console.error('Error deleting contract note:', error);
    res.status(500).json({ error: 'Failed to delete contract note' });
  }
});

// Helper function to update portfolio
async function updatePortfolio(userId, transactions) {
  for (const txn of transactions) {
    let portfolio = await Portfolio.findOne({
      userId,
      scriptName: txn.scriptName
    });

    if (!portfolio) {
      portfolio = new Portfolio({
        userId,
        scriptName: txn.scriptName,
        totalQuantity: 0,
        totalInvestment: 0,
        averagePrice: 0
      });
    }

    if (txn.type === 'BUY') {
      portfolio.totalQuantity += txn.quantity;
      portfolio.totalInvestment += txn.netAmount;
    } else if (txn.type === 'SELL') {
      portfolio.totalQuantity -= txn.quantity;
      portfolio.totalInvestment -= txn.netAmount;
    }

    portfolio.averagePrice = portfolio.totalQuantity > 0
      ? portfolio.totalInvestment / portfolio.totalQuantity
      : 0;

    await portfolio.save();
  }
}

// Helper function to recalculate entire portfolio
async function recalculatePortfolio(userId) {
  // Delete all portfolio entries
  await Portfolio.deleteMany({ userId });

  // Get all transactions
  const transactions = await Transaction.find({ userId }).sort({ date: 1 });

  // Rebuild portfolio
  await updatePortfolio(userId, transactions);
}

module.exports = router;
