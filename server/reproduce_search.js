require('dotenv').config();
const aiService = require('./services/aiService');

async function testSearch() {
    try {
        console.log("Testing search with query 'meeting'...");
        const results = await aiService.searchMeetings('meeting');
        console.log("Search Results:", JSON.stringify(results, null, 2));
    } catch (error) {
        console.error("Search failed:", error);
    }
}

testSearch();
