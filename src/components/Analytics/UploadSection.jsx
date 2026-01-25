import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { analyzeScreenshot, analyzeContent } from '../../services/api.js';

export const UploadSection = ({ onDataParsed }) => {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMethod, setUploadMethod] = useState('csv'); // 'csv' or 'image'

    // Add paste event listener for clipboard images
    useEffect(() => {
        const handlePaste = async (e) => {
            if (uploadMethod !== 'image') return;

            const items = e.clipboardData?.items;
            if (!items) return;

            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    e.preventDefault();
                    const blob = items[i].getAsFile();
                    if (blob) {
                        toast.success('Image pasted from clipboard!');
                        await handleImageUpload(blob);
                    }
                    break;
                }
            }
        };

        document.addEventListener('paste', handlePaste);
        return () => document.removeEventListener('paste', handlePaste);
    }, [uploadMethod]);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fileName = file.name.toLowerCase();

        if (uploadMethod === 'csv') {
            // Check if it's an Excel file
            if (fileName.endsWith('.xls') || fileName.endsWith('.xlsx')) {
                handleExcelUpload(file);
            } else {
                handleCSVUpload(file);
            }
        } else {
            handleImageUpload(file);
        }
    };

    const handleCSVUpload = (file) => {
        setIsUploading(true);
        const toastId = toast.loading('Parsing CSV...');

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    console.log('CSV Headers:', Object.keys(results.data[0] || {}));
                    console.log('First row sample:', results.data[0]);

                    // Flexible column mappings for different LinkedIn export formats
                    const COLUMN_MAPPINGS = {
                        date: ['Date', 'Published Date', 'Post Date', 'date', 'published_date', 'Created Date'],
                        content: ['Update', 'Content', 'Post', 'post_text', 'text', 'Post Text', 'Description'],
                        impressions: ['Impressions (total)', 'Impressions', 'Total Impressions', 'Impressions (organic)', 'Organic Impressions', 'impressions', 'Reach'],
                        likes: ['Reactions (total)', 'Reactions', 'Likes', 'Total Reactions', 'Reactions (organic)', 'likes', 'reactions', 'Engagements'],
                        comments: ['Comments (total)', 'Comments', 'Total Comments', 'Comments (organic)', 'comments'],
                        shares: ['Reposts (total)', 'Reposts', 'Shares', 'Total Shares', 'Reposts (organic)', 'shares', 'reposts'],
                        clicks: ['Clicks (total)', 'Clicks', 'Link Clicks', 'Total Clicks', 'Clicks (organic)', 'clicks', 'CTR', 'Click-through rate']
                    };

                    // Helper: Find column value from multiple possible names
                    const findColumn = (row, possibleNames) => {
                        for (const name of possibleNames) {
                            if (row[name] !== undefined && row[name] !== '') {
                                return row[name];
                            }
                        }
                        return null;
                    };

                    // Helper: Parse numbers (handles commas, percentages, whitespace)
                    const parseNumber = (value) => {
                        if (!value) return 0;
                        const cleaned = String(value).replace(/[,%\s]/g, '');
                        const num = parseFloat(cleaned);
                        return isNaN(num) ? 0 : Math.round(num);
                    };

                    // Helper: Parse dates (handles multiple formats)
                    const parseDate = (dateStr) => {
                        if (!dateStr) return new Date();
                        const nativeDate = new Date(dateStr);
                        if (!isNaN(nativeDate.getTime())) {
                            return nativeDate;
                        }
                        console.warn(`Could not parse date: ${dateStr}, using current date`);
                        return new Date();
                    };

                    const parsedData = results.data.map(row => {
                        const dateStr = findColumn(row, COLUMN_MAPPINGS.date);
                        const impressionsStr = findColumn(row, COLUMN_MAPPINGS.impressions);
                        const likesStr = findColumn(row, COLUMN_MAPPINGS.likes);
                        const commentsStr = findColumn(row, COLUMN_MAPPINGS.comments);
                        const sharesStr = findColumn(row, COLUMN_MAPPINGS.shares);
                        const clicksStr = findColumn(row, COLUMN_MAPPINGS.clicks);
                        const content = findColumn(row, COLUMN_MAPPINGS.content);

                        return {
                            date: parseDate(dateStr),
                            content: content || '',
                            impressions: parseNumber(impressionsStr),
                            likes: parseNumber(likesStr),
                            comments: parseNumber(commentsStr),
                            shares: parseNumber(sharesStr),
                            clicks: parseNumber(clicksStr),
                        };
                    }).filter(item => item.impressions > 0 || item.likes > 0);

                    if (parsedData.length === 0) {
                        toast.error('No valid data found in CSV', { id: toastId });
                        setIsUploading(false);
                        return;
                    }

                    console.log('Parsed data:', parsedData);
                    onDataParsed(parsedData);
                    toast.success(`Parsed ${parsedData.length} posts`, { id: toastId });
                    setIsUploading(false);
                } catch (error) {
                    console.error('CSV parsing error:', error);
                    toast.error('Failed to parse CSV', { id: toastId });
                    setIsUploading(false);
                }
            },
            error: (error) => {
                console.error('Papa Parse error:', error);
                toast.error('Failed to read CSV file', { id: toastId });
                setIsUploading(false);
            }
        });
    };

    const handleExcelUpload = (file) => {
        setIsUploading(true);
        const toastId = toast.loading('Parsing Excel file...');

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });

                // Get first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // LinkedIn exports have empty rows at the top, so we need to find where the data starts
                // Convert entire sheet to JSON array to inspect it
                const allRows = XLSX.utils.sheet_to_json(worksheet, {
                    header: 1,  // Use array of arrays format
                    defval: '',
                    blankrows: true  // Include blank rows so we can find the header
                });

                console.log('Total rows in sheet:', allRows.length);
                console.log('First 20 rows:', allRows.slice(0, 20));

                // Find the header row (the one with "Date" column)
                let headerRowIndex = -1;
                let headerRow = null;

                for (let i = 0; i < allRows.length; i++) {
                    const row = allRows[i];
                    if (row && row.length > 0 && row[0] === 'Date') {
                        headerRowIndex = i;
                        headerRow = row;
                        break;
                    }
                }

                if (headerRowIndex === -1) {
                    console.error('Could not find header row with "Date" column');
                    toast.error('Invalid LinkedIn export format. Expected "Date" column.', { id: toastId });
                    setIsUploading(false);
                    return;
                }

                console.log('Found header row at index:', headerRowIndex);
                console.log('Headers:', headerRow);

                // Get data rows (everything after the header)
                const dataRows = allRows.slice(headerRowIndex + 1);

                // Convert to objects using the header row
                const jsonData = dataRows.map(row => {
                    const obj = {};
                    headerRow.forEach((header, index) => {
                        if (header) {
                            obj[header] = row[index] || '';
                        }
                    });
                    return obj;
                }).filter(obj => Object.keys(obj).length > 0);

                console.log('Data rows found:', jsonData.length);
                console.log('First 3 data rows:', jsonData.slice(0, 3));

                // Use the same column mappings as CSV
                const COLUMN_MAPPINGS = {
                    date: ['Date', 'Published Date', 'Post Date', 'date', 'published_date', 'Created Date'],
                    content: ['Update', 'Content', 'Post', 'post_text', 'text', 'Post Text', 'Description'],
                    impressions: ['Impressions (total)', 'Impressions', 'Total Impressions', 'Impressions (organic)', 'Organic Impressions', 'impressions', 'Reach'],
                    likes: ['Reactions (total)', 'Reactions', 'Likes', 'Total Reactions', 'Reactions (organic)', 'likes', 'reactions', 'Engagements'],
                    comments: ['Comments (total)', 'Comments', 'Total Comments', 'Comments (organic)', 'comments'],
                    shares: ['Reposts (total)', 'Reposts', 'Shares', 'Total Shares', 'Reposts (organic)', 'shares', 'reposts'],
                    clicks: ['Clicks (total)', 'Clicks', 'Link Clicks', 'Total Clicks', 'Clicks (organic)', 'clicks', 'CTR', 'Click-through rate']
                };

                const findColumn = (row, possibleNames) => {
                    for (const name of possibleNames) {
                        if (row[name] !== undefined && row[name] !== '') {
                            return row[name];
                        }
                    }
                    return null;
                };

                const parseNumber = (value) => {
                    if (!value) return 0;
                    const cleaned = String(value).replace(/[,%\s]/g, '');
                    const num = parseFloat(cleaned);
                    return isNaN(num) ? 0 : Math.round(num);
                };

                const parseDate = (dateStr) => {
                    if (!dateStr) return new Date();
                    const nativeDate = new Date(dateStr);
                    if (!isNaN(nativeDate.getTime())) {
                        return nativeDate;
                    }
                    console.warn(`Could not parse date: ${dateStr}, using current date`);
                    return new Date();
                };

                const parsedData = jsonData.map((row, index) => {
                    const dateStr = findColumn(row, COLUMN_MAPPINGS.date);
                    const impressionsStr = findColumn(row, COLUMN_MAPPINGS.impressions);
                    const likesStr = findColumn(row, COLUMN_MAPPINGS.likes);
                    const commentsStr = findColumn(row, COLUMN_MAPPINGS.comments);
                    const sharesStr = findColumn(row, COLUMN_MAPPINGS.shares);
                    const clicksStr = findColumn(row, COLUMN_MAPPINGS.clicks);
                    const content = findColumn(row, COLUMN_MAPPINGS.content);

                    return {
                        date: parseDate(dateStr),
                        postedAt: parseDate(dateStr),
                        content: content || '',
                        topic: content ? content.substring(0, 50) : `Post ${index + 1}`,
                        impressions: parseNumber(impressionsStr),
                        likes: parseNumber(likesStr),
                        comments: parseNumber(commentsStr),
                        shares: parseNumber(sharesStr),
                        clicks: parseNumber(clicksStr),
                    };
                }).filter(item => {
                    // Keep rows with ANY metric > 0
                    return item.impressions > 0 || item.likes > 0 ||
                        item.comments > 0 || item.shares > 0 || item.clicks > 0;
                });

                console.log('Parsed', parsedData.length, 'valid rows');
                if (parsedData.length > 0) {
                    console.log('Sample:', parsedData[0]);
                }

                if (parsedData.length === 0) {
                    toast.error(
                        'No valid data found. Check browser console for details.',
                        { id: toastId, duration: 5000 }
                    );
                    setIsUploading(false);
                    return;
                }

                console.log('Parsed Excel data:', parsedData);
                onDataParsed(parsedData);
                toast.success(`Parsed ${parsedData.length} posts from Excel`, { id: toastId });
                setIsUploading(false);
            } catch (error) {
                console.error('Excel parsing error:', error);
                toast.error('Failed to parse Excel file', { id: toastId });
                setIsUploading(false);
            }
        };

        reader.onerror = () => {
            toast.error('Failed to read Excel file', { id: toastId });
            setIsUploading(false);
        };

        reader.readAsArrayBuffer(file);
    };

    const handleImageUpload = async (file) => {
        setIsUploading(true);
        const toastId = toast.loading('Analyzing screenshot...');

        try {
            // Call backend API with Google Vision
            const result = await analyzeScreenshot(file);

            console.log('Vision API result:', result);

            if (!result.success) {
                throw new Error('Analysis failed');
            }

            // Extract metrics from Vision API response
            const metrics = result.extractedData || {};
            const visionData = result.vision || {};

            // Show analysis results
            toast.success(
                `Extracted: ${visionData.textConfidence || 95}% accuracy\n` +
                `Quality Score: ${result.contentQuality?.score || 'N/A'}`,
                { id: toastId, duration: 5000 }
            );

            // If we have metrics, parse them
            if (metrics.impressions || metrics.likes) {
                const parsedData = [{
                    date: new Date(),
                    content: visionData.text || '',
                    impressions: metrics.impressions || 0,
                    likes: metrics.likes || 0,
                    comments: metrics.comments || 0,
                    shares: metrics.shares || 0,
                    clicks: metrics.clicks || 0,
                }];

                onDataParsed(parsedData);
            } else {
                // Show extracted text and quality analysis
                toast(
                    `Extracted Text:\n${visionData.text?.substring(0, 100)}...\n\n` +
                    `Quality: ${result.contentQuality?.grade || 'N/A'}`,
                    { duration: 8000 }
                );
            }

            setIsUploading(false);
        } catch (error) {
            console.error('Screenshot analysis error:', error);
            toast.error(
                'Failed to analyze screenshot. Please try:\n' +
                '1. Ensure image is clear and readable\n' +
                '2. Use a LinkedIn analytics screenshot\n' +
                '3. Try uploading CSV instead',
                { id: toastId, duration: 6000 }
            );
            setIsUploading(false);
        }
    };

    return (
        <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '2px dashed rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            padding: '2rem',
            textAlign: 'center',
            transition: 'all 0.3s'
        }}>
            <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{
                    fontSize: '1.5rem',
                    marginBottom: '0.5rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>
                    Upload Analytics Data
                </h3>
                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.95rem' }}>
                    Upload a CSV file or screenshot of your LinkedIn analytics
                </p>
            </div>

            {/* Upload Method Toggle */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <button
                    onClick={() => setUploadMethod('csv')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: uploadMethod === 'csv'
                            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                            : 'rgba(255, 255, 255, 0.05)',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                >
                    CSV/Excel File
                </button>
                <button
                    onClick={() => setUploadMethod('image')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        borderRadius: '10px',
                        border: 'none',
                        background: uploadMethod === 'image'
                            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                            : 'rgba(255, 255, 255, 0.05)',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                >
                    Screenshot
                </button>
            </div>

            {/* File Input */}
            <label style={{
                display: 'inline-block',
                padding: '1rem 2rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                fontWeight: '700',
                fontSize: '1.1rem',
                transition: 'all 0.3s',
                opacity: isUploading ? 0.6 : 1,
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }}>
                {isUploading ? 'Processing...' : `Choose ${uploadMethod === 'csv' ? 'CSV/Excel' : 'Image'}`}
                <input
                    type="file"
                    accept={uploadMethod === 'csv' ? '.csv,.xls,.xlsx' : 'image/*'}
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    style={{ display: 'none' }}
                />
            </label>

            {uploadMethod === 'image' && (
                <p style={{
                    marginTop: '1rem',
                    fontSize: '0.9rem',
                    color: 'rgba(255, 255, 255, 0.5)'
                }}>
                    Tip: You can also paste an image from clipboard (Ctrl/Cmd + V)
                </p>
            )}

            {/* CSV/Excel Format Help */}
            {uploadMethod === 'csv' && (
                <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: 'rgba(255, 255, 255, 0.02)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    color: 'rgba(255, 255, 255, 0.6)',
                    textAlign: 'left'
                }}>
                    <strong style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Supported formats:</strong><br />
                    CSV (.csv) or Excel (.xls, .xlsx) with columns: date, impressions, likes, comments, shares
                </div>
            )}
        </div>
    );
};

export default UploadSection;
