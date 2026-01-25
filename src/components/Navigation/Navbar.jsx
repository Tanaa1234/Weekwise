import React from 'react';

const Navbar = ({ activeTab, setActiveTab }) => {
    return (
        <header style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            padding: '1rem 2rem',
            background: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(10px)',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <h1 style={{
                    fontSize: '1.8rem',
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: '800',
                    margin: 0,
                    letterSpacing: '-0.02em'
                }}>Weekwise</h1>
            </div>

            {/* Tab Navigation */}
            <div className="tab-navigation" style={{
                marginTop: 0,
                padding: '0.3rem',
                background: 'rgba(0, 0, 0, 0.2)',
                boxShadow: 'none',
                border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
                <button
                    onClick={() => setActiveTab('scheduler')}
                    className={`tab-button ${activeTab === 'scheduler' ? 'active' : 'inactive'}`}
                    style={{ padding: '0.6rem 1.5rem', fontSize: '0.95rem' }}
                >
                    Scheduler
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`tab-button ${activeTab === 'analytics' ? 'active' : 'inactive'}`}
                    style={{ padding: '0.6rem 1.5rem', fontSize: '0.95rem' }}
                >
                    Analytics
                </button>
            </div>
        </header>
    );
};

export default Navbar;
