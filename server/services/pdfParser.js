// backend/services/pdfParser.js
// IMPROVED VERSION - Based on actual Groww contract note structure
// Optimized for the format shown in screenshots

const pdf = require('pdf-parse');
const fs = require('fs').promises;

/**
 * Parse Groww contract note PDF and extract transaction details
 * Based on actual Groww format (Feb 2026)
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Object} Extracted transaction data
 */
const qpdf = require('node-qpdf2');

async function parseContractNote(pdfPath, password) {
    // 1. Decrypt the PDF
    const decryptedPath = pdfPath.replace('.pdf', '_temp.pdf');
    const options = { password: password };

    try {
        await qpdf.decrypt(pdfPath, options, decryptedPath);
        const dataBuffer = fs.readFileSync(decryptedPath);
        const data = await pdf(dataBuffer);

        // Cleanup temp file
        fs.unlinkSync(decryptedPath);

        // 2. Extract Data (Regex logic based on Groww layout)
        const text = data.text;
        const transactions = [];

        // Groww specific regex: Targets the table rows
        // Note: This regex is an example and might need tuning based on the exact PDF text dump
        const txnRegex = /([A-Z&\s]+)\s+(INE[A-Z0-9]+)\s+(BUY|SELL)\s+(\d+)\s+([\d.]+)/g;
        let match;

        while ((match = txnRegex.exec(text)) !== null) {
            transactions.push({
                script_name: match[1].trim(),
                isin: match[2],
                type: match[3],
                quantity: parseInt(match[4]),
                price: parseFloat(match[5]),
                amount: parseInt(match[4]) * parseFloat(match[5])
            });
        }

        return {
            transactions,
            totalTransactions: transactions.length,
            tradeDate: new Date(), // Logic to extract actual date from text
        };
    } catch (err) {
        throw new Error("Decryption failed. Check your PAN/Password.");
    }
}
/**
 * Extract trade date from contract note
 * Format in Groww: "Trade Date    04-02-2026"
 */
function extractTradeDate(text) {
    // Try multiple patterns
    const patterns = [
        /Trade Date\s+(\d{2}-\d{2}-\d{4})/i,
        /Trade Date:\s+(\d{2}-\d{2}-\d{4})/i,
        /DATE:\s+(\d{2}-\d{2}-\d{4})/i,
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) {
            return parseGrowwDate(match[1]);
        }
    }

    console.warn('Trade date not found, using current date');
    return new Date();
}

/**
 * Parse Groww date format (DD-MM-YYYY) to Date object
 */
function parseGrowwDate(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // Month is 0-indexed
        const year = parseInt(parts[2]);
        return new Date(year, month, day);
    }
    return new Date();
}

/**
 * Extract transactions from EQUITY table (Page 1)
 * Table has columns: ISIN | Security Name/Symbol | Quantity | WAP per Share | Brokerage per Share | etc.
 */
function extractEquityTransactions(text) {
    const transactions = [];

    // Find EQUITY section
    const equityMatch = text.match(/EQUITY([\s\S]*?)(?:Description|DATE:|Annexure)/i);
    if (!equityMatch) {
        console.warn('EQUITY section not found');
        return transactions;
    }

    const equitySection = equityMatch[1];

    // Pattern to match transaction rows
    // Format: ISIN | Security Name | Quantity | Price | Brokerage | ...
    const lines = equitySection.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Match ISIN pattern (starts with INE or INF)
        if (/^(INE|INF)[A-Z0-9]+/.test(line)) {
            const isinMatch = line.match(/^([A-Z0-9]+)\s+(.+)/);
            if (isinMatch) {
                const isin = isinMatch[1];
                const restOfLine = isinMatch[2];

                // Extract security name and numbers
                // Looking for pattern: "SECURITY NAME 50 171.65 0.1717 171.82 -8591.08"
                const dataMatch = restOfLine.match(/^(.+?)\s+(\d+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)/);

                if (dataMatch) {
                    const securityName = dataMatch[1].trim();
                    const quantity = parseInt(dataMatch[2]);
                    const price = parseFloat(dataMatch[3]);
                    const brokeragePerShare = parseFloat(dataMatch[4]);
                    const netAmount = Math.abs(parseFloat(dataMatch[6]));

                    transactions.push({
                        isin,
                        securityName,
                        quantity,
                        price,
                        brokeragePerShare,
                        amount: quantity * price,
                        netAmount
                    });

                    console.log(`Found equity transaction: ${securityName} - ${quantity} @ ${price}`);
                }
            }
        }
    }

    return transactions;
}

