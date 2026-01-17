export const Skeleton = ({ width = '100%', height = '20px', borderRadius = '8px', className = '' }) => {
    return (
        <div
            className={`skeleton ${className}`}
            style={{
                width,
                height,
                borderRadius,
            }}
        />
    );
};

export const SkeletonCard = () => {
    return (
        <div style={{
            background: 'var(--surface-light)',
            padding: '1.5rem',
            borderRadius: '12px',
            border: '1px solid var(--border-glass)',
        }}>
            <Skeleton height="24px" width="60%" style={{ marginBottom: '12px' }} />
            <Skeleton height="16px" width="40%" style={{ marginBottom: '16px' }} />
            <Skeleton height="60px" width="100%" style={{ marginBottom: '12px' }} />
            <div style={{ display: 'flex', gap: '8px' }}>
                <Skeleton height="32px" width="80px" borderRadius="20px" />
                <Skeleton height="32px" width="100px" borderRadius="20px" />
            </div>
        </div>
    );
};

export const SkeletonText = ({ lines = 3 }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    height="16px"
                    width={i === lines - 1 ? '70%' : '100%'}
                />
            ))}
        </div>
    );
};

export default Skeleton;
