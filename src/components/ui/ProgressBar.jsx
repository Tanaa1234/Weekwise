export const ProgressBar = ({ progress = 0, showLabel = true, color = 'var(--accent-primary)' }) => {
    return (
        <div style={{ width: '100%' }}>
            {showLabel && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '0.875rem',
                    color: 'var(--text-secondary)'
                }}>
                    <span>Generating...</span>
                    <span>{Math.round(progress)}%</span>
                </div>
            )}
            <div style={{
                width: '100%',
                height: '8px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '999px',
                overflow: 'hidden',
            }}>
                <div
                    style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: color,
                        borderRadius: '999px',
                        transition: 'width 0.3s ease-out',
                    }}
                />
            </div>
        </div>
    );
};

export default ProgressBar;
