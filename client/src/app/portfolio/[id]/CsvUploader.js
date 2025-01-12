"use client";

import { useState } from 'react';

import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    Title,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Title);


const CsvUploader = () => {
    const [parsedData, setParsedData] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [ticker, setTicker] = useState([]);

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Extract the filename
        const fileName = file.name;

        // Extract the ticker from the filename (e.g., "BAJAJFINSV")
        // const ticker = fileName.split('-')[2];
        setTicker(fileName.split('-')[2]);
        console.log("Ticker:", ticker);

        const reader = new FileReader();

        reader.onload = (e) => {
            const csvText = e.target.result;

            // Regex to match values inside quotes and preserve commas inside them
            const regex = /(".*?"|[^",\n]+)(?=\s*,|\s*$)/g;

            // Split the text into rows
            const rows = csvText.split('\n').filter((row) => row.trim() !== '');

            // Parse each row correctly considering quoted values
            const parsedRows = rows.map(row => {
                const values = [...row.matchAll(regex)].map(match => match[0].replace(/"/g, '').trim());
                return values;
            });

            // Now process headers and data rows
            const allHeaders = parsedRows[0];

            // Extract headers and filter them to keep only Date and Close
            // const allHeaders = rows[0].split(',').map((header) => header.replace(/"/g, '').trim()); // Remove quotes and trim spaces
            console.log("allHeaders:", allHeaders);

            const selectedHeaders = ['Date', 'close'];
            console.log("selectedHeaders:", selectedHeaders);

            const headerIndices = selectedHeaders.map((header) =>
                allHeaders.findIndex((h) => h.trim() === header)
            );
            console.log("headerIndices:", headerIndices);
            console.log("---")

            // Validate headers
            if (headerIndices.includes(-1)) {
                alert("The CSV file must include 'Date' and 'Close' columns.");
                return;
            }

            // Initialize an array to hold the parsed data
            const data = [];

            // Extract data rows and calculate the Close Difference and Percent Change
            parsedRows.slice(1).forEach((row, rowIndex) => {
                const filteredRow = headerIndices.reduce((obj, index, i) => {
                    if (selectedHeaders[i] === 'Date') {
                        obj[selectedHeaders[i]] = row[index]; // Date
                    } else if (selectedHeaders[i] === 'close') {
                        // Remove commas and parse Close value
                        obj[selectedHeaders[i]] = parseFloat(row[index].replace(/\,/g, ''));
                    }
                    return obj;
                }, {});

                // Calculate the difference between the current and next close values
                if (rowIndex < rows.length - 2) {
                    const currentClose = parseFloat(filteredRow.close);
                    // const nextRow = rows[rowIndex + 2].split(',').map((value) => value.trim());
                    const nextRow = parsedRows[rowIndex + 2];
                    // const nextClose = parseFloat(nextRow[headerIndices[1]]);
                    const nextClose = parseFloat(nextRow[headerIndices[1]].replace(/,/g, '')); // Remove commas in nextClose value

                    // If there's a valid nextClose value, calculate the difference and percent change
                    if (!isNaN(currentClose) && !isNaN(nextClose)) {
                        console.log("currentClose:", currentClose, ", nextClose:", nextClose);

                        const closeDiff = currentClose - nextClose;
                        const percentChange = (closeDiff / nextClose) * 100;
                        console.log("closeDiff:", closeDiff, ", percentChange", percentChange);
                        console.log("------------------------");

                        filteredRow['Close Difference'] = closeDiff.toFixed(2);
                        filteredRow['Percent Change'] = percentChange.toFixed(2) + '%';
                    } else {
                        filteredRow['Close Difference'] = '0.00';
                        filteredRow['Percent Change'] = '0.00%';
                    }
                } else {
                    // For the last row, use 0 as no next value exists
                    filteredRow['Close Difference'] = '0.00';
                    filteredRow['Percent Change'] = '0.00%';
                }

                data.push(filteredRow);
            });

            // Update headers to include 'Close Difference' and 'Percent Change'
            setHeaders([...selectedHeaders, 'Close Difference', 'Percent Change']);
            setParsedData(data);
        };

        reader.readAsText(file);
    };

    const chartData = {
        labels: parsedData.map((row) => row.Date),
        datasets: [
            {
                label: 'Close Value',
                data: parsedData.map((row) => parseFloat(row.close)),
                borderColor: '#00B386',
                backgroundColor: '#00B386',
                borderWidth: 1,
                pointRadius: 3,
                fill: true,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        scales: {
            x: {
                reverse: true, // Automatically reverse the order of the x-axis
            },
        },
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: ticker,
            },
            tooltip: {
                callbacks: {
                    label: function (tooltipItem) {
                        const index = tooltipItem.dataIndex; // Get the current data index
                        const closeValue = tooltipItem.raw; // Access the Close value
                        const percentChange =
                            parsedData[index]?.['Percent Change'] || '0.00%'; // Retrieve percent change

                        return [
                            `Close: ${closeValue}`,
                            `Percent Change: ${percentChange}`,
                        ];
                    },
                },
            },
        },
    };


    return (
        <div className="p-4 w-full" >



            {parsedData.length > 0 ? (
                <div>
                    <h2 className="text-xl font-semibold mb-4">{ticker} &#x2022; NSE</h2>
                    <Line data={chartData} options={chartOptions} />
                </div>
            ) :
                (
                    <div>
                        <h1 className="text-2xl font-bold mb-4">Upload and Parse CSV</h1>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileUpload}
                            className="mb-4 px-3 py-2 border border-gray-300 rounded-md"
                        />
                    </div>
                )
            }


            {
                parsedData.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="table-auto w-full border-collapse border border-gray-300">
                            <thead>
                                <tr className="">
                                    {headers.map((header, index) => (
                                        <th
                                            key={index}
                                            className="px-4 py-2 border border-gray-300 text-left"
                                        >
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {parsedData.map((row, rowIndex) => (
                                    <tr
                                        key={rowIndex}
                                    >
                                        {headers.map((header, colIndex) => (
                                            <td
                                                key={colIndex}
                                                className="px-4 py-2 border border-gray-300"
                                            >
                                                {row[header]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            }
        </div >
    );
};

export default CsvUploader;
