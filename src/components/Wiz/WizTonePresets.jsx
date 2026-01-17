export const WizTonePresets = ({ onToneSelect, disabled }) => {
    const tonePresets = [
        {
            id: 'professional',
            icon: '🎯',
            label: 'Professional',
            instruction: 'Rewrite this in a professional, authoritative tone suitable for executives and decision-makers. Remove casual language and emojis.',
            color: '#3B82F6'
        },
        {
            id: 'conversational',
            icon: '💬',
            label: 'Conversational',
            instruction: 'Rewrite this in a friendly, conversational tone. Make it feel like a chat with a colleague.',
            color: '#10B981'
        },
        {
            id: 'bold',
            icon: '🔥',
            label: 'Bold',
            instruction: 'Rewrite this with a bold, contrarian tone that challenges conventional thinking and grabs attention.',
            color: '#EF4444'
        },
        {
            id: 'data-driven',
            icon: '📊',
            label: 'Data-Driven',
            instruction: 'Rewrite this with a focus on statistics, metrics, and data points. Make it analytical and evidence-based.',
            color: '#8B5CF6'
        },
        {
            id: 'storytelling',
            icon: '📖',
            label: 'Storytelling',
            instruction: 'Rewrite this as a compelling narrative or story. Use storytelling techniques to engage readers.',
            color: '#EC4899'
        },
        {
            id: 'urgent',
            icon: '⚡',
            label: 'Urgent',
            instruction: 'Rewrite this with urgency and FOMO (fear of missing out). Add time-sensitive language.',
            color: '#F59E0B'
        },
    ];

    return (
        <div style={{ marginBottom: '1rem' }}>
            <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem',
                fontWeight: '500'
            }}>
                🎨 Tone & Style Presets
            </div>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '0.5rem'
            }}>
                {tonePresets.map(preset => (
                    <button
                        key={preset.id}
                        onClick={() => onToneSelect(preset.instruction)}
                        disabled={disabled}
                        className="scale-in"
                        style={{
                            padding: '0.75rem',
                            borderRadius: '12px',
                            border: `2px solid ${preset.color}40`,
                            background: `${preset.color}15`,
                            color: 'white',
                            fontSize: '0.8rem',
                            cursor: disabled ? 'not-allowed' : 'pointer',
                            transition: 'all var(--transition-base)',
                            opacity: disabled ? 0.5 : 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '0.25rem',
                        }}
                        onMouseEnter={(e) => {
                            if (!disabled) {
                                e.currentTarget.style.background = `${preset.color}25`;
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = `0 4px 12px ${preset.color}40`;
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = `${preset.color}15`;
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                    >
                        <span style={{ fontSize: '1.5rem' }}>{preset.icon}</span>
                        <span style={{ fontWeight: '500' }}>{preset.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default WizTonePresets;
