import { useApp } from '../../context/AppContext';

const AudienceSelector = () => {
    const { audience, setAudience } = useApp();

    const roles = [
        { value: 'CEO / Founder', description: 'C-Suite executives and founders' },
        { value: 'Product Manager', description: 'Product strategy and development' },
        { value: 'Software Engineer', description: 'Developers and tech professionals' },
        { value: 'Marketing Professional', description: 'Marketing and growth experts' },
        { value: 'Sales Professional', description: 'Sales and business development' },
        { value: 'Designer', description: 'UX/UI and creative professionals' },
        { value: 'Data Scientist', description: 'Analytics and data professionals' },
        { value: 'HR / Recruiter', description: 'People and talent professionals' },
        { value: 'Consultant', description: 'Strategy and advisory roles' },
        { value: 'Entrepreneur', description: 'Startup founders and business owners' }
    ];

    const regions = [
        { value: 'United States', timezone: 'EST/PST' },
        { value: 'United Kingdom', timezone: 'GMT' },
        { value: 'Europe', timezone: 'CET' },
        { value: 'India', timezone: 'IST' },
        { value: 'Asia Pacific', timezone: 'APAC' },
        { value: 'Middle East', timezone: 'GST' },
        { value: 'Latin America', timezone: 'BRT' },
        { value: 'Global', timezone: 'All' }
    ];

    const stages = [
        { value: 'Student / Entry-Level', description: 'Learning and starting career' },
        { value: 'Mid-Level Professional', description: '3-7 years experience' },
        { value: 'Senior Professional', description: '7-15 years experience' },
        { value: 'Leadership / Executive', description: 'Director level and above' },
        { value: 'Career Changer', description: 'Transitioning industries' }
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
                Target Audience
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
                            {role.value} - {role.description}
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
                            {region.value} ({region.timezone})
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
                            {stage.value} - {stage.description}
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
                        <strong style={{ color: 'var(--accent-primary)' }}>Audience Focus:</strong>
                        <br />
                        Targeting content for <strong>{audience.role}</strong> in <strong>{audience.region}</strong> at <strong>{audience.stage}</strong> level.
                    </div>
                </div>
            )}
        </div>
    );
};

export default AudienceSelector;

