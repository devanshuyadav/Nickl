"use client";

import Link from "next/link";
import { useState } from "react";
import Papa from "papaparse";

export default function UploadStockDataPage() {
    const [customFile, setCustomFile] = useState(null);
    const [nseFile, setNseFile] = useState(null);
    const [ticker, setTicker] = useState("");

    const [uploadStatus, setUploadStatus] = useState({ custom: "", nse: "" });
    const [loading, setLoading] = useState({ custom: false, nse: false });

    // Handle file input changes
    const handleFileChange = (event, fileType) => {
        const file = event.target.files[0];
        if (fileType === "custom") {
            setCustomFile(file);
            setUploadStatus((prev) => ({ ...prev, custom: "" }));
        } else if (fileType === "nse") {
            setNseFile(file);
            setUploadStatus((prev) => ({ ...prev, nse: "" }));
        }
    };

    // Upload custom file's stock data to the server
    const handleCustomUpload = async () => {
        if (!customFile) {
            setUploadStatus((prev) => ({ ...prev, custom: "File not selected!" }));
            return;
        }

        setLoading((prev) => ({ ...prev, custom: true }));
        try {
            const formData = new FormData();
            formData.append("file", customFile);
            const URL = `${process.env.NEXT_PUBLIC_SERVER}/stocks/upload`;
            const response = await fetch(URL, {
                method: "POST",
                body: formData,
            });
            if (!response.ok) { throw new Error("Failed to upload custom file."); }
            setUploadStatus((prev) => ({ ...prev, custom: "Upload successful!" }));
        } catch (error) {
            console.error("Error uploading custom file:", error);
            setUploadStatus((prev) => ({ ...prev, custom: `Error uploading custom file: ${error.message}` }));
        } finally {
            setLoading({ ...loading, custom: false });
        }
    };

    // Upload custom file's stock data to the server
    const handleNSEUpload = async () => {
        if (!ticker) {
            setUploadStatus((prev) => ({ ...prev, nse: "Ticker not found!" })); return;
        }
        if (!nseFile) {
            setUploadStatus((prev) => ({ ...prev, nse: "File not selected!" })); return;
        }

        setLoading({ ...loading, nse: true });
        try {
            const fileContent = await nseFile.text();
            const parsedData = Papa.parse(fileContent, { header: true });

            console.log("parsedData", parsedData);

            parsedData.data.forEach(row => {
                const trimmedRow = Object.fromEntries(
                    Object.entries(row).map(([key, value]) => [key.trim(), value])
                );
                console.log("Row after trimming:", JSON.stringify(trimmedRow, null, 2));
            })

            // Extract and validate the data
            const extractedData = parsedData.data
                .map((row) => {
                    const trimmedRow = Object.fromEntries(
                        Object.entries(row).map(([key, value]) => [key.trim(), value])
                    );

                    if (Object.keys(trimmedRow).length < 2) {
                        console.warn("Skipping row with insufficient data:", trimmedRow);
                        return null;
                    }

                    return {
                        date: trimmedRow.Date?.trim(),
                        price: trimmedRow.close ? parseFloat(trimmedRow.close.replace(/,/g, '')) : NaN,
                        ticker,
                    };
                })
                .filter((row) => row && row.date && row.price && !isNaN(row.price)); // Ensure only valid rows

            if (!extractedData.length) {
                throw new Error("No valid data found in the file.");
            }

            console.log("Payload data to send:", extractedData);
            // console.log(JSON.stringify({ type: "nse", data: extractedData }));

            const URL = `${process.env.NEXT_PUBLIC_SERVER}/stocks/upload`;
            const payload = { type: "nse", data: extractedData };
            console.log("Full payload:", JSON.stringify(payload));

            const response = await fetch(URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!response.ok) { throw new Error("Failed to upload NSE file."); }
            setUploadStatus((prev) => ({ ...prev, nse: "Upload successful!" }));
        } catch (error) {
            console.error("Error uploading NSE file:", error);
            setUploadStatus((prev) => ({ ...prev, nse: `Error uploading NSE file: ${error.message}` }));
        } finally {
            setLoading({ ...loading, nse: false });
        }
    };

    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
                <div className="relative overflow-x-auto w-full shadow-md sm:rounded-lg">
                    <table className="w-full text-sm text-left rtl:text-right text-zinc-500 dark:text-zinc-400">
                        <caption className="p-5 text-lg font-semibold text-left rtl:text-right text-zinc-900 bg-zinc-50 dark:text-white dark:bg-zinc-800">
                            Upload Stock Data - Historical data
                            <p className="mt-1 text-sm font-normal text-zinc-500 dark:text-zinc-400">Upload CSV to update historical data for a stored ticker.{" "}
                                <Link href="/stocks" className="font-medium text-green-600 dark:text-green-500 hover:underline">See all Stock Data</Link>.
                            </p>
                        </caption>
                        <tbody>
                            {/* Custom File Upload */}
                            <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    Custom CSV File upload
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    <input type="file" accept=".csv" className="file-input"
                                        onChange={(e) => handleFileChange(e, "custom")}
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                                        onClick={handleCustomUpload}
                                        disabled={loading.custom}
                                    >
                                        {loading.custom ? "Uploading..." : "Upload"}
                                    </button></td>
                                <td className="px-6 py-4">
                                    {uploadStatus.custom && <p className="italic">{uploadStatus.custom}</p>}
                                </td>
                            </tr>

                            {/* NSE file upload */}
                            <tr className="bg-zinc-50 border-b dark:bg-zinc-800 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    NSE Historical Data CSV upload
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    <input type="file" accept=".csv" className="file-input"
                                        onChange={(e) => handleFileChange(e, "nse")}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Enter Ticker"
                                        value={ticker}
                                        onChange={(e) => setTicker(e.target.value)}
                                        className="mt-2 px-2 py-1 border rounded"
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                                        onClick={handleNSEUpload}
                                        disabled={loading.nse}
                                    >
                                        {loading.nse ? "Uploading..." : "Upload"}
                                    </button></td>
                                <td className="px-6 py-4">
                                    {uploadStatus.nse && <p className="italic">{uploadStatus.nse}</p>}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </main >
        </div >
    );
}