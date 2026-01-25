import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import AudienceSelector from './components/Input/AudienceSelector';
import TopicInput from './components/Input/TopicInput';
import WeeklyGrid from './components/Calendar/WeeklyGrid';
import PostView from './components/Post/PostView';
import ToastContainer from './components/ui/ToastContainer';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import Navbar from './components/Navigation/Navbar';
import './App.css';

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
          toast.success('Schedule loaded successfully!');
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
      toast.success('Schedule saved successfully!');
    } else {
      toast.error('Failed to save schedule');
    }
  };

  // Handle clear
  const handleClear = () => {
    if (window.confirm('Clear current schedule? This cannot be undone.')) {
      clearSchedule();
      setIsSaved(false);
      toast.success('Schedule cleared');
    }
  };

  return (
    <div className="container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === 'scheduler' ? (
        <main style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem', alignItems: 'start' }}>
          {/* Left Column: Inputs */}
          <div className="sidebar">
            <AudienceSelector />
            <TopicInput />

            <button
              className="btn-primary glow-on-hover"
              onClick={generateSchedule}
              disabled={loading || topics.length === 0}
            >
              {loading ? 'Generating Plan...' : 'Generate 7-Day Plan'}
            </button>

            {/* Save Button */}
            {generatedAt && !isSaved && (
              <button className="btn-save glow-on-hover" onClick={handleSave}>
                Save Schedule
              </button>
            )}

            {/* Saved Indicator */}
            {isSaved && (
              <div className="saved-indicator pulse-success">
                Schedule Saved
              </div>
            )}

            {/* Clear Button */}
            {generatedAt && (
              <button className="btn-clear" onClick={handleClear}>
                Clear Schedule
              </button>
            )}
          </div>

          {/* Right Column: Calendar Output */}
          <div className="glass-panel" style={{ minHeight: '600px', padding: '2rem' }}>
            {!generatedAt ? (
              <div className="empty-state">
                <span className="empty-state-icon"></span>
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
