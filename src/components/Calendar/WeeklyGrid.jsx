import { useApp } from '../../context/AppContext';

const WeeklyGrid = ({ onSelectData }) => {
    const { schedule } = useApp();

    if (!schedule) return null;

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
            {schedule.map((day, idx) => (
                <div
                    key={idx}
                    className="glass-panel hover-lift"
                    onClick={() => onSelectData(day)}
                    style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-base)',
                        borderLeft: day.intent.includes('Educational') ? '4px solid #3B82F6' :
                            day.intent.includes('Story') ? '4px solid #EC4899' :
                                day.intent.includes('Question') ? '4px solid #F59E0B' :
                                    day.intent.includes('Fun') || day.intent.includes('Culture') ? '4px solid #10B981' :
                                        day.intent.includes('Professional') ? '4px solid #6366F1' :
                                            day.intent.includes('Opinion') ? '4px solid #EF4444' :
                                                '4px solid #8B5CF6',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                        animation: `slideInUp var(--transition-base) ease-out ${idx * 0.1}s both`,
                    }}
                >
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>{day.day}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{day.time}</div>

                    <div style={{ fontWeight: '600', fontSize: '1rem', lineHeight: '1.2' }}>
                        {day.topic}
                    </div>

                    <div style={{
                        marginTop: 'auto',
                        fontSize: '0.7rem',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        background: 'rgba(99, 102, 241, 0.15)',
                        color: 'var(--accent-primary)',
                        textAlign: 'center',
                        fontWeight: '500'
                    }}>
                        {day.intent}
                    </div>

                    {day.draftContent && (
                        <div style={{
                            fontSize: '0.65rem',
                            color: 'var(--color-success)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            <span>✓</span> Draft Ready
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default WeeklyGrid;
