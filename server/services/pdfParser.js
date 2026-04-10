// backend/services/pdfParser.js
// Service for parsing Groww contract note PDFs

const pdf = require('pdf-parse');
const fs = require('fs').promises;

/**
 * Parse Groww contract note PDF and extract transaction details
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Object} Extracted transaction data
 */
async function parseContractNote(pdfPath) {
    try {
        const dataBuffer = await fs.readFile(pdfPath);
        const pdfData = await pdf(dataBuffer);
        const text = pdfData.text;

        // Extract basic info
        const tradeDate = extractTradeDate(text);
        const orderType = extractOrderType(text);
        const broker = extractBroker(text);

        // Extract transactions from text
        const transactions = extractTransactions(text, tradeDate, orderType);

        return {
            broker,
            tradeDate,
            orderType,
            transactions,
            totalTransactions: transactions.length
        };

    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error(`Failed to parse contract note: ${error.message}`);
    }
}

/**
 * Extract trade date from contract note
 */
function extractTradeDate(text) {
    // Try multiple date patterns
    const patterns = [
        /Trade Date[:\s]+(\d{2}[-\/]\w{3}[-\/]\d{4})/i,
        /Date[:\s]+(\d{2}[-\/]\d{2}[-\/]\d{4})/i,
        /(\d{2}[-\/]\w{3}[-\/]\d{4})/
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            return parseDate(match[1]);
        }
    }

    return new Date(); // Fallback to current date
}

/**
 * Extract order type (Buy/Sell)
 */
function extractOrderType(text) {
    if (/\b(Buy|BUY|Purchase)\b/i.test(text)) {
        return 'BUY';
    } else if (/\b(Sell|SELL|Sale)\b/i.test(text)) {
        return 'SELL';
    }
    return 'BUY'; // Default
}

/**
 * Extract broker name
 */
function extractBroker(text) {
    if (/groww/i.test(text)) return 'Groww';
    if (/zerodha/i.test(text)) return 'Zerodha';
    if (/upstox/i.test(text)) return 'Upstox';
    return 'Unknown';
}

/**
 * Extract transaction details from text
 */
function extractTransactions(text, defaultDate, defaultType) {
    const transactions = [];

    // Split into lines for processing
    const lines = text.split('\n').map(line => line.trim());

    // Look for table-like structures
    let currentTransaction = null;
    let inTransactionSection = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Skip empty lines
        if (!line) continue;

        // Detect transaction section
        if (/script|security|symbol|stock/i.test(line) && /quantity|qty/i.test(line)) {
            inTransactionSection = true;
            continue;
        }

        // Try to extract transaction data
        if (inTransactionSection) {
            // Pattern: Script name followed by numbers
            const scriptMatch = line.match(/^([A-Z&]+)\s+/);

            if (scriptMatch) {
                const scriptName = scriptMatch[1];

                // Extract numbers from this line and next few lines
                const numbers = extractNumbersFromLines(lines.slice(i, i + 5));

                if (numbers.length >= 2) { // At least quantity and price
                    currentTransaction = {
                        script_name: scriptName,
                        date: defaultDate,
                        type: defaultType,
                        quantity: numbers[0] || 0,
                        price: numbers[1] || 0,
                        amount: numbers[2] || (numbers[0] * numbers[1]),
                        brokerage: numbers[3] || 0,
                        stt: numbers[4] || 0,
                        exchange_charges: numbers[5] || 0,
                        gst: numbers[6] || 0,
                        sebi_charges: numbers[7] || 0,
                        stamp_duty: numbers[8] || 0,
                        total_charges: 0,
                        net_amount: 0
                    };

                    // Calculate totals
                    currentTransaction.total_charges =
                        currentTransaction.brokerage +
                        currentTransaction.stt +
                        currentTransaction.exchange_charges +
                        currentTransaction.gst +
                        currentTransaction.sebi_charges +
                        currentTransaction.stamp_duty;

                    if (defaultType === 'BUY') {
                        currentTransaction.net_amount =
                            currentTransaction.amount + currentTransaction.total_charges;
                    } else {
                        currentTransaction.net_amount =
                            currentTransaction.amount - currentTransaction.total_charges;
                    }

                    transactions.push(currentTransaction);
                }
            }
        }

        // Alternative parsing: Look for specific patterns
        const rowPattern = parseTableRow(line);
        if (rowPattern) {
            transactions.push({
                ...rowPattern,
                date: defaultDate,
                type: defaultType
            });
        }
    }

    // Fallback: Extract from structured patterns
    if (transactions.length === 0) {
        const fallbackTransactions = extractUsingPatterns(text, defaultDate, defaultType);
        transactions.push(...fallbackTransactions);
    }

    return transactions;
}

