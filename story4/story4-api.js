/**
 * RURAL SCHOOL DIGITAL LIBRARY - STORY 4: AI EXPLANATION & FEEDBACK API
 * Real-time AI Explanation Generator & Secure Feedback Storage Service
 */

class ExplanationFeedbackAPI {
    constructor() {
        this.feedbackStorageKey = 'rural_lib_explanation_feedback';
        this.initDefaultFeedbackData();
    }

    // Default Seed Data for Feedback Analytics
    initDefaultFeedbackData() {
        if (!localStorage.getItem(this.feedbackStorageKey)) {
            const defaultEntries = [
                {
                    id: "fb-301",
                    prompt: "Why does solar water purification work in rural villages?",
                    gradeLevel: "Middle (Class 6-8)",
                    explanationSnippet: "Solar water purification uses heat from the sun to evaporate clean water, leaving mud and impurities behind...",
                    isHelpful: true,
                    starRating: 5,
                    feedbackText: "Very simple and easy to understand with local village materials!",
                    studentName: "Rahul Kumar (Grade 7)",
                    timestamp: new Date(Date.now() - 3600000 * 3).toISOString()
                },
                {
                    id: "fb-302",
                    prompt: "Explain the moral lesson of Panchatantra Monkey and Crocodile story",
                    gradeLevel: "Primary (Class 1-5)",
                    explanationSnippet: "The moral teaches us that true friends never betray your trust for selfish desires...",
                    isHelpful: true,
                    starRating: 5,
                    feedbackText: "Great story explanation in both Hindi and English.",
                    studentName: "Priya Singh (Grade 4)",
                    timestamp: new Date(Date.now() - 3600000 * 18).toISOString()
                },
                {
                    id: "fb-303",
                    prompt: "What is Vedic Multiplication method for 2-digit numbers?",
                    gradeLevel: "Primary (Class 1-5)",
                    explanationSnippet: "Vedic math uses cross-multiplication shortcuts to solve math mentally without long division...",
                    isHelpful: true,
                    starRating: 4,
                    feedbackText: "Please add one more step-by-step example diagram next time.",
                    studentName: "Amit Verma (Grade 5)",
                    timestamp: new Date(Date.now() - 3600000 * 42).toISOString()
                }
            ];
            localStorage.setItem(this.feedbackStorageKey, JSON.stringify(defaultEntries));
        }
    }

    // Helper delay for API realism
    async _delay(ms = 400) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // POST /api/v1/ai/explain (Generate AI Explanation)
    async generateExplanation(promptText, gradeLevel = 'Primary (Class 1-5)', language = 'Bilingual') {
        await this._delay(600);

        if (!promptText || promptText.trim().length === 0) {
            throw new Error("Please enter a question or concept to request an explanation.");
        }

        const promptLower = promptText.toLowerCase();

        // Sample Intelligent Explanation Responses tailored for Rural School Students
        let title = `Explanation: "${promptText.trim()}"`;
        let textContent = "";
        let keyTakeaways = [];
        let ruralExample = "";

        if (promptLower.includes("solar") || promptLower.includes("water") || promptLower.includes("purif")) {
            title = "☀️ How Solar Water Purification Works";
            textContent = `
                <p>Solar water purification uses energy from natural sunlight to turn dirty or muddy village pond water into clean, safe drinking water through <strong>Solar Distillation</strong>.</p>
                <h4>Step-by-Step Science Breakdown:</h4>
                <ol>
                    <li><strong>Evaporation:</strong> Sun rays heat up muddy water inside a sealed container, turning pure water into invisible steam/vapor while leaving dirt and bacteria behind.</li>
                    <li><strong>Condensation:</strong> The clean water vapor rises and hits a cool plastic sheet or glass surface, turning back into tiny pure droplets.</li>
                    <li><strong>Collection:</strong> The pure water droplets drip down into a clean central cup.</li>
                </ol>
            `;
            keyTakeaways = [
                "Sunlight provides free energy for distillation.",
                "Dirt, mud, and bacteria stay in the outer bowl.",
                "The collected drinking water is 100% pure and safe."
            ];
            ruralExample = "In village classrooms, you can build this using a plastic basin, a steel bowl, clean plastic wrap, and a small pebble!";
        } else if (promptLower.includes("math") || promptLower.includes("vedic") || promptLower.includes("multiply") || promptLower.includes("puzzle")) {
            title = "📐 Fast Mental Math & Vedic Arithmetic";
            textContent = `
                <p>Vedic math is an ancient Indian system of mental arithmetic tricks that allows students to multiply large numbers in seconds without pen and paper!</p>
                <h4>Example: Multiply any 2-digit number by 11 (e.g., 34 × 11)</h4>
                <ul>
                    <li><strong>Step 1:</strong> Separate the digits of 34: Write <strong>3</strong> and <strong>4</strong> apart.</li>
                    <li><strong>Step 2:</strong> Add the two digits together: <strong>3 + 4 = 7</strong>.</li>
                    <li><strong>Step 3:</strong> Place the sum in the middle: <strong>3 7 4</strong>!</li>
                </ul>
                <p>Answer: <strong>34 × 11 = 374</strong>. Simple and fast!</p>
            `;
            keyTakeaways = [
                "Vedic shortcuts build mental confidence.",
                "Reduces calculation time for exam preparation.",
                "Fun pattern recognition for primary learners."
            ];
            ruralExample = "Use pebbles or seeds on a wooden desk to practice number patterns!";
        } else if (promptLower.includes("monkey") || promptLower.includes("crocodile") || promptLower.includes("panchatantra") || promptLower.includes("moral")) {
            title = "🐒 Moral Lessons from Panchatantra Tales";
            textContent = `
                <p>The story of the Monkey (Ranga) and the Crocodile (Makara) teaches children critical lessons about <strong>friendship, presence of mind, and wisdom</strong>.</p>
                <h4>Core Lessons Explained:</h4>
                <p>1. <strong>Trust & Loyalty:</strong> True friends protect each other and never betray trust for greedy demands.<br>
                2. <strong>Quick Thinking under Pressure:</strong> When the crocodile tricked the monkey, the monkey did not panic. He used intelligence to outsmart the crocodile by claiming his heart was left behind on the tree!</p>
            `;
            keyTakeaways = [
                "Presence of mind can save you from dangerous situations.",
                "Deception destroys real friendships.",
                "Wisdom is more powerful than physical size."
            ];
            ruralExample = "Tell this story during evening village study circles (Gyan Goshti)!";
        } else {
            title = `💡 AI Concept Explanation: ${promptText.trim()}`;
            textContent = `
                <p>Here is a simplified explanation created for <strong>${gradeLevel}</strong> learners in <strong>${language}</strong>:</p>
                <p><strong>Concept Core:</strong> ${promptText} is a fundamental learning topic that connects classroom science to daily life experiences in rural environments.</p>
                <h4>Key Elements:</h4>
                <ul>
                    <li>Observe how this principle operates around your village or school yard.</li>
                    <li>Break down complex words into simple everyday terms.</li>
                    <li>Ask your teacher or librarian if you want hands-on activity ideas!</li>
                </ul>
            `;
            keyTakeaways = [
                "Simplified concept breakdown for self-paced study.",
                "Tailored language and vocabulary level.",
                "Includes practical rural application."
            ];
            ruralExample = "Discuss with fellow students during digital library reading sessions.";
        }

        return {
            id: `exp-${Date.now().toString().slice(-4)}`,
            prompt: promptText,
            title,
            textContent,
            keyTakeaways,
            ruralExample,
            gradeLevel,
            language,
            generatedAt: new Date().toISOString()
        };
    }

