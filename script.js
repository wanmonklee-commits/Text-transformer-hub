/**
 * Text Transformer Hub
 * Pure JS Implementation
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const elements = {
        input: document.getElementById('input-text'),
        output: document.getElementById('output-text'),
        actionContainer: document.getElementById('action-container'),
        charCount: document.getElementById('char-count'),
        wordCount: document.getElementById('word-count'),
        copyBtn: document.getElementById('copy-btn'),
        clearBtn: document.getElementById('clear-btn')
    };

    // --- Transformation Logic (Pure Functions) ---

    const transforms = {
        uppercase: (text) => text.toUpperCase(),
        
        lowercase: (text) => text.toLowerCase(),
        
        leetspeak: (text) => {
            const map = {
                'a': '4', 'A': '4', 'e': '3', 'E': '3', 'i': '1', 'I': '1',
                'o': '0', 'O': '0', 's': '5', 'S': '5', 't': '7', 'T': '7',
                'b': '8', 'B': '8', 'g': '9', 'G': '6'
            };
            return text.replace(/[a-zA-Z]/g, (char) => map[char] || char);
        },

        fancy: (text) => {
            // Mapping to Mathematical Sans-Serif Bold
            const normal = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            const fancy  = '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗';
            const map = {};
            for (let i = 0; i < normal.length; i++) {
                map[normal[i]] = fancy.substring(i * 2, i * 2 + 2); // Fancy chars are surrogate pairs
            }
            // Use Array.from to handle surrogate pairs correctly
            return Array.from(text).map(char => map[char] || char).join('');
        },

        removeEmojis: (text) => {
            // Matches Unicode Extended Pictographic property
            return text.replace(/\p{Extended_Pictographic}/gu, '');
        },

        removeInvisible: (text) => {
            // Removes Zero-width space, joiner, non-joiner, LTR/RTL marks
            // \u200B-\u200D (Zero widths), \uFEFF (BOM), \u2060 (Word joiner)
            return text.replace(/[\u200B-\u200D\uFEFF\u2060\u200E\u200F]/g, '');
        },

        fixSpacing: (text) => {
            return text
                .replace(/[ \t]+/g, ' ')  // Collapse horizontal whitespace
                .replace(/\n\s*\n/g, '\n') // Remove empty lines
                .split('\n')
                .map(line => line.trim()) // Trim individual lines
                .join('\n')
                .trim(); // Trim edges
        }
    };

    // --- UI Logic ---

    /**
     * Updates character and word counters based on input value
     */
    const updateStats = () => {
        const text = elements.input.value;
        const chars = text.length;
        // Count words: split by whitespace, filter out empty strings
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;

        elements.charCount.textContent = `${new Intl.NumberFormat().format(chars)} Chars`;
        elements.wordCount.textContent = `${new Intl.NumberFormat().format(words)} Words`;
    };

    /**
     * Handles Transformation Button Clicks
     */
    const handleAction = (e) => {
        if (!e.target.dataset.action) return;

        const actionKey = e.target.dataset.action;
        const inputText = elements.input.value;

        if (!inputText) {
            elements.output.value = "";
            return;
        }

        const transformFn = transforms[actionKey];
        if (transformFn) {
            elements.output.value = transformFn(inputText);
            // Visual feedback trigger (optional, subtle animation handled by CSS active state)
        }
    };

    /**
     * Copy to Clipboard Functionality
     */
    const handleCopy = async () => {
        const textToCopy = elements.output.value;
        if (!textToCopy) return;

        try {
            await navigator.clipboard.writeText(textToCopy);
            
            // Temporary button state change
            const originalText = elements.copyBtn.textContent;
            elements.copyBtn.textContent = "Copied!";
            elements.copyBtn.style.backgroundColor = "#16a34a"; // Green
            
            setTimeout(() => {
                elements.copyBtn.textContent = originalText;
                elements.copyBtn.style.backgroundColor = ""; // Revert
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert('Could not copy to clipboard. Please select manually.');
        }
    };

    // --- Event Listeners ---

    // Live counting
    elements.input.addEventListener('input', updateStats);
    
    // Delegation for transformation buttons
    elements.actionContainer.addEventListener('click', handleAction);
    
    // Copy button
    elements.copyBtn.addEventListener('click', handleCopy);
    
    // Clear button
    elements.clearBtn.addEventListener('click', () => {
        elements.input.value = '';
        elements.output.value = '';
        updateStats();
        elements.input.focus();
    });

    // Initialize stats on load (in case browser caches input value)
    updateStats();
});
