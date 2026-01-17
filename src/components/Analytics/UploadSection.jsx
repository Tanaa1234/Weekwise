import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';
import Tesseract from 'tesseract.js';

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
                        toast.success('📋 Image pasted from clipboard!');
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

        if (uploadMethod === 'csv') {
            handleCSVUpload(file);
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
                        impressions: ['Impressions', 'Total Impressions', 'Organic Impressions', 'impressions', 'Reach'],
                        likes: ['Likes', 'Reactions', 'Total Reactions', 'likes', 'reactions', 'Engagements'],
                        comments: ['Comments', 'Total Comments', 'comments'],
                        shares: ['Shares', 'Total Shares', 'Reposts', 'shares', 'reposts'],
                        clicks: ['Clicks', 'Link Clicks', 'Total Clicks', 'clicks', 'CTR', 'Click-through rate']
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

                        return {
                            postedAt: parseDate(dateStr),
                            topic: findColumn(row, COLUMN_MAPPINGS.content) || 'Untitled Post',
                            impressions: parseNumber(impressionsStr),
                            likes: parseNumber(findColumn(row, COLUMN_MAPPINGS.likes)),
                            comments: parseNumber(findColumn(row, COLUMN_MAPPINGS.comments)),
                            shares: parseNumber(findColumn(row, COLUMN_MAPPINGS.shares)),
                            clicks: parseNumber(findColumn(row, COLUMN_MAPPINGS.clicks)),
                        };
                    }).filter(d => d.impressions > 0 || d.likes > 0 || d.comments > 0);

                    if (parsedData.length === 0) {
                        const foundColumns = Object.keys(results.data[0] || {});
                        toast.error(
                            `No valid data found in CSV. Found columns: ${foundColumns.join(', ')}. Expected columns like: Date, Impressions, Likes, Comments, Shares`,
                            { id: toastId, duration: 8000 }
                        );
                        console.error('Available columns:', foundColumns);
                        console.error('Expected mappings:', COLUMN_MAPPINGS);
                        setIsUploading(false);
                        return;
                    }

                    console.log(`Successfully parsed ${parsedData.length} posts`);
                    onDataParsed(parsedData);
                    toast.success(`✅ Parsed ${parsedData.length} posts from LinkedIn!`, { id: toastId });
                } catch (error) {
                    console.error('Parse error:', error);
                    toast.error(`Failed to parse CSV: ${error.message}`, { id: toastId });
                } finally {
                    setIsUploading(false);
                }
            },
            error: (error) => {
                console.error('CSV error:', error);
                toast.error(`Failed to read CSV file: ${error.message}`, { id: toastId });
                setIsUploading(false);
            }
        });
    };

    const handleImageUpload = async (file) => {
        setIsUploading(true);
        const toastId = toast.loading('Analyzing image with OCR...');

        try {
            const { data: { text } } = await Tesseract.recognize(file, 'eng', {
                logger: (m) => {
                    if (m.status === 'recognizing text') {
                        toast.loading(`OCR: ${Math.round(m.progress * 100)}%`, { id: toastId });
                    }
                }
            });

            // Extract numbers from OCR text - comprehensive LinkedIn screenshot support
            console.log('OCR Text:', text); // Debug log

            // === DETECT SCREENSHOT TYPE ===
            const hasImpressionsKeyword = /impressions?/i.test(text);
            const hasOrganicKeyword = /organic/i.test(text);
            const hasProfileViews = /profile\s*views?/i.test(text);
            const hasSearchAppearances = /search\s*appearances?/i.test(text);
            const hasEngagementRate = /engagement\s*rate/i.test(text);

            let screenshotType = 'post_analytics';
            if (hasImpressionsKeyword && hasOrganicKeyword) screenshotType = 'impressions_graph';
            else if (hasProfileViews || hasSearchAppearances) screenshotType = 'profile_analytics';
            else if (hasEngagementRate) screenshotType = 'engagement_overview';

            console.log('Screenshot type detected:', screenshotType);

            // Try to find impressions (various formats)
            // Pattern 1: "Organic 5,044" or "5,044 Organic"
            const organicMatch = text.match(/organic[:\s-]*(\d{1,3}(?:,\d{3})*|\d+)/i) ||
                text.match(/(\d{1,3}(?:,\d{3})*|\d+)[:\s-]*organic/i);

            // Pattern 2: "impressions" keyword
            const impressionsMatch = text.match(/(?:organic|total)?\s*[:\-]?\s*(\d{1,3}(?:,\d{3})*|\d+)\s*(?:impressions?|views?)/i) ||
                text.match(/impressions?\s*[:\-]?\s*(\d{1,3}(?:,\d{3})*|\d+)/i);

            // Pattern 3: Profile views (for profile analytics)
            const profileViewsMatch = text.match(/profile\s*views?[:\s-]*(\d{1,3}(?:,\d{3})*|\d+)/i) ||
                text.match(/(\d{1,3}(?:,\d{3})*|\d+)[:\s-]*profile\s*views?/i);

            const likesMatch = text.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*(?:likes?|reactions?)/i) ||
                text.match(/likes?\s*[:\-]?\s*(\d{1,3}(?:,\d{3})*|\d+)/i);

            const commentsMatch = text.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*(?:comments?)/i) ||
                text.match(/comments?\s*[:\-]?\s*(\d{1,3}(?:,\d{3})*|\d+)/i);

            const sharesMatch = text.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*(?:shares?|reposts?)/i) ||
                text.match(/shares?\s*[:\-]?\s*(\d{1,3}(?:,\d{3})*|\d+)/i);

            // Extract all numbers as fallback
            const allNumbers = text.match(/\d{1,3}(?:,\d{3})*/g)?.map(n => parseInt(n.replace(/,/g, ''))) || [];
            console.log('All numbers found:', allNumbers);

            // Filter out very small numbers (likely dates or axis labels)
            const significantNumbers = allNumbers.filter(n => n > 50);
            const largestNumber = significantNumbers.length > 0 ? Math.max(...significantNumbers) :
                (allNumbers.length > 0 ? Math.max(...allNumbers) : 0);

            // === PRIORITIZE EXTRACTION BASED ON SCREENSHOT TYPE ===
            let impressions = 0;
            let impressionsSource = 'none';

            if (organicMatch) {
                impressions = parseInt(organicMatch[1].replace(/,/g, ''));
                impressionsSource = 'organic';
            } else if (profileViewsMatch) {
                impressions = parseInt(profileViewsMatch[1].replace(/,/g, ''));
                impressionsSource = 'profile_views';
            } else if (impressionsMatch) {
                impressions = parseInt(impressionsMatch[1].replace(/,/g, ''));
                impressionsSource = 'impressions_keyword';
            } else if (largestNumber > 0) {
                impressions = largestNumber;
                impressionsSource = 'largest_number';
            }

            const likes = likesMatch ? parseInt(likesMatch[1].replace(/,/g, '')) : 0;
            const comments = commentsMatch ? parseInt(commentsMatch[1].replace(/,/g, '')) : 0;
            const shares = sharesMatch ? parseInt(sharesMatch[1].replace(/,/g, '')) : 0;

            console.log('Extracted data:', {
                screenshotType,
                impressions,
                impressionsSource,
                likes,
                comments,
                shares,
                hasEngagement: likes > 0 || comments > 0 || shares > 0
            });

            const parsedData = [{
                postedAt: new Date(),
                topic: screenshotType === 'impressions_graph' ? 'Impressions Overview' :
                    screenshotType === 'profile_analytics' ? 'Profile Analytics' :
                        screenshotType === 'engagement_overview' ? 'Engagement Overview' :
                            'From Screenshot',
                impressions,
                likes,
                comments,
                shares,
                clicks: 0,
            }];

            if (impressions === 0 && largestNumber === 0) {
                toast.error('Could not extract analytics. Try CSV instead.', { id: toastId });
                setIsUploading(false);
                return;
            }

            // === INFORMATIVE SUCCESS MESSAGE BASED ON SCREENSHOT TYPE ===
            const hasEngagement = likes > 0 || comments > 0 || shares > 0;
            const totalEngagement = likes + comments + shares;
            let successMessage = '';

            if (screenshotType === 'impressions_graph') {
                successMessage = `✨ Impressions Graph: ${impressions.toLocaleString()} impressions detected`;
            } else if (screenshotType === 'profile_analytics') {
                successMessage = `✨ Profile Analytics: ${impressions.toLocaleString()} profile views`;
            } else if (screenshotType === 'engagement_overview') {
                successMessage = `✨ Engagement Overview: ${totalEngagement.toLocaleString()} total engagements`;
            } else if (hasEngagement) {
                successMessage = `✨ Post Analytics: ${impressions.toLocaleString()} impressions + ${totalEngagement} engagements`;
            } else {
                successMessage = `✨ Extracted: ${impressions.toLocaleString()} impressions (no engagement data)`;
            }

            onDataParsed(parsedData);
            toast.success(successMessage, { id: toastId });
        } catch (error) {
            console.error('OCR error:', error);
            toast.error('Failed to process image', { id: toastId });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div style={{
            background: 'rgba(99, 102, 241, 0.05)',
            border: '2px dashed var(--accent-primary)',
            borderRadius: '12px',
            padding: '2rem',
            textAlign: 'center',
            marginBottom: '2rem'
        }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>📊 Upload Analytics Data</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Upload a CSV file or screenshot of your LinkedIn analytics
            </p>

            {/* Upload Method Toggle */}
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <button
                    onClick={() => setUploadMethod('csv')}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: uploadMethod === 'csv' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                    }}
                >
                    📄 CSV File
                </button>
                <button
                    onClick={() => setUploadMethod('image')}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: uploadMethod === 'image' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                    }}
                >
                    📸 Screenshot
                </button>
            </div>

            <input
                type="file"
                accept={uploadMethod === 'csv' ? '.csv' : 'image/*'}
                onChange={handleFileUpload}
                disabled={isUploading}
                style={{ display: 'none' }}
                id="analytics-upload"
            />

            <label
                htmlFor="analytics-upload"
                className="btn-primary"
                style={{
                    display: 'inline-block',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    cursor: isUploading ? 'not-allowed' : 'pointer',
                    opacity: isUploading ? 0.5 : 1,
                }}
            >
                {isUploading ? 'Processing...' : uploadMethod === 'csv' ? '📁 Choose CSV' : '📸 Choose Image'}
            </label>

            <div style={{
                marginTop: '1.5rem',
                padding: '1rem',
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '8px',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                textAlign: 'left'
            }}>
                {uploadMethod === 'csv' ? (
                    <>
                        <strong>CSV format:</strong>
                        <pre style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
                            date,post_text,impressions,likes,comments,shares
                            2024-01-15,My AI post,1500,45,12,3
                        </pre>
                    </>
                ) : (
                    <>
                        <strong>Screenshot tips:</strong>
                        <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem', fontSize: '0.75rem' }}>
                            <li>📋 <strong>Paste directly</strong> with Cmd+V (Mac) or Ctrl+V (Windows)</li>
                            <li>Clear screenshot of LinkedIn analytics</li>
                            <li>Numbers should be visible</li>
                            <li>AI extracts data using OCR</li>
                        </ul>
                    </>
                )}
            </div>
        </div>
    );
};

export default UploadSection;