/**
 * Extract detailed order info from Annexure A (Page 3)
 * This has the Buy(B)/Sell(S) indicator and order timestamps
 */
function extractAnnexureA(text) {
    const orders = [];

    // Find Annexure A section
    const annexureMatch = text.match(/Annexure A([\s\S]*?)$/i);
    if (!annexureMatch) {
        console.warn('Annexure A section not found');
        return orders;
    }

    const annexureSection = annexureMatch[1];
    const lines = annexureSection.split('\n');

    for (const line of lines) {
        // Look for lines with order numbers (pattern: 11000000...)
        // Format: OrderNo | OrderTime | TradeNo | TradeTime | Security | Exchange | B/S | Qty | Price
        const orderMatch = line.match(/(\d{16})\s+([\d:]+)\s+(\d+)\s+([\d:]+)\s+(.+?)\s+(NSE|BSE)\s+(B|S)\s+(\d+)\s+([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)/);

        if (orderMatch) {
            const orderNo = orderMatch[1];
            const orderTime = orderMatch[2];
            const tradeNo = orderMatch[3];
            const tradeTime = orderMatch[4];
            const security = orderMatch[5].trim();
            const exchange = orderMatch[6];
            const buySell = orderMatch[7];
            const quantity = parseInt(orderMatch[8]);
            const grossPrice = parseFloat(orderMatch[9]);
            const netPrice = parseFloat(orderMatch[10]);
            const netTotal = Math.abs(parseFloat(orderMatch[11]));

            orders.push({
                orderNo,
                orderTime,
                tradeNo,
                tradeTime,
                security,
                exchange,
                type: buySell === 'B' ? 'BUY' : 'SELL',
                quantity,
                grossPrice,
                netPrice,
                netTotal
            });

            console.log(`Found order: ${security} - ${buySell} ${quantity} @ ${grossPrice}`);
        }

        // Also look for ISIN totals
        // Format: "Total    INE242A01010    50    -8582.50"
        const totalMatch = line.match(/Total\s+([A-Z0-9]+)\s+(\d+)\s+(-?[\d.]+)/);
        if (totalMatch) {
            const isin = totalMatch[1];
            const quantity = parseInt(totalMatch[2]);
            const total = Math.abs(parseFloat(totalMatch[3]));

            // Associate this ISIN with the last order
            if (orders.length > 0) {
                orders[orders.length - 1].isin = isin;
            }
        }
    }

    return orders;
}

/**
 * Extract charges from Page 2
 * All individual charges are listed here
 */
function extractCharges(text) {
    const charges = {
        brokerage: 0,
        stt: 0,
        exchangeCharges: 0,
        gst: 0,
        sebiCharges: 0,
        stampDuty: 0,
        ipftCharges: 0,
        totalCharges: 0,
        netAmount: 0
    };

    // Extract each charge type
    // Brokerage: "Taxable Value of Supply (Brokerage)    -13.90"
    const brokerageMatch = text.match(/Taxable Value of Supply.*?Brokerage\)?\s+(-?[\d.]+)/i);
    if (brokerageMatch) {
        charges.brokerage = Math.abs(parseFloat(brokerageMatch[1]));
    }

    // STT: "Securities Transaction Tax    -9.00"
    const sttMatch = text.match(/Securities Transaction Tax\s+(-?[\d.]+)/i);
    if (sttMatch) {
        charges.stt = Math.abs(parseFloat(sttMatch[1]));
    }

    // Exchange Charges
    const exchangeMatch = text.match(/Exchange Transaction Charges\s+(-?[\d.]+)/i);
    if (exchangeMatch) {
        charges.exchangeCharges = Math.abs(parseFloat(exchangeMatch[1]));
    }

    // GST (IGST or CGST+SGST)
    const igstMatch = text.match(/IGST.*?\s+(-?[\d.]+)/i);
    if (igstMatch) {
        charges.gst = Math.abs(parseFloat(igstMatch[1]));
    } else {
        // Try CGST + SGST
        const cgstMatch = text.match(/CGST.*?\s+(-?[\d.]+)/i);
        const sgstMatch = text.match(/SGST.*?\s+(-?[\d.]+)/i);
        if (cgstMatch && sgstMatch) {
            charges.gst = Math.abs(parseFloat(cgstMatch[1])) + Math.abs(parseFloat(sgstMatch[1]));
        }
    }

    // SEBI Turnover Fees
    const sebiMatch = text.match(/SEBI Turnover Fees\s+(-?[\d.]+)/i);
    if (sebiMatch) {
        charges.sebiCharges = Math.abs(parseFloat(sebiMatch[1]));
    }

    // Stamp Duty
    const stampMatch = text.match(/Stamp Duty\s+(-?[\d.]+)/i);
    if (stampMatch) {
        charges.stampDuty = Math.abs(parseFloat(stampMatch[1]));
    }

    // IPFT Charges
    const ipftMatch = text.match(/IPFT Charges\s+(-?[\d.]+)/i);
    if (ipftMatch) {
        charges.ipftCharges = Math.abs(parseFloat(ipftMatch[1]));
    }

    // Net Amount Receivable/Payable
    const netMatch = text.match(/Net Amount (?:Receivable|Payable).*?Client\s+(-?[\d.]+)/i);
    if (netMatch) {
        charges.netAmount = Math.abs(parseFloat(netMatch[1]));
    }

    // Calculate total charges
    charges.totalCharges = charges.brokerage + charges.stt + charges.exchangeCharges +
        charges.gst + charges.sebiCharges + charges.stampDuty + charges.ipftCharges;

    console.log('Extracted charges:', charges);

    return charges;
}

