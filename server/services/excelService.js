const ExcelJS = require('exceljs');
const path = require('path');

async function updateInvestments(transactions) {
    // Path to your local OneDrive folder
    const filePath = path.join(process.env.HOME, 'OneDrive', 'Nickl', 'Investments.xlsx');
    const workbook = new ExcelJS.Workbook();

    if (fs.existsSync(filePath)) {
        await workbook.xlsx.readFile(filePath);
    } else {
        const sheet = workbook.addWorksheet('Transactions');
        sheet.columns = [
            { header: 'Date', key: 'date' },
            { header: 'Script', key: 'script' },
            { header: 'Type', key: 'type' },
            { header: 'Qty', key: 'qty' },
            { header: 'Price', key: 'price' }
        ];
    }

    const worksheet = workbook.getWorksheet('Transactions');
    transactions.forEach(txn => {
        worksheet.addRow([new Date(), txn.script_name, txn.type, txn.quantity, txn.price]);
    });

    await workbook.xlsx.writeFile(filePath);
}