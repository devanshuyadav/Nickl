"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function StocksDataPage() {
    const [loading, setLoading] = useState(false);
    const [stockData, setStockData] = useState(null);
    const [filterTicker, setFilterTicker] = useState("");
    const [showFilterInput, setShowFilterInput] = useState(true);

    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const fetchStockData = async () => {
        setLoading(true);
        setStockData(null);
        try {
            await delay(1000);
            const URL = `${process.env.NEXT_PUBLIC_SERVER}/stocks`;
            const response = await fetch(URL);
            if (!response.ok) {
                throw new Error("Failed to fetch all stocks data. Please try again.");
            }
            const data = await response.json();
            const sortedData = data.sort((a, b) => a.ticker.localeCompare(b.ticker)); // Sort by ticker
            sortedData.forEach(stock => {
                stock.historicalData = Object.entries(stock.historicalData)
                    .sort(([dateA], [dateB]) => {
                        // Convert to Date objects for comparison
                        const [dayA, monthA, yearA] = dateA.split("-").map(Number);
                        const [dayB, monthB, yearB] = dateB.split("-").map(Number);
                        const dateObjA = new Date(yearA, monthA - 1, dayA);
                        const dateObjB = new Date(yearB, monthB - 1, dayB);
                        return dateObjA - dateObjB;
                    })
                    .reduce((acc, [key, value]) => {
                        acc[key] = value;
                        return acc;
                    }, {});
            });
            console.log(sortedData);
            setStockData(sortedData);
        } catch (err) {
            console.error("Error fetching all stocks data:", err);
        } finally {
            setLoading(false);
        }
    };


    // Initial fetch on component mount
    useEffect(() => { fetchStockData(); }, []);

    // Filter stock data based on ticker
    const filteredStockData = stockData?.filter((stock) =>
        stock.ticker.toLowerCase().includes(filterTicker.toLowerCase())
    );

    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className=" flex flex-col gap-8 row-start-2 items-center sm:items-start">
                <div className="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                    <div className="absolute right-1 top-4">
                        <button type="button" onClick={fetchStockData} className="text-sm bg-zinc-100 rounded-md px-5 py-2.5 me-2 mb-2 dark:bg-zinc-700">Refresh</button>
                    </div>
                    <table className="w-full text-sm text-left rtl:text-right text-zinc-500 dark:text-zinc-400">
                        <caption className="p-5 text-lg font-semibold text-left rtl:text-right text-zinc-900 bg-zinc-50 dark:text-white dark:bg-zinc-800">
                            All Stock Data - Historical data
                            <p className="mt-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">Fetch all historical data for all stored ticker.{" "}
                                <Link href="/stocks/upload" className="font-medium text-green-600 dark:text-green-500 hover:underline">Add/Update Stock Data</Link>.
                            </p>
                        </caption>
                        <thead className="text-xs text-zinc-700 uppercase bg-zinc-100 dark:bg-zinc-700 dark:text-zinc-400">
                            <tr>
                                <th
                                    scope="col"
                                    className="flex items-baseline gap-3 px-6 py-3 cursor-pointer"

                                >
                                    {/* <span onClick={() => setShowFilterInput(!showFilterInput)}>Search </span> */}
                                    {showFilterInput ? (
                                        <input
                                            type="text"
                                            placeholder="Start typing to filter by ticker"
                                            value={filterTicker}
                                            onChange={(e) => setFilterTicker(e.target.value)}
                                            className="py-1 px-2 rounded focus:outline-none font-normal"
                                        />
                                    ) :
                                        (<span>Ticker</span>)}
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Date
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Close Price
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="text-center py-4">
                                        <div className="text-center w-full">
                                            <div role="status">
                                                {/* Loading Spinner */}
                                                <svg
                                                    aria-hidden="true"
                                                    className="inline w-8 h-8 text-zinc-200 animate-spin dark:text-zinc-600 fill-green-600"
                                                    viewBox="0 0 100 101"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                                        fill="currentColor"
                                                    />
                                                    <path
                                                        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                                        fill="currentFill"
                                                    />
                                                </svg>
                                                <span className="sr-only">Loading...</span>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredStockData && filteredStockData.length > 0 ? (
                                filteredStockData.map((stock) =>
                                    Object.entries(stock.historicalData).map(([date, price]) => (
                                        <tr
                                            key={`${stock._id}-${date}`}
                                            className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700"
                                        >
                                            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {stock.ticker}
                                            </td>
                                            <td className="px-6 py-4">{date}</td>
                                            <td className="px-6 py-4">&#8377; {price.toFixed(2)}</td>
                                        </tr>
                                    ))
                                )
                            ) : (
                                <tr>
                                    <td colSpan="3" className="text-center py-4">
                                        No data available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main >
        </div >
    );
}
