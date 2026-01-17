import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const TopicInput = () => {
    const { topics, addTopic, removeTopic, schedule } = useApp();
    const [input, setInput] = useState('');
    const [selectedType, setSelectedType] = useState('Educational');
    const [isAddingCustomType, setIsAddingCustomType] = useState(false);
    const [customTypeInput, setCustomTypeInput] = useState('');

    const [availableTypes, setAvailableTypes] = useState([
        'Educational', 'Question', 'Professional',
        'Fun / Culture', 'Behind-the-scenes', 'Opinion', 'Event',
        'Hiring', 'Product Launch', 'Milestone', 'Curated List', 'Meme'
    ]);

    const handleAdd = (e) => {
        e.preventDefault();
        if (input.trim()) {
            // Use custom input if in that mode, otherwise selected dropdown value
            const finalType = isAddingCustomType ? customTypeInput.trim() || 'General' : selectedType;

            addTopic({ text: input.trim(), type: finalType });

            // Reset
            setInput('');
            setCustomTypeInput('');
            setIsAddingCustomType(false);
            setSelectedType('Educational');
        }
    };

    const handleTypeChange = (e) => {
        if (e.target.value === 'CUSTOM_OPTION') {
            setIsAddingCustomType(true);
            setCustomTypeInput('');
        } else {
            setSelectedType(e.target.value);
        }
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.2rem' }}>💡</span> Topics for Next Week
            </h3>

            <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '0.5rem' }}>

                    {isAddingCustomType ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                autoFocus
                                type="text"
                                placeholder="Type custom style..."
                                value={customTypeInput}
                                onChange={(e) => setCustomTypeInput(e.target.value)}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--accent-primary)',
                                    background: 'rgba(0,0,0,0.3)',
                                    color: 'white',
                                    outline: 'none'
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setIsAddingCustomType(false)}
                                style={{
                                    background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem'
                                }}
                                title="Cancel"
                            >
                                ✕
                            </button>
                        </div>
                    ) : (
                        <select
                            value={selectedType}
                            onChange={handleTypeChange}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '8px',
                                border: '1px solid var(--border-glass)',
                                background: 'rgba(0,0,0,0.3)',
                                color: 'white',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            {availableTypes.map(t => <option key={t} value={t}>{t}</option>)}
                            <option value="CUSTOM_OPTION" style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>+ Add Custom Type...</option>
                        </select>
                    )}

                    <input
                        type="text"
                        placeholder="Add a topic (e.g. 'AI Agents vs LLMs')..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        style={{
                            background: 'rgba(0,0,0,0.2)',
                            border: '1px solid var(--border-glass)',
                            padding: '0.8rem',
                            borderRadius: '8px',
                            color: 'white',
                            fontSize: '1rem',
                            outline: 'none',
                            width: '100%'
                        }}
                    />
                </div>
                <button
                    type="submit"
                    className="glass-button"
                    style={{ padding: '0 1.5rem', borderRadius: '8px', fontWeight: 'bold' }}
                >
                    Add +
                </button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {topics.length === 0 && (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No topics added yet.</p>
                )}
                {topics.map((t, idx) => (
                    <span
                        key={idx}
                        style={{
                            background: 'rgba(139, 92, 246, 0.2)',
                            color: '#DDD',
                            border: '1px solid rgba(139, 92, 246, 0.4)',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <span style={{ opacity: 0.7, fontSize: '0.8rem' }}>[{t.type || 'General'}]</span>
                        {t.text || t}
                        <button
                            onClick={() => removeTopic(idx)}
                            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', marginLeft: '0.3rem' }}
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>

            {schedule && (
                <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--accent-secondary)' }}>
                    ⚡ Dynamic Rebalancing Active: Changes update the calendar immediately.
                </div>
            )}
        </div>
    );
};

export default TopicInput;
