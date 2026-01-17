export const WizQuickActions = ({ onAction, disabled }) => {
    const quickActions = [
        { id: 'shorter', label: '✂️ Make Shorter', instruction: 'Make this post 30% shorter while keeping the core message' },
        { id: 'urgent', label: '⚡ Add Urgency', instruction: 'Add time-sensitive language and urgency to this post' },
        { id: 'professional', label: '👔 More Professional', instruction: 'Make this more professional and formal in tone' },
        { id: 'stats', label: '📊 Add Statistics', instruction: 'Add relevant statistics or data points to make this more credible' },
        { id: 'question', label: '❓ Add Question', instruction: 'Add an engaging question at the end to boost comments' },
        { id: 'emojis', label: '😊 More Emojis', instruction: 'Add 2-3 relevant emojis throughout the post' },
        { id: 'simple', label: '💡 Simplify', instruction: 'Use simpler language and shorter sentences' },
        { id: 'cta', label: '🎯 Add CTA', instruction: 'Add a clear call-to-action at the end' },
    ];

    return (
        <div style={{ marginBottom: '1rem' }}>
            <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem',
                fontWeight: '500'
            }}>
                ⚡ Quick Actions
            </div>
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem'
            }}>
                {quickActions.map(action => (
                    <button
                        key={action.id}
                        onClick={() => onAction(action.instruction)}
                        disabled={disabled}
                        className="scale-in"
                        style={{
                            padding: '0.5rem 0.75rem',
                            borderRadius: '20px',
                            border: '1px solid var(--border-glass)',
                            background: 'rgba(99, 102, 241, 0.1)',
                            color: 'white',
                            fontSize: '0.75rem',
                            cursor: disabled ? 'not-allowed' : 'pointer',
                            transition: 'all var(--transition-base)',
                            opacity: disabled ? 0.5 : 1,
                        }}
                        onMouseEnter={(e) => {
                            if (!disabled) {
                                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        {action.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default WizQuickActions;
