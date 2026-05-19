/**
 * Mock Azure Service integration for Imagine Cup Demo
 * In a production app, these would call real Azure OpenAI and Azure AI Speech endpoints.
 */

export const AzureService = {
    // Feature 2: Live "Urgency & Scam" Analysis (Intent Detection)
    async analyzeIntent(transcript) {
        // Mocking Azure OpenAI response
        const scamPatterns = ['jail', 'money', 'urgent', 'card', 'secret', 'bank', 'police'];
        const matches = scamPatterns.filter(word => transcript.toLowerCase().includes(word));

        return {
            riskLevel: matches.length > 1 ? 'HIGH' : matches.length > 0 ? 'MEDIUM' : 'LOW',
            tags: matches.length > 0 ? matches.map(m => m.toUpperCase()) : ['Neutral'],
            details: matches.length > 1 ? "Urgent financial pressure detected." : "Normal conversation patterns."
        };
    },

    // Feature 1: Trusted Voice "White-List"
    async verifySpeaker(audioBuffer) {
        // Mocking Azure AI Speech (Speaker Recognition)
        // In reality, we would send audio features to Azure
        const isWhiteListed = Math.random() > 0.7; // Simulate a match
        return {
            verified: isWhiteListed,
            confidence: isWhiteListed ? 0.98 : 0.12,
            identity: isWhiteListed ? "Grandson (Lucas)" : "Unknown Caller"
        };
    },

    // Feature 3: Family Emergency Notification
    async notifyFamily(scamData) {
        console.log("TRIGGERING AZURE FUNCTION: Sending SMS to emergency contacts...", scamData);
        // Simulate network delay
        return new Promise(resolve => setTimeout(resolve, 1500));
    },

    // Feature 5: Post-Call Safety Report
    async generateSafetyReport(callSession) {
        // Mock Azure AI Language (Summarization)
        return {
            summary: "The caller attempted to use high-pressure tactics claiming to be in legal trouble. The voice patterns were 94% likely to be AI-generated.",
            recordedAt: new Date().toLocaleString(),
            evidence: scamData.tags
        }
    }
};

export const SafeQuestions = [
    "What was the name of our first family dog?",
    "Where did we go for our last summer vacation?",
    "What is your mother's middle name?",
    "What was the color of your first bike?"
];
