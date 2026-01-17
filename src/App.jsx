import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import AudienceSelector from './components/Input/AudienceSelector';
import TopicInput from './components/Input/TopicInput';
import WeeklyGrid from './components/Calendar/WeeklyGrid';
import PostView from './components/Post/PostView';
import ToastContainer from './components/ui/ToastContainer';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';

const AppContent = () => {
  const { generatedAt, generateSchedule, loading, topics, saveSchedule, loadSchedule, clearSchedule } = useApp();
  const [selectedDay, setSelectedDay] = useState(null);
  const [activeTab, setActiveTab] = useState('scheduler'); // 'scheduler' or 'analytics'
  const [isSaved, setIsSaved] = useState(false);

  // Handle browser back button to close modal instead of going to blank page
  useEffect(() => {
    const handlePopState = (e) => {
      if (selectedDay) {
        e.preventDefault();
        setSelectedDay(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedDay]);

  // Prompt to load saved schedule on mount
  useEffect(() => {
    const hasSavedData = localStorage.getItem('weekwise_schedule');
    if (hasSavedData) {
      const shouldLoad = window.confirm('You have a saved schedule. Would you like to load it?');
      if (shouldLoad) {
        const success = loadSchedule();
        if (success) {
          setIsSaved(true);
          toast.success('📂 Schedule loaded successfully!');
        }
      } else {
        // User chose not to load - clear old data
        localStorage.removeItem('weekwise_schedule');
        localStorage.removeItem('weekwise_scheduleId');
        localStorage.removeItem('weekwise_generatedAt');
      }
    }
  }, []);

  // Reset saved status when schedule changes
  useEffect(() => {
    if (generatedAt) {
      setIsSaved(false);
    }
  }, [generatedAt]);

  // Push history state when opening modal
  const handleSelectDay = (day) => {
    setSelectedDay(day);
    window.history.pushState({ modal: true }, '');
  };

  // Close modal and go back in history
  const handleCloseModal = () => {
    setSelectedDay(null);
    if (window.history.state?.modal) {
      window.history.back();
    }
  };

  // Handle save
  const handleSave = () => {
    const success = saveSchedule();
    if (success) {
      setIsSaved(true);
      toast.success('💾 Schedule saved successfully!');
    } else {
      toast.error('Failed to save schedule');
    }
  };

  // Handle clear
  const handleClear = () => {
    if (window.confirm('Clear current schedule? This cannot be undone.')) {
      clearSchedule();
      setIsSaved(false);
      toast.success('🗑️ Schedule cleared');
    }
  };

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 style={{
          fontSize: '2.5rem',
          background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: '700'
        }}>📅 Weekwise</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>AI-Powered LinkedIn Content Scheduler</p>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <button
            onClick={() => setActiveTab('scheduler')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'scheduler' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            📅 Scheduler
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'analytics' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
              color: 'white',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            📊 Analytics
          </button>
        </div>
      </header>

      {activeTab === 'scheduler' ? (
        <main style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem', alignItems: 'start' }}>
          {/* Left Column: Inputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <AudienceSelector />
            <TopicInput />

            <button
              className="btn-primary"
              onClick={generateSchedule}
              disabled={loading || topics.length === 0}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '1.1rem',
                cursor: loading || topics.length === 0 ? 'not-allowed' : 'pointer',
                opacity: loading || topics.length === 0 ? 0.6 : 1
              }}
            >
              {loading ? 'Thinking & Planning...' : '✨ Generate Schedule'}
            </button>

            {/* Save Button */}
            {generatedAt && !isSaved && (
              <button
                onClick={handleSave}
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '1.1rem',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.2s',
                }}
              >
                💾 Save Schedule
              </button>
            )}

            {/* Saved Indicator */}
            {isSaved && (
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: '#10b981',
                textAlign: 'center',
                fontWeight: '600',
                fontSize: '1rem'
              }}>
                ✓ Schedule Saved
              </div>
            )}

            {/* Clear Button */}
            {generatedAt && (
              <button
                onClick={handleClear}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.95rem',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#EF4444',
                  cursor: 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }}
              >
                🗑️ Clear Schedule
              </button>
            )}
          </div>

          {/* Right Column: Calendar Output */}
          <div className="glass-panel" style={{ minHeight: '600px', borderRadius: 'var(--radius-lg)', padding: '2rem' }}>
            {!generatedAt ? (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</span>
                <p>Add topics and generate your plan.</p>
              </div>
            ) : (
              <div>
                <WeeklyGrid onSelectData={handleSelectDay} />
              </div>
            )}
          </div>
        </main>
      ) : (
        <AnalyticsDashboard />
      )}

      {selectedDay && <PostView item={selectedDay} onClose={handleCloseModal} />}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <ToastContainer />
      <AppContent />
    </AppProvider>
  )
}

export default App;
