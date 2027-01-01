import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { analyzeScreenshot, analyzeContent } from '../../services/api.js';

const UploadSection = ({ onDataParsed }) => {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadMethod, setUploadMethod] = useState('csv'); // 'csv' or 'image'

    const [platform, setPlatform] = useState('linkedin');

    const platforms = [
        { id: 'linkedin', name: 'LinkedIn', icon: '📝' },
        { id: 'twitter', name: 'X / Twitter', icon: '🐦' },
        { id: 'instagram', name: 'Instagram', icon: '📸' },
        { id: 'youtube', name: 'YouTube', icon: '▶️' }
    ];

    const handleLoadDemo = () => {
        const demoData = Array.from({ length: 30 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (30 - i));
            return {
                id: `demo-${i}`,
                platform: platform,
                date: date,
                postedAt: date,
                content: `Demo ${platforms.find(p => p.id === platform).name} Post ${i + 1}: Discussing trends. #${i % 2 === 0 ? 'Tech' : 'Marketing'}`,
                topic: i % 2 === 0 ? 'Tech Trends' : 'Marketing Strategy',
                impressions: Math.floor(Math.random() * 5000) + 1000,
                likes: Math.floor(Math.random() * 200) + 20,
                comments: Math.floor(Math.random() * 50) + 5,
                shares: Math.floor(Math.random() * 20) + 2,
                clicks: Math.floor(Math.random() * 300) + 10,
            };
        });
        onDataParsed(demoData);
        toast.success(`Loaded demo ${platforms.find(p => p.id === platform).name} data`);
    };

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

                    const COLUMN_MAPPINGS = {
                        date: ['Date', 'Published Date', 'Post Date', 'date', 'published_date', 'Created Date', 'Time'],
                        content: ['Update', 'Content', 'Post', 'post_text', 'text', 'Post Text', 'Description', 'Tweet', 'Caption'],
                        impressions: ['Impressions (total)', 'Impressions', 'Total Impressions', 'Impressions (organic)', 'Organic Impressions', 'impressions', 'Reach', 'Views'],
                        likes: ['Reactions (total)', 'Reactions', 'Likes', 'Total Reactions', 'Reactions (organic)', 'likes', 'reactions', 'Engagements', 'Favorites'],
                        comments: ['Comments (total)', 'Comments', 'Total Comments', 'Comments (organic)', 'comments', 'Replies'],
                        shares: ['Reposts (total)', 'Reposts', 'Shares', 'Total Shares', 'Reposts (organic)', 'shares', 'reposts', 'Retweets'],
                        clicks: ['Clicks (total)', 'Clicks', 'Link Clicks', 'Total Clicks', 'Clicks (organic)', 'clicks', 'CTR', 'Click-through rate', 'Url Clicks']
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
                        return new Date();
                    };

                    const parsedData = results.data.map((row, index) => {
                        const dateStr = findColumn(row, COLUMN_MAPPINGS.date);
                        const impressionsStr = findColumn(row, COLUMN_MAPPINGS.impressions);
                        const likesStr = findColumn(row, COLUMN_MAPPINGS.likes);
                        const commentsStr = findColumn(row, COLUMN_MAPPINGS.comments);
                        const sharesStr = findColumn(row, COLUMN_MAPPINGS.shares);
                        const clicksStr = findColumn(row, COLUMN_MAPPINGS.clicks);
                        const content = findColumn(row, COLUMN_MAPPINGS.content);

                        return {
                            id: `${platform}-${index}-${Date.now()}`,
                            platform: platform,
                            date: parseDate(dateStr),
                            postedAt: parseDate(dateStr),
                            content: content || '',
                            topic: content ? content.substring(0, 30) : 'Unknown',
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

                    onDataParsed(parsedData);
                    toast.success(`Parsed ${parsedData.length} ${platforms.find(p => p.id === platform).name} posts`, { id: toastId });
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
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const allRows = XLSX.utils.sheet_to_json(worksheet, {
                    header: 1,
                    defval: '',
                    blankrows: true
                });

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
                    toast.error('Invalid LinkedIn export format. Expected "Date" column.', { id: toastId });
                    setIsUploading(false);
                    return;
                }

                const dataRows = allRows.slice(headerRowIndex + 1);
                const jsonData = dataRows.map(row => {
                    const obj = {};
                    headerRow.forEach((header, index) => {
                        if (header) {
                            obj[header] = row[index] || '';
                        }
                    });
                    return obj;
                }).filter(obj => Object.keys(obj).length > 0);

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
                        id: `${platform}-${index}-${Date.now()}`,
                        platform: platform,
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
                    return item.impressions > 0 || item.likes > 0 ||
                        item.comments > 0 || item.shares > 0 || item.clicks > 0;
                });

                if (parsedData.length === 0) {
                    toast.error('No valid data found.', { id: toastId });
                    setIsUploading(false);
                    return;
                }

                onDataParsed(parsedData);
                toast.success(`Parsed ${parsedData.length} posts from Excel`, { id: toastId });
                setIsUploading(false);
            } catch (error) {
                console.error('Excel parsing error:', error);
                toast.error('Failed to parse Excel file', { id: toastId });
                setIsUploading(false);
            }
        };

        reader.readAsArrayBuffer(file);
    };

    const handleImageUpload = async (file) => {
        setIsUploading(true);
        const toastId = toast.loading('Analyzing screenshot...');

        try {
            const result = await analyzeScreenshot(file);

            if (!result.success) {
                throw new Error('Analysis failed');
            }

            const metrics = result.extractedData || {};
            const visionData = result.vision || {};

            toast.success(
                `Extracted: ${visionData.textConfidence || 95}% accuracy`,
                { id: toastId }
            );

            if (metrics.impressions || metrics.likes) {
                const parsedData = [{
                    id: `vision-${Date.now()}`,
                    platform: platform,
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
                toast('Analysis complete but no metrics found');
            }

            setIsUploading(false);
        } catch (error) {
            console.error('Screenshot analysis error:', error);
            toast.error('Failed to analyze screenshot', { id: toastId });
            setIsUploading(false);
        }
    };

    const activePlatform = platforms.find(p => p.id === platform) || platforms[0];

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
                    Upload a CSV file or screenshot of your analytics
                </p>
            </div>

            {/* Platform Selector */}
            <div style={{ marginBottom: '2rem' }}>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    1. Select Platform
                </p>
                <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {platforms.map(p => (
                        <button
                            key={p.id}
                            onClick={() => setPlatform(p.id)}
                            style={{
                                padding: '0.6rem 1.2rem',
                                borderRadius: '10px',
                                border: platform === p.id ? '2px solid var(--accent-primary)' : '1px solid rgba(255,255,255,0.1)',
                                background: platform === p.id ? 'rgba(99, 102, 241, 0.1)' : 'rgba(0,0,0,0.2)',
                                color: platform === p.id ? 'white' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                transition: 'all 0.2s',
                                fontWeight: platform === p.id ? '600' : '400'
                            }}
                        >
                            <span>{p.icon}</span>
                            <span>{p.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Upload Method Toggle */}
            <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    2. Choose File Type
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        onClick={() => setUploadMethod('csv')}
                        style={{
                            padding: '0.6rem 1.5rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: uploadMethod === 'csv'
                                ? 'var(--text-primary)'
                                : 'rgba(255, 255, 255, 0.05)',
                            color: uploadMethod === 'csv' ? 'black' : 'var(--text-secondary)',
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
                            padding: '0.6rem 1.5rem',
                            borderRadius: '8px',
                            border: 'none',
                            background: uploadMethod === 'image'
                                ? 'var(--text-primary)'
                                : 'rgba(255, 255, 255, 0.05)',
                            color: uploadMethod === 'image' ? 'black' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontWeight: '600',
                            transition: 'all 0.2s'
                        }}
                    >
                        Screenshot
                    </button>
                </div>
            </div>

            {/* File Input */}
            <label style={{
                display: 'inline-block',
                padding: '1.2rem 3rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                fontWeight: '700',
                fontSize: '1.1rem',
                transition: 'all 0.3s',
                opacity: isUploading ? 0.6 : 1,
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                marginBottom: '1.5rem'
            }}>
                {isUploading ? 'Processing...' : `Upload ${activePlatform.name} ${uploadMethod === 'csv' ? 'File' : 'Image'}`}
                <input
                    type="file"
                    accept={uploadMethod === 'csv' ? '.csv,.xls,.xlsx' : 'image/*'}
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    style={{ display: 'none' }}
                />
            </label>

            <div>
                <button
                    onClick={handleLoadDemo}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'rgba(255,255,255,0.4)',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                    }}
                >
                    Or load testing data
                </button>
            </div>
        </div>
    );
};

export default UploadSection;
