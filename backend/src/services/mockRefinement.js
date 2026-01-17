import Anthropic from '@anthropic-ai/sdk';

const API_KEY = process.env.ANTHROPIC_API_KEY;
const anthropic = API_KEY ? new Anthropic({ apiKey: API_KEY }) : null;

// Mock refinement function for when no API key is available
export const mockRefinement = (content, instruction) => {
    const lower = instruction.toLowerCase();

    // Shorter
    if (lower.includes('shorter') || lower.includes('concise')) {
        const lines = content.split('\n').filter(l => l.trim());
        return lines.slice(0, Math.ceil(lines.length * 0.6)).join('\n') + '\n\nWhat are your thoughts?';
    }

    // Professional
    if (lower.includes('professional') || lower.includes('formal')) {
        return content.replace(/🎉|🔥|💭|👇|🙌|✨|💡|🤔/g, '').replace(/!/g, '.').trim();
    }

    // Question
    if (lower.includes('question')) {
        return content + '\n\nWhat has been your experience? Share in the comments.';
    }

    // Emojis
    if (lower.includes('emoji')) {
        return content.replace(/\n\n/g, ' ✨\n\n').replace(/\./g, '. 💡');
    }

    // Longer
    if (lower.includes('longer') || lower.includes('expand')) {
        return content + '\n\nHere\'s why this matters:\n\nThe key is understanding the nuances.\n\nWhat strategies work for you?';
    }

    // Urgent
    if (lower.includes('urgent') || lower.includes('time')) {
        return '⏰ Time-sensitive:\n\n' + content + '\n\nAct now.';
    }

    // Simpler
    if (lower.includes('simpl')) {
        return content.replace(/utilize/gi, 'use').replace(/implement/gi, 'do').replace(/leverage/gi, 'use');
    }

    // Casual
    if (lower.includes('casual') || lower.includes('friendly')) {
        return content.replace(/\./g, '!') + '\n\nLet me know! 👇';
    }

    // Statistics
    if (lower.includes('stat') || lower.includes('data')) {
        return content + '\n\n📊 [Add relevant statistics]\n\nNumbers don\'t lie.';
    }

    // Contrarian
    if (lower.includes('contrarian') || lower.includes('controversial')) {
        return 'Unpopular opinion:\n\n' + content + '\n\nMost won\'t agree. But it\'s true.';
    }

    // Personal
    if (lower.includes('personal') || lower.includes('story')) {
        return 'Here\'s what I learned:\n\n' + content + '\n\nThis changed everything for me.';
    }

    // ROI/Results
    if (lower.includes('roi') || lower.includes('result')) {
        return content + '\n\nThe bottom line?\nReal results. Measurable impact.';
    }

    // Default - acknowledge the custom instruction
    return content + '\n\n---\n💡 Instruction received: "' + instruction + '"\n\n(Add ANTHROPIC_API_KEY to backend/.env for AI-powered custom refinements)';
};

// Export for use in claudeService.js
export default mockRefinement;
