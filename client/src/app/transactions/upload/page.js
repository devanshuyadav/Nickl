"use client";

import Link from "next/link";
import { useState } from "react";
import ContractNoteUpload from '../../components/ContractNoteUpload';

export default function UploadTransactionsPage() {
    const [transactionFile, setTransactionFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState("");
    const [loading, setLoading] = useState(false);

    const [manualTransaction, setManualTransaction] = useState({
        date: "", ticker: "", price: "", transactionType: "", quantity: "",
    });

    const [manualUploadStatus, setManualUploadStatus] = useState("");

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setTransactionFile(file);
        setUploadStatus("");
    };

    const handleUpload = async () => {
        if (!transactionFile) {
            setUploadStatus("Please select a file first.");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", transactionFile);

            console.log("uploading from client:", formData);

            const URL = `${process.env.NEXT_PUBLIC_SERVER}/transactions/upload`;
            const response = await fetch(URL, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) { throw new Error("Failed to upload transactions."); }
            setUploadStatus("Transactions uploaded successfully!");
        } catch (error) {
            console.error("Error uploading transactions:", error);
            setUploadStatus("Error uploading transactions.");
        } finally {
            setLoading(false);
        }
    };

    const handleManualInputChange = (event) => {
        const { name, value } = event.target;
        setManualTransaction((prev) => ({ ...prev, [name]: value }));
    };

    const handleManualUpload = async () => {
        setManualUploadStatus("");
        setLoading(true);

        try {
            const URL = `${process.env.NEXT_PUBLIC_SERVER}/transactions`;
            const response = await fetch(URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(manualTransaction),
            });

            if (!response.ok) {
                throw new Error("Failed to upload the transaction.");
            }

            setManualUploadStatus("Transaction uploaded successfully!");
            setManualTransaction({ date: "", ticker: "", price: "", transactionType: "", quantity: "" });
        } catch (error) {
            console.error("Error uploading the transaction:", error);
            setManualUploadStatus("Error uploading the transaction.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
                <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
                    <div className="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                        <table className="w-full text-sm text-left rtl:text-right text-zinc-500 dark:text-zinc-400">
                            <caption className="p-5 text-lg font-semibold text-left rtl:text-right text-zinc-900 bg-zinc-50 dark:text-white dark:bg-zinc-800">
                                Upload Transactions
                                <p className="mt-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">
                                    Upload CSV to update all transactions historical data.{" "}
                                    <Link href="/transactions"
                                        className="font-medium text-green-600 dark:text-green-500 hover:underline">
                                        See all Transactions
                                    </Link>.
                                </p>
                            </caption>
                            <tbody>
                                {/* Experimental File Upload */}
                                <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                        Transactions File upload
                                    </td>
                                    <td className="px-6 py-4 text">
                                        {/* <input type="file" accept=".csv" className="mb-4 outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800" onChange={handleFileChange} /> */}
                                        <ContractNoteUpload
                                            onUploadSuccess={(data) => {
                                                console.log('Upload successful:', data);
                                                // Refresh your portfolio/transactions
                                                refreshPortfolio();
                                            }}
                                            onUploadError={(error) => {
                                                console.error('Upload error:', error);
                                            }}
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <button onClick={handleUpload}
                                            className={`px-4 py-2 bg-green-500 text-white rounded ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                                            disabled={loading}
                                        >
                                            {loading ? "Uploading..." : "Upload"}
                                        </button></td>
                                    <td className="px-6 py-4">
                                        {uploadStatus && (
                                            <p className="mt-4 text-center text-sm text-gray-700">{uploadStatus}</p>
                                        )}
                                    </td>
                                </tr>
                                {/* Custom File Upload */}
                                <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                        Transactions File upload
                                    </td>
                                    <td className="px-6 py-4 text">
                                        <input type="file" accept=".csv" className="mb-4 outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800" onChange={handleFileChange} />
                                    </td>
                                    <td className="px-6 py-4">
                                        <button onClick={handleUpload}
                                            className={`px-4 py-2 bg-green-500 text-white rounded ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                                            disabled={loading}
                                        >
                                            {loading ? "Uploading..." : "Upload"}
                                        </button></td>
                                    <td className="px-6 py-4">
                                        {uploadStatus && (
                                            <p className="mt-4 text-center text-sm text-gray-700">{uploadStatus}</p>
                                        )}
                                    </td>
                                </tr>
                                {/* Manual Transaction Upload */}
                                <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 ">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                        Manually Add Transaction
                                    </td>
                                    <td className="px-6 py-4 flex flex-col gap-3">
                                        <input
                                            type="date" name="date" value={manualTransaction.date}
                                            onChange={handleManualInputChange}
                                            className="outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800"
                                        />
                                        <input
                                            type="text" name="ticker" value={manualTransaction.ticker}
                                            onChange={handleManualInputChange} placeholder="Ticker"
                                            className="outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800"
                                        />
                                        <input
                                            type="number" step="0.01" name="price" value={manualTransaction.price}
                                            onChange={handleManualInputChange} placeholder="Price"
                                            className="outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800"
                                        />
                                        <select
                                            name="transactionType" value={manualTransaction.transactionType} onChange={handleManualInputChange}
                                            className="outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900"
                                        >
                                            <option value="">Select Transaction Type</option>
                                            <option value="buy">Buy</option>
                                            <option value="sell">Sell</option>
                                        </select>
                                        <input
                                            type="number" name="quantity" value={manualTransaction.quantity}
                                            onChange={handleManualInputChange} placeholder="Quantity"
                                            className="outline-none rounded px-4 py-2 bg-zinc-50 dark:bg-zinc-900 placeholder:text-zinc-400 placeholder:dark:text-zinc-800"
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            type="button" onClick={handleManualUpload} disabled={loading}
                                            className={`px-4 py-2 bg-blue-500 text-white rounded ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                                        >
                                            {loading ? "Uploading..." : "Add Transaction"}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">
                                        {manualUploadStatus && <p className="mt-4 text-sm text-gray-700">{manualUploadStatus}</p>}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </main >
            </div >
        </div>
    );
}