    // POST /api/v1/feedback (Store Student Feedback Entry)
    async submitFeedback(feedbackData) {
        await this._delay(300);

        if (feedbackData.isHelpful === undefined || feedbackData.isHelpful === null) {
            throw new Error("Please rate whether this explanation was helpful or not helpful.");
        }

        const entries = JSON.parse(localStorage.getItem(this.feedbackStorageKey) || '[]');
        const newEntry = {
            id: `fb-${Date.now().toString().slice(-4)}`,
            prompt: feedbackData.prompt || 'General Help',
            gradeLevel: feedbackData.gradeLevel || 'Primary',
            explanationSnippet: feedbackData.explanationTitle || 'AI Concept Explanation',
            isHelpful: feedbackData.isHelpful,
            starRating: feedbackData.starRating || 5,
            feedbackText: feedbackData.feedbackText ? feedbackData.feedbackText.trim() : '',
            studentName: feedbackData.studentName || 'Rural School Learner',
            timestamp: new Date().toISOString()
        };

        entries.unshift(newEntry);
        localStorage.setItem(this.feedbackStorageKey, JSON.stringify(entries));
        return newEntry;
    }

    // GET /api/v1/feedback (Fetch All Feedback History)
    async fetchFeedbackHistory() {
        await this._delay(200);
        return JSON.parse(localStorage.getItem(this.feedbackStorageKey) || '[]');
    }

    // GET /api/v1/feedback/stats (Fetch Aggregated Analytics)
    async fetchFeedbackStats() {
        await this._delay(150);
        const entries = JSON.parse(localStorage.getItem(this.feedbackStorageKey) || '[]');
        const total = entries.length;

        if (total === 0) {
            return { total: 0, helpfulPercent: 100, avgStars: '5.0', totalHelpful: 0 };
        }

        const helpfulCount = entries.filter(e => e.isHelpful).length;
        const totalStars = entries.reduce((acc, e) => acc + (e.starRating || 5), 0);

        const helpfulPercent = Math.round((helpfulCount / total) * 100);
        const avgStars = (totalStars / total).toFixed(1);

        return {
            total,
            helpfulPercent,
            avgStars,
            totalHelpful: helpfulCount
        };
    }

    // DELETE /api/v1/feedback/:id (Remove Feedback Entry)
    async deleteFeedback(id) {
        await this._delay(200);
        let entries = JSON.parse(localStorage.getItem(this.feedbackStorageKey) || '[]');
        entries = entries.filter(e => e.id !== id);
        localStorage.setItem(this.feedbackStorageKey, JSON.stringify(entries));
        return true;
    }
}

// Global API Instance
window.explanationAPI = new ExplanationFeedbackAPI();
