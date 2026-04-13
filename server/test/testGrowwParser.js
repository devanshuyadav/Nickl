// backend/test/testGrowwParser.js
// Test script for the improved Groww contract note parser

const { parseContractNote } = require('../services/pdfParser');
const path = require('path');

/**
 * Test the parser with a real Groww contract note
 */
async function testParser() {
    console.log('🧪 Testing Groww Contract Note Parser\n');
    console.log('='.repeat(60));

    // Get PDF path from command line or use default
    const pdfPath = process.argv[2] || './test-samples/groww-contract-note.pdf';

    console.log(`📄 Processing: ${pdfPath}\n`);

    try {
        // Parse the contract note
        const startTime = Date.now();
        const result = await parseContractNote(pdfPath, "BFRPY6947R");
        const endTime = Date.now();

        console.log('='.repeat(60));
        console.log('✅ PARSING SUCCESSFUL');
        console.log('='.repeat(60));
        console.log(`⏱️  Time taken: ${endTime - startTime}ms\n`);

        // Display results
        console.log('📊 SUMMARY');
        console.log('-'.repeat(60));
        console.log(`Broker:            ${result.broker}`);
        console.log(`Trade Date:        ${result.tradeDate.toLocaleDateString('en-IN')}`);
        console.log(`Transactions:      ${result.totalTransactions}`);
        console.log();

        // Display charges
        console.log('💰 CHARGES BREAKDOWN');
        console.log('-'.repeat(60));
        console.log(`Brokerage:         ₹${result.rawCharges.brokerage.toFixed(2)}`);
        console.log(`STT:               ₹${result.rawCharges.stt.toFixed(2)}`);
        console.log(`Exchange Charges:  ₹${result.rawCharges.exchangeCharges.toFixed(2)}`);
        console.log(`GST:               ₹${result.rawCharges.gst.toFixed(2)}`);
        console.log(`SEBI Charges:      ₹${result.rawCharges.sebiCharges.toFixed(2)}`);
        console.log(`Stamp Duty:        ₹${result.rawCharges.stampDuty.toFixed(2)}`);
        console.log('-'.repeat(60));
        console.log(`Total Charges:     ₹${result.rawCharges.totalCharges.toFixed(2)}`);
        console.log(`Net Amount:        ₹${result.rawCharges.netAmount.toFixed(2)}`);
        console.log();

        // Display transactions
        console.log('📈 TRANSACTIONS');
        console.log('='.repeat(60));

        result.transactions.forEach((txn, index) => {
            console.log(`\nTransaction ${index + 1}:`);
            console.log('-'.repeat(60));
            console.log(`Type:              ${txn.type}`);
            console.log(`Security:          ${txn.script_name}`);
            console.log(`ISIN:              ${txn.isin || 'N/A'}`);
            console.log(`Quantity:          ${txn.quantity}`);
            console.log(`Price:             ₹${txn.price.toFixed(2)}`);
            console.log(`Trade Value:       ₹${txn.amount.toFixed(2)}`);
            console.log();
            console.log('Charges:');
            console.log(`  Brokerage:       ₹${txn.brokerage.toFixed(2)}`);
            console.log(`  STT:             ₹${txn.stt.toFixed(2)}`);
            console.log(`  Exchange:        ₹${txn.exchange_charges.toFixed(2)}`);
            console.log(`  GST:             ₹${txn.gst.toFixed(2)}`);
            console.log(`  SEBI:            ₹${txn.sebi_charges.toFixed(2)}`);
            console.log(`  Stamp Duty:      ₹${txn.stamp_duty.toFixed(2)}`);
            console.log(`  Total:           ₹${txn.total_charges.toFixed(2)}`);
            console.log();
            console.log(`NET AMOUNT:        ₹${txn.net_amount.toFixed(2)}`);
        });

        console.log('\n' + '='.repeat(60));

        // Validation
        console.log('\n🔍 VALIDATION');
        console.log('-'.repeat(60));

        const totalNetAmount = result.transactions.reduce((sum, txn) => sum + txn.net_amount, 0);
        const chargesMatch = Math.abs(totalNetAmount - result.rawCharges.netAmount) < 0.1;

        console.log(`Sum of transaction net amounts: ₹${totalNetAmount.toFixed(2)}`);
        console.log(`Contract note net amount:       ₹${result.rawCharges.netAmount.toFixed(2)}`);
        console.log(`Match:                          ${chargesMatch ? '✅ YES' : '❌ NO'}`);

        if (!chargesMatch) {
            console.log(`⚠️  Difference: ₹${Math.abs(totalNetAmount - result.rawCharges.netAmount).toFixed(2)}`);
        }

        console.log();

        // Export to JSON for inspection
        const fs = require('fs');
        const outputPath = path.join(__dirname, 'parsed-result.json');
        fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
        console.log(`📝 Full output saved to: ${outputPath}\n`);

        // Return result for use in other tests
        return result;

    } catch (error) {
        console.log('='.repeat(60));
        console.log('❌ PARSING FAILED');
        console.log('='.repeat(60));
        console.error('Error:', error.message);
        console.error('\nStack trace:');
        console.error(error.stack);
        console.log('\n💡 Troubleshooting:');
        console.log('  1. Check that the PDF file exists');
        console.log('  2. Verify it\'s a valid Groww contract note');
        console.log('  3. Ensure pdf-parse is installed (npm install pdf-parse)');
        console.log('  4. Check if PDF is password-protected');
        console.log();

        process.exit(1);
    }
}

/**
 * Test multiple contract notes
 */
async function testMultiple() {
    const testFiles = [
        './test-samples/groww-buy.pdf',
        './test-samples/groww-sell.pdf',
        './test-samples/groww-mixed.pdf'
    ];

    console.log('🧪 Testing Multiple Contract Notes\n');

    for (const file of testFiles) {
        if (require('fs').existsSync(file)) {
            console.log(`\nTesting: ${file}`);
            await testParser(file);
            console.log('\n' + '='.repeat(60) + '\n');
        }
    }
}

// Run the test
if (require.main === module) {
    const mode = process.argv[3];

    if (mode === '--multiple') {
        testMultiple().catch(console.error);
    } else {
        testParser().catch(console.error);
    }
}

module.exports = { testParser };