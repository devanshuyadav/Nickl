"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// :/stocks
export default function Page() {
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchPortfolio() {
            console.log("Fetching portfolio");

            try {
                // fetch transactions and stock data
                const stockData_URL = `${process.env.NEXT_PUBLIC_SERVER}/stocks`;
                const transactions_URL = `${process.env.NEXT_PUBLIC_SERVER}/transactions`;

                const transactionsRes = await fetch(transactions_URL);
                const stockDataRes = await fetch(stockData_URL);

                if (!transactionsRes.ok) { throw new Error("Failed to fetch transactions"); }
                if (!stockDataRes.ok) { throw new Error("Failed to fetch stockData"); }

                const transactions = await transactionsRes.json();
                console.log("Transactions", transactions);

                const stockData = await stockDataRes.json();
                console.log("stockData", stockData);

                const portfolioData = calculatePortfolio(transactions, stockData)
                setPortfolio(portfolioData);
            } catch (error) {
                console.error("Error fetching portfolio:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchPortfolio();
    }, []);

    function calculatePortfolio(transactions, stockData) {
        const portfolioMap = {};

        transactions.forEach(({ ticker, quantity, price, transactionType }) => {
            if (!portfolioMap[ticker]) {
                portfolioMap[ticker] = { investedAmount: 0, remainingQuantity: 0, realizedProfit: 0 };
            }

            if (transactionType === "buy") {
                portfolioMap[ticker].investedAmount += quantity * price;
                portfolioMap[ticker].remainingQuantity += quantity;
            } else if (transactionType === "sell") {
                if (portfolioMap[ticker].remainingQuantity > 0) {
                    const avgBuyPrice = portfolioMap[ticker].investedAmount / portfolioMap[ticker].remainingQuantity;
                    portfolioMap[ticker].realizedProfit += quantity * (price - avgBuyPrice);
                }
                portfolioMap[ticker].remainingQuantity -= quantity;
            }
        });

        return Object.keys(portfolioMap).map((ticker) => {
            const latestStock = stockData.find((stock) => stock.ticker === ticker);
            console.log("latestStock", latestStock);

            console.log(ticker, latestStock)
            console.log(latestStock.historicalData)

            if (latestStock && latestStock.historicalData) {
                const latestDate = Object.keys(latestStock.historicalData)
                    .sort((a, b) => new Date(a) - new Date(b))
                    .pop();
                console.log("latestDate", latestDate);

                var currentPrice = latestStock.historicalData[latestDate]; // Get the latest price
                console.log("currentPrice", currentPrice);
            } else {
                var currentPrice = 0;
            }
            console.log("currentPrice", currentPrice);

            const remainingQuantity = portfolioMap[ticker].remainingQuantity;
            console.log("remainingQuantity", remainingQuantity);

            const investedAmount = portfolioMap[ticker].investedAmount;
            console.log("investedAmount", investedAmount);

            const currentAmount = remainingQuantity * currentPrice;
            console.log("currentAmount", currentAmount);

            const unrealizedProfit = remainingQuantity > 0 ? currentAmount - investedAmount : 0;
            console.log("unrealizedProfit", unrealizedProfit);

            const currentReturn = currentAmount - investedAmount + portfolioMap[ticker].realizedProfit;
            console.log("currentReturn", currentReturn);

            const currentReturnPercentage = investedAmount > 0 ? (currentReturn / investedAmount) * 100 : 0;
            console.log("currentReturnPercentage", currentReturnPercentage);

            return {
                ticker,
                investedAmount,
                currentAmount,
                currentReturn,
                currentReturnPercentage,
                currentPrice,
                unrealizedProfit,
                realizedProfit: portfolioMap[ticker].realizedProfit,
            };
        });
    }

    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
                <div className="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                    <table className="w-full text-sm text-left rtl:text-right text-zinc-500 dark:text-zinc-400">
                        <caption className="p-5 text-lg font-semibold text-left rtl:text-right text-zinc-900 bg-zinc-50 dark:text-white dark:bg-zinc-800">
                            Stock Portfolio
                            <p className="mt-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">A consolidated dashboard to keep track of all your stock holdings.{" "}
                                <Link href="/transactions" className="font-medium text-green-600 dark:text-green-500 hover:underline">See all transactions</Link>.
                            </p>
                        </caption>
                        <thead className="text-xs text-zinc-700 uppercase bg-zinc-100 dark:bg-zinc-700 dark:text-zinc-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">
                                    Ticker
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Current Price
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Invested Amount
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Current Amount
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Current Return
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Current Return %
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Unrealized Profit
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Realized Profit
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {portfolio.map(({ ticker, investedAmount, currentAmount, currentReturn, currentReturnPercentage, currentPrice, unrealizedProfit, realizedProfit }) => (
                                <tr key={ticker} className="border">
                                    <td className="border p-2">{ticker}</td>
                                    <td className="border p-2">{currentPrice}</td>
                                    <td className="border p-2">{investedAmount.toFixed(2)}</td>
                                    <td className="border p-2">{currentAmount.toFixed(2)}</td>
                                    <td className="border p-2">{currentReturn.toFixed(2)}</td>
                                    <td className="border p-2">{currentReturnPercentage.toFixed(2)}%</td>
                                    <td className="border p-2">{unrealizedProfit.toFixed(2)}</td>
                                    <td className="border p-2">{realizedProfit.toFixed(2)}</td>
                                </tr>
                            ))}
                            {/* <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Tata Motors Ltd.
                                </th>
                                <td className="px-6 py-4">
                                    TATAMOTORS
                                </td>
                                <td className="px-6 py-4">
                                    2
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 438.55
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 930.75
                                </td>
                                <td className="px-6 py-4">
                                    <a href="#" className="font-medium text-green-600 dark:text-green-500 hover:underline">&#x2b;112.23&#x25;</a>
                                </td>
                            </tr>

                            <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Himadri Speciality Chemical Ltd
                                </th>
                                <td className="px-6 py-4">
                                    NSE:HSCL
                                </td>
                                <td className="px-6 py-4">
                                    400
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 64.84
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 634.65
                                </td>
                                <td className="px-6 py-4">
                                    <a href="#" className="font-medium text-green-600 dark:text-green-500 hover:underline">&#x2b;878.79&#x25;</a>
                                </td>
                            </tr>

                            <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Remedium Lifecare
                                </th>
                                <td className="px-6 py-4">
                                    BSE:539561
                                </td>
                                <td className="px-6 py-4">
                                    100
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 20.13
                                </td>
                                <td className="px-6 py-4">
                                    &#8377; 8.65
                                </td>
                                <td className="px-6 py-4">
                                    <a href="#" className="font-medium text-red-600 dark:text-red-500 hover:underline">&#x2212;57.03&#x25;</a>
                                </td>
                            </tr> */}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}