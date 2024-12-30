const puppeteer = require("puppeteer");

const testResponse = async (req, res) => {
    // const ticker = 'TATAMOTORS';
    const ticker = 'TATAMOTORS';
    // const growwTicker = 'tata-motors-ltd';
    const growwTicker = 'tata-motors-ltd';
    const url = `https://groww.in/stocks/${growwTicker}`;

    try {
        // Launch Puppeteer browser in headless mode
        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();

        // Set a custom user-agent to mimic a real browser and avoid detection
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36');

        // Navigate to the Groww stock page and wait until the network is idle
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        // Wait for the element containing the stock price to load
        await page.waitForSelector('div.lpu38Pri span:nth-child(2)', { timeout: 60000 });

        // Extract the stock price
        const stockPrice = await page.evaluate(() => {
            const priceElement = document.querySelector('div.lpu38Pri span:nth-child(2)');
            return priceElement ? priceElement.innerText : null;
        });

        // Close the browser
        await browser.close();

        // Send the stock price as a response
        if (stockPrice) {
            res.json({ symbol: ticker, stockPrice });
        } else {
            res.status(404).json({ message: 'Stock price not found.' });
        }
    } catch (error) {
        console.error('Error fetching stock price:', error.message);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

module.exports = {
    testResponse
};