import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import * as api from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // Initialize from localStorage if available
    const [audience, setAudience] = useState(() => {
        const saved = localStorage.getItem('weekwise_audience');
        return saved ? JSON.parse(saved) : {
            role: '',
            region: 'US',
            stage: 'Professional'
        };
    });

    const [topics, setTopics] = useState(() => {
        const saved = localStorage.getItem('weekwise_topics');
        return saved ? JSON.parse(saved) : [];
    });

    // Start with empty state - no auto-load
    const [schedule, setSchedule] = useState(null);
    const [scheduleId, setScheduleId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generatedAt, setGeneratedAt] = useState(null);

    // Only persist audience and topics (user preferences)
    useEffect(() => {
        localStorage.setItem('weekwise_audience', JSON.stringify(audience));
    }, [audience]);

    useEffect(() => {
        localStorage.setItem('weekwise_topics', JSON.stringify(topics));
    }, [topics]);

    // NO auto-save for schedule - manual save only

    const addTopic = (topic) => {
        setTopics(prev => [...prev, topic]);
        // DO NOT auto-regenerate - removed the auto-trigger
    };

    const removeTopic = (index) => {
        const newTopics = topics.filter((_, i) => i !== index);
        setTopics(newTopics);
        // DO NOT auto-regenerate - removed the auto-trigger
    };

    const generateSchedule = async () => {
        setLoading(true);
        const toastId = toast.loading('Generating your content plan...');
        try {
            const result = await api.createSchedule(audience, topics);
            setSchedule(result.posts);
            setScheduleId(result.id);
            setGeneratedAt(new Date());
            toast.success('Schedule generated successfully!', { id: toastId });
        } catch (err) {
            console.error("Failed to generate", err);
            toast.error(`Failed to generate schedule: ${err.message}`, { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    // Manual regenerate function (not automatic)
    const regenerateSchedule = async () => {
        if (!scheduleId) return;

        setLoading(true);
        console.log("Regenerating schedule...");
        try {
            const result = await api.updateSchedule(scheduleId, topics);
            setSchedule(result.posts);
        } catch (err) {
            console.error("Failed to regenerate", err);
        } finally {
            setLoading(false);
        }
    };

    // Allows checking or modifying a specific post in the schedule
    const updateScheduleItem = (itemId, newFields) => {
        setSchedule(prev => prev.map(item =>
            item.id === itemId ? { ...item, ...newFields } : item
        ));
    };

    // Manual save function
    const saveSchedule = () => {
        if (!schedule || !scheduleId) return false;

        try {
            localStorage.setItem('weekwise_schedule', JSON.stringify(schedule));
            localStorage.setItem('weekwise_scheduleId', scheduleId);
            localStorage.setItem('weekwise_generatedAt', generatedAt.toISOString());
            localStorage.setItem('weekwise_topics', JSON.stringify(topics));
            localStorage.setItem('weekwise_audience', JSON.stringify(audience));
            return true;
        } catch (error) {
            console.error('Failed to save:', error);
            return false;
        }
    };

    // Load saved schedule
    const loadSchedule = () => {
        try {
            const savedSchedule = localStorage.getItem('weekwise_schedule');
            const savedId = localStorage.getItem('weekwise_scheduleId');
            const savedDate = localStorage.getItem('weekwise_generatedAt');
            const savedTopics = localStorage.getItem('weekwise_topics');
            const savedAudience = localStorage.getItem('weekwise_audience');

            if (savedSchedule) {
                setSchedule(JSON.parse(savedSchedule));
                setScheduleId(savedId);
                setGeneratedAt(new Date(savedDate));
                setTopics(JSON.parse(savedTopics || '[]'));
                setAudience(JSON.parse(savedAudience || '{}'));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to load:', error);
            return false;
        }
    };

    // Clear all data
    const clearSchedule = () => {
        setSchedule(null);
        setScheduleId(null);
        setGeneratedAt(null);
        setTopics([]);
        localStorage.removeItem('weekwise_schedule');
        localStorage.removeItem('weekwise_scheduleId');
        localStorage.removeItem('weekwise_generatedAt');
        localStorage.removeItem('weekwise_topics');
    };

    return (
        <AppContext.Provider value={{
            audience, setAudience,
            topics, addTopic, removeTopic,
            schedule, scheduleId, generateSchedule, regenerateSchedule, updateScheduleItem,
            loading, generatedAt, saveSchedule, loadSchedule, clearSchedule
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
