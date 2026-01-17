export const WizSmartSuggestions = ({ content, onApplySuggestion }) => {
    if (!content) return null;

    const suggestions = [];
    const length = content.length;
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(content);
    const hasQuestion = /\?/.test(content);
    const hasCTA = /(click|download|register|sign up|learn more|get started|join|try)/i.test(content);
    const hashtagCount = (content.match(/#\w+/g) || []).length;

    // Length suggestions
    if (length > 3000) {
        suggestions.push({
            type: 'warning',
            icon: '⚠️',
            message: `Post is ${length} characters - LinkedIn optimal is under 3000`,
            action: 'Make this post under 3000 characters while keeping the key points',
            actionLabel: 'Shorten'
        });
    } else if (length < 500) {
        suggestions.push({
            type: 'info',
            icon: '💡',
            message: 'Short post - consider adding more value',
            action: 'Expand this post with more details, examples, or insights to provide more value',
            actionLabel: 'Expand'
        });
    }

    // Emoji suggestions
    if (!hasEmojis) {
        suggestions.push({
            type: 'info',
            icon: '😊',
            message: 'No emojis detected - they can boost engagement',
            action: 'Add 2-3 relevant emojis to make this more visually appealing',
            actionLabel: 'Add Emojis'
        });
    }

    // Question suggestion
    if (!hasQuestion) {
        suggestions.push({
            type: 'info',
            icon: '❓',
            message: 'No question found - questions boost comments',
            action: 'Add an engaging question at the end to encourage comments',
            actionLabel: 'Add Question'
        });
    }

    // CTA suggestion
    if (!hasCTA) {
        suggestions.push({
            type: 'info',
            icon: '🎯',
            message: 'No clear call-to-action detected',
            action: 'Add a clear call-to-action to guide readers on what to do next',
            actionLabel: 'Add CTA'
        });
    }

    // Hashtag suggestions
    if (hashtagCount === 0) {
        suggestions.push({
            type: 'info',
            icon: '🏷️',
            message: 'No hashtags - add 3-5 for discoverability',
            action: 'Add 3-5 relevant hashtags at the end of this post',
            actionLabel: 'Add Hashtags'
        });
    } else if (hashtagCount > 10) {
        suggestions.push({
            type: 'warning',
            icon: '⚠️',
            message: `${hashtagCount} hashtags - LinkedIn recommends 3-5`,
            action: 'Reduce hashtags to 3-5 most relevant ones',
            actionLabel: 'Reduce Hashtags'
        });
    }

    if (suggestions.length === 0) {
        return (
            <div style={{
                padding: '1rem',
                borderRadius: '8px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                marginBottom: '1rem',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-success)' }}>
                    <span style={{ fontSize: '1.2rem' }}>✓</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                        Great! Your post looks well-optimized
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div style={{ marginBottom: '1rem' }}>
            <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.5rem',
                fontWeight: '500'
            }}>
                💡 Smart Suggestions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {suggestions.map((suggestion, idx) => (
                    <div
                        key={idx}
                        className="fade-in"
                        style={{
                            padding: '0.75rem',
                            borderRadius: '8px',
                            background: suggestion.type === 'warning'
                                ? 'rgba(245, 158, 11, 0.1)'
                                : 'rgba(59, 130, 246, 0.1)',
                            border: suggestion.type === 'warning'
                                ? '1px solid rgba(245, 158, 11, 0.3)'
                                : '1px solid rgba(59, 130, 246, 0.3)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.75rem',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                            <span style={{ fontSize: '1rem' }}>{suggestion.icon}</span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                                {suggestion.message}
                            </span>
                        </div>
                        <button
                            onClick={() => onApplySuggestion(suggestion.action)}
                            style={{
                                padding: '0.4rem 0.75rem',
                                borderRadius: '6px',
                                border: 'none',
                                background: 'var(--accent-primary)',
                                color: 'white',
                                fontSize: '0.75rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all var(--transition-fast)',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            {suggestion.actionLabel}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WizSmartSuggestions;