/**
 * Extract numbers from multiple lines
 */
function extractNumbersFromLines(lines) {
    const numbers = [];
    const combined = lines.join(' ');

    // Match numbers (including decimals and commas)
    const numberMatches = combined.match(/\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\b/g);

    if (numberMatches) {
        numbers.push(...numberMatches.map(n => parseFloat(n.replace(/,/g, ''))));
    }

    return numbers;
}

/**
 * Parse a single table row
 */
function parseTableRow(line) {
    // Pattern: SYMBOL QTY PRICE AMOUNT etc.
    const pattern = /^([A-Z&]+)\s+(\d+)\s+([\d,\.]+)\s+([\d,\.]+)/;
    const match = line.match(pattern);

    if (match) {
        return {
            script_name: match[1],
            quantity: parseInt(match[2]),
            price: parseFloat(match[3].replace(/,/g, '')),
            amount: parseFloat(match[4].replace(/,/g, '')),
            brokerage: 0,
            stt: 0,
            exchange_charges: 0,
            gst: 0,
            sebi_charges: 0,
            stamp_duty: 0,
            total_charges: 0,
            net_amount: parseFloat(match[4].replace(/,/g, ''))
        };
    }

    return null;
}

/**
 * Extract using specific regex patterns
 */
function extractUsingPatterns(text, defaultDate, defaultType) {
    const transactions = [];

    // Pattern for common contract note formats
    const transactionPattern = /([A-Z&]+).*?(\d+).*?([\d,]+\.?\d*)/g;
    let match;

    while ((match = transactionPattern.exec(text)) !== null) {
        const scriptName = match[1];
        const quantity = parseInt(match[2]);
        const price = parseFloat(match[3].replace(/,/g, ''));

        if (quantity > 0 && price > 0) {
            transactions.push({
                script_name: scriptName,
                date: defaultDate,
                type: defaultType,
                quantity,
                price,
                amount: quantity * price,
                brokerage: 0,
                stt: 0,
                exchange_charges: 0,
                gst: 0,
                sebi_charges: 0,
                stamp_duty: 0,
                total_charges: 0,
                net_amount: quantity * price
            });
        }
    }

    return transactions;
}

/**
 * Parse date string to Date object
 */
function parseDate(dateStr) {
    try {
        // Handle DD-MMM-YYYY format
        const parts = dateStr.split(/[-\/]/);
        if (parts.length === 3) {
            const monthMap = {
                'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
                'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
            };

            const day = parseInt(parts[0]);
            const month = monthMap[parts[1]] !== undefined ? monthMap[parts[1]] : parseInt(parts[1]) - 1;
            const year = parseInt(parts[2]);

            return new Date(year, month, day);
        }

        return new Date(dateStr);
    } catch (error) {
        return new Date();
    }
}

/**
 * Validate extracted transaction
 */
function validateTransaction(transaction) {
    const required = ['script_name', 'quantity', 'price'];

    for (const field of required) {
        if (!transaction[field]) {
            return false;
        }
    }

    return transaction.quantity > 0 && transaction.price > 0;
}

module.exports = {
    parseContractNote,
    validateTransaction
};