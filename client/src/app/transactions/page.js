"use client";
import { useEffect, useState } from "react";

export default function Page() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch transactions from the backend
    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const URL = `${process.env.NEXT_PUBLIC_SERVER}/transaction`;
                console.log(URL);
                const response = await fetch(URL);
                const data = await response.json();
                setTransactions(data);
            } catch (error) {
                console.error("Error fetching transactions:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    // Method to delete a transaction
    const deleteTransaction = async (id) => {
        try {
            const URL = `${process.env.NEXT_PUBLIC_SERVER}/transaction/${id}`;
            console.log(URL);
            const response = await fetch(URL, {
                method: "DELETE",
            });

            if (response.ok) {
                // Remove the deleted transaction from the state
                setTransactions((prevTransactions) =>
                    prevTransactions.filter((transaction) => transaction._id !== id)
                );
            } else {
                console.error("Failed to delete transaction:", await response.text());
            }
        } catch (error) {
            console.error("Error deleting transaction:", error);
        }
    };

    return (
        <div className="grid grid-rows-[20px_1fr_20px] min-h-screen p-8 sm:p-20 font-[family-name:var(--font-geist-sans)]">
            <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start w-full">
                <h1 className="text-xl font-bold">Transactions</h1>
                {loading ? (
                    <p>Loading...</p>
                ) : transactions.length > 0 ? (
                    <table className="table-auto w-full">
                        <thead>
                            <tr className="bg-slate-100 dark:bg-[#3c3c3c]">
                                <th className="px-4 py-2">Date</th>
                                <th className="px-4 py-2">Ticker</th>
                                <th className="px-4 py-2">Price</th>
                                <th className="px-4 py-2">Type</th>
                                <th className="px-4 py-2">Quantity</th>
                                <th className="px-4 py-2">Delete</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((transaction, index) => (
                                <tr key={index} className="font-mono">
                                    <td className="text-center px-4 py-2">
                                        {new Date(transaction.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-4 py-2">
                                        {transaction.ticker}
                                    </td>
                                    <td className="px-4 py-2">
                                        {transaction.price}
                                    </td>
                                    <td className="text-center px-4 py-2">
                                        {transaction.transactionType}
                                    </td>
                                    <td className="text-center px-4 py-2">
                                        {transaction.quantity}
                                    </td>
                                    <td className="text-center hover:text-red-500 px-4 py-2">
                                        <button onClick={() => deleteTransaction(transaction._id)}>x</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p>No transactions found.</p>
                )}
            </main>
        </div>
    );
}
