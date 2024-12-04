import Image from "next/image";
import CsvUploader from "./CsvUploader";
// :/stocks/{:id}

export default function Page({ params }) {
    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col row-start-2 items-start">
                <div className="text-xs -translate-y-6">Navigated to <code className="text-blue-500">/stocks/{params.id}/</code></div>
                <div className="text-xs">NSE:HSCL</div>
                <div className="text-lg font-semibold">Himadri Speciality Chemical Ltd</div>
                <div className="text-lg">₹654.50 <code className="text-sm align-middle py-0.5 px-1 rounded bg-red-100 dark:bg-red-500 text-red-800 dark:text-red-100">Today 0.85% down</code></div>
                <CsvUploader />
            </main>
        </div>
    );
}