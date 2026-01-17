import { useApp } from '../../context/AppContext';

const AudienceSelector = () => {
    const { audience, setAudience } = useApp();

    const roles = [
        { value: 'CEO / Founder', emoji: '👔', description: 'C-Suite executives and founders' },
        { value: 'Product Manager', emoji: '🎯', description: 'Product strategy and development' },
        { value: 'Software Engineer', emoji: '💻', description: 'Developers and tech professionals' },
        { value: 'Marketing Professional', emoji: '📊', description: 'Marketing and growth experts' },
        { value: 'Sales Professional', emoji: '💼', description: 'Sales and business development' },
        { value: 'Designer', emoji: '🎨', description: 'UX/UI and creative professionals' },
        { value: 'Data Scientist', emoji: '📈', description: 'Analytics and data professionals' },
        { value: 'HR / Recruiter', emoji: '👥', description: 'People and talent professionals' },
        { value: 'Consultant', emoji: '🤝', description: 'Strategy and advisory roles' },
        { value: 'Entrepreneur', emoji: '🚀', description: 'Startup founders and business owners' }
    ];

    const regions = [
        { value: 'United States', emoji: '🇺🇸', timezone: 'EST/PST' },
        { value: 'United Kingdom', emoji: '🇬🇧', timezone: 'GMT' },
        { value: 'Europe', emoji: '🇪🇺', timezone: 'CET' },
        { value: 'India', emoji: '🇮🇳', timezone: 'IST' },
        { value: 'Asia Pacific', emoji: '🌏', timezone: 'APAC' },
        { value: 'Middle East', emoji: '🌍', timezone: 'GST' },
        { value: 'Latin America', emoji: '🌎', timezone: 'BRT' },
        { value: 'Global', emoji: '🌐', timezone: 'All' }
    ];

    const stages = [
        { value: 'Student / Entry-Level', emoji: '🎓', description: 'Learning and starting career' },
        { value: 'Mid-Level Professional', emoji: '📚', description: '3-7 years experience' },
        { value: 'Senior Professional', emoji: '⭐', description: '7-15 years experience' },
        { value: 'Leadership / Executive', emoji: '👑', description: 'Director level and above' },
        { value: 'Career Changer', emoji: '🔄', description: 'Transitioning industries' }
    ];

    return (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{
                fontSize: '1.3rem',
                marginBottom: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
            }}>
                👥 Target Audience
            </h3>
            <p style={{
                color: 'var(--text-secondary)',
                fontSize: '0.85rem',
                marginBottom: '1.5rem'
            }}>
                Define your audience to optimize content tone, timing, and topics
            </p>

            {/* Role Selector */}
            <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                }}>
                    Role / Persona
                </label>
                <select
                    value={audience.role}
                    onChange={(e) => setAudience({ ...audience, role: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-glass)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'white',
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    <option value="" disabled>Select target role...</option>
                    {roles.map(role => (
                        <option key={role.value} value={role.value}>
                            {role.emoji} {role.value} - {role.description}
                        </option>
                    ))}
                </select>
            </div>

            {/* Region Selector */}
            <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                }}>
                    Primary Region
                </label>
                <select
                    value={audience.region}
                    onChange={(e) => setAudience({ ...audience, region: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-glass)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'white',
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    {regions.map(region => (
                        <option key={region.value} value={region.value}>
                            {region.emoji} {region.value} ({region.timezone})
                        </option>
                    ))}
                </select>
            </div>

            {/* Career Stage Selector */}
            <div>
                <label style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                }}>
                    Career Stage
                </label>
                <select
                    value={audience.stage}
                    onChange={(e) => setAudience({ ...audience, stage: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-glass)',
                        background: 'rgba(255,255,255,0.05)',
                        color: 'white',
                        fontSize: '1rem',
                        cursor: 'pointer'
                    }}
                >
                    {stages.map(stage => (
                        <option key={stage.value} value={stage.value}>
                            {stage.emoji} {stage.value} - {stage.description}
                        </option>
                    ))}
                </select>
            </div>

            {/* Audience Insights */}
            {audience.role && (
                <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid var(--accent-primary)',
                    borderRadius: '8px'
                }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--accent-primary)' }}>💡 AI Optimization:</strong>
                        <br />
                        Content will be tailored for <strong>{audience.role}</strong> in <strong>{audience.region}</strong> at <strong>{audience.stage}</strong> level.
                    </div>
                </div>
            )}
        </div>
    );
};

export default AudienceSelector;
