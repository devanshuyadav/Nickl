// frontend/src/components/ContractNoteUpload.jsx
// React component for uploading contract note PDFs

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import './ContractNoteUpload.css';

const ContractNoteUpload = ({ onUploadSuccess, onUploadError }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    
    if (!file) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file');
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setError(null);
    setUploadedFile(file);
    await uploadFile(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1,
    multiple: false
  });

  const uploadFile = async (file) => {
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('contractNote', file);

    try {
      const response = await axios.post(
        '/api/contract-notes/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          }
        }
      );

      setExtractedData(response.data);
      
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

      // Reset after 3 seconds
      setTimeout(() => {
        setUploadedFile(null);
        setExtractedData(null);
        setUploadProgress(0);
      }, 3000);

    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Upload failed';
      setError(errorMessage);
      
      if (onUploadError) {
        onUploadError(errorMessage);
      }
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setUploadedFile(null);
    setExtractedData(null);
    setError(null);
    setUploadProgress(0);
  };

  return (
    <div className="contract-note-upload">
      <div className="upload-header">
        <h2>📄 Upload Contract Note</h2>
        <p>Upload your Groww contract note PDF to automatically track transactions</p>
      </div>

      {!extractedData ? (
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''} ${error ? 'error' : ''}`}
        >
          <input {...getInputProps()} />
          
          <div className="dropzone-content">
            {!uploading ? (
              <>
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                
                {isDragActive ? (
                  <p className="dropzone-text">Drop the PDF here...</p>
                ) : (
                  <>
                    <p className="dropzone-text">
                      Drag & drop your contract note PDF here
                    </p>
                    <p className="dropzone-subtext">or click to browse files</p>
                    <button className="browse-btn" type="button">
                      Browse Files
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="upload-progress">
                <div className="spinner"></div>
                <p>Processing contract note...</p>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="progress-text">{uploadProgress}%</p>
              </div>
            )}
          </div>

          {uploadedFile && !uploading && !error && (
            <div className="file-info">
              <span className="file-name">📎 {uploadedFile.name}</span>
              <span className="file-size">
                {(uploadedFile.size / 1024).toFixed(2)} KB
              </span>
            </div>
          )}

          {error && (
            <div className="error-message">
              <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p>{error}</p>
              <button className="retry-btn" onClick={resetUpload}>
                Try Again
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="success-message">
          <svg className="success-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          
          <h3>✅ Upload Successful!</h3>
          
          <div className="extracted-info">
            <p className="info-highlight">
              {extractedData.transactions.length} transaction(s) added
            </p>
            
            <div className="transaction-summary">
              {extractedData.transactions.map((txn, idx) => (
                <div key={idx} className="transaction-item">
                  <span className={`txn-type ${txn.type.toLowerCase()}`}>
                    {txn.type}
                  </span>
                  <span className="txn-script">{txn.scriptName}</span>
                  <span className="txn-qty">{txn.quantity} shares</span>
                  <span className="txn-amount">₹{txn.netAmount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="upload-another-btn" onClick={resetUpload}>
            Upload Another Contract Note
          </button>
        </div>
      )}

      <div className="upload-tips">
        <h4>💡 Tips</h4>
        <ul>
          <li>Supported brokers: Groww (more coming soon)</li>
          <li>Only PDF format is accepted</li>
          <li>Maximum file size: 10MB</li>
          <li>Transactions are automatically added to your portfolio</li>
        </ul>
      </div>
    </div>
  );
};

export default ContractNoteUpload;
