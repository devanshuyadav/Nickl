import Image from "next/image";
// :/stocks
export default function Page() {
    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
                <div class="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                    <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                        <caption class="p-5 text-lg font-semibold text-left rtl:text-right text-gray-900 bg-white dark:text-white dark:bg-gray-800">
                            Stocks Dashboard
                            <p class="mt-1 text-sm font-normal text-gray-500 dark:text-gray-400">A consolidated dashboard to keep track of all your stock holdings</p>
                        </caption>
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" class="px-6 py-3">
                                    Stock name
                                </th>
                                <th scope="col" class="px-6 py-3">
                                    Ticker
                                </th>
                                <th scope="col" class="px-6 py-3">
                                    Quantity
                                </th>
                                <th scope="col" class="px-6 py-3">
                                    Average Price
                                </th>
                                <th scope="col" class="px-6 py-3">
                                    Current Price
                                </th>
                                <th scope="col" class="px-6 py-3">
                                    Return (%)
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Tata Motors Ltd.
                                </th>
                                <td class="px-6 py-4">
                                    TATAMOTORS
                                </td>
                                <td class="px-6 py-4">
                                    2
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 438.55
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 930.75
                                </td>
                                <td class="px-6 py-4">
                                    <a href="#" class="font-medium text-green-600 dark:text-green-500 hover:underline">&#x2b;112.23&#x25;</a>
                                </td>
                            </tr>

                            <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Himadri Speciality Chemical Ltd
                                </th>
                                <td class="px-6 py-4">
                                    NSE:HSCL
                                </td>
                                <td class="px-6 py-4">
                                    400
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 64.84
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 634.65
                                </td>
                                <td class="px-6 py-4">
                                    <a href="#" class="font-medium text-green-600 dark:text-green-500 hover:underline">&#x2b;878.79&#x25;</a>
                                </td>
                            </tr>

                            <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <th scope="row" class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Remedium Lifecare
                                </th>
                                <td class="px-6 py-4">
                                    BSE:539561
                                </td>
                                <td class="px-6 py-4">
                                    100
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 20.13
                                </td>
                                <td class="px-6 py-4">
                                    &#8377; 8.65
                                </td>
                                <td class="px-6 py-4">
                                    <a href="#" class="font-medium text-red-600 dark:text-red-500 hover:underline">&#x2212;57.03&#x25;</a>
                                </td>
                            </tr>

                        </tbody>
                    </table>
                </div>


            </main>
        </div>
    );
}