/**
 * Merge transaction data from different sections
 * Combines equity table, annexure A orders, and charges
 */
function mergeTransactionData(equityTransactions, detailedOrders, charges, tradeDate) {
    const transactions = [];

    // If we have detailed orders from Annexure A, use those as primary source
    if (detailedOrders.length > 0) {
        for (const order of detailedOrders) {
            // Find matching equity transaction by security name or ISIN
            const equityMatch = equityTransactions.find(eq =>
                eq.isin === order.isin ||
                eq.securityName.toLowerCase().includes(order.security.toLowerCase().substring(0, 10))
            );

            // Proportionally allocate charges based on transaction value
            const transactionRatio = order.netTotal / charges.netAmount;

            const transaction = {
                date: tradeDate,
                type: order.type,
                script_name: order.security,
                isin: order.isin || equityMatch?.isin || '',
                quantity: order.quantity,
                price: order.grossPrice,
                amount: order.netTotal,

                // Proportional charges
                brokerage: parseFloat((charges.brokerage * transactionRatio).toFixed(2)),
                stt: parseFloat((charges.stt * transactionRatio).toFixed(2)),
                exchange_charges: parseFloat((charges.exchangeCharges * transactionRatio).toFixed(2)),
                gst: parseFloat((charges.gst * transactionRatio).toFixed(2)),
                sebi_charges: parseFloat((charges.sebiCharges * transactionRatio).toFixed(2)),
                stamp_duty: parseFloat((charges.stampDuty * transactionRatio).toFixed(2)),

                total_charges: 0, // Will be calculated
                net_amount: 0 // Will be calculated
            };

            // Calculate total charges for this transaction
            transaction.total_charges = transaction.brokerage + transaction.stt +
                transaction.exchange_charges + transaction.gst +
                transaction.sebi_charges + transaction.stamp_duty;

            // Calculate net amount
            if (transaction.type === 'BUY') {
                transaction.net_amount = transaction.amount + transaction.total_charges;
            } else {
                transaction.net_amount = transaction.amount - transaction.total_charges;
            }

            transactions.push(transaction);
        }
    }
    // Fallback: use equity transactions if no annexure data
    else if (equityTransactions.length > 0) {
        for (const eq of equityTransactions) {
            const transactionRatio = eq.netAmount / charges.netAmount;

            const transaction = {
                date: tradeDate,
                type: 'BUY', // Assume BUY if not specified (from context in screenshots)
                script_name: eq.securityName,
                isin: eq.isin,
                quantity: eq.quantity,
                price: eq.price,
                amount: eq.amount,

                brokerage: parseFloat((charges.brokerage * transactionRatio).toFixed(2)),
                stt: parseFloat((charges.stt * transactionRatio).toFixed(2)),
                exchange_charges: parseFloat((charges.exchangeCharges * transactionRatio).toFixed(2)),
                gst: parseFloat((charges.gst * transactionRatio).toFixed(2)),
                sebi_charges: parseFloat((charges.sebiCharges * transactionRatio).toFixed(2)),
                stamp_duty: parseFloat((charges.stampDuty * transactionRatio).toFixed(2)),

                total_charges: 0,
                net_amount: eq.netAmount
            };

            transaction.total_charges = transaction.brokerage + transaction.stt +
                transaction.exchange_charges + transaction.gst +
                transaction.sebi_charges + transaction.stamp_duty;

            transactions.push(transaction);
        }
    }

    return transactions;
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