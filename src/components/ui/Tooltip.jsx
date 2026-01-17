import { useState } from 'react';

export const Tooltip = ({ children, content, position = 'top' }) => {
    const [isVisible, setIsVisible] = useState(false);

    const positions = {
        top: {
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%) translateY(-8px)',
        },
        bottom: {
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%) translateY(8px)',
        },
        left: {
            right: '100%',
            top: '50%',
            transform: 'translateY(-50%) translateX(-8px)',
        },
        right: {
            left: '100%',
            top: '50%',
            transform: 'translateY(-50%) translateX(8px)',
        },
    };

    return (
        <div
            style={{ position: 'relative', display: 'inline-block' }}
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            {isVisible && (
                <div
                    className="fade-in"
                    style={{
                        position: 'absolute',
                        ...positions[position],
                        background: 'rgba(0, 0, 0, 0.9)',
                        color: 'white',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        fontSize: '0.875rem',
                        whiteSpace: 'nowrap',
                        zIndex: 1000,
                        pointerEvents: 'none',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    }}
                >
                    {content}
                </div>
            )}
        </div>
    );
};

export default Tooltip;
