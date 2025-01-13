import Image from "next/image";
import Link from "next/link";

// :/stocks
export default function Page() {
    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
                <div className="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                    <table className="w-full text-sm text-left rtl:text-right text-zinc-500 dark:text-zinc-400">
                        <caption className="p-5 text-lg font-semibold text-left rtl:text-right text-zinc-900 bg-zinc-50 dark:text-white dark:bg-zinc-800">
                            Stocks Dashboard
                            <p className="mt-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">A consolidated dashboard to keep track of all your stock holdings.{" "}
                                <Link href="/transactions" className="font-medium text-green-600 dark:text-green-500 hover:underline">See all transactions</Link>.
                            </p>
                        </caption>
                        <thead className="text-xs text-zinc-700 uppercase bg-zinc-100 dark:bg-zinc-700 dark:text-zinc-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">
                                    Stock name
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Ticker
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Quantity
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Average Price
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Current Price
                                </th>
                                <th scope="col" className="px-6 py-3">
                                    Return (%)
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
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
                            </tr>
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}