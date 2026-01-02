require('dotenv').config();
const aiService = require('./services/aiService');

const mockMeeting = {
    _id: { toString: () => "test_meeting_id_" + Date.now() },
    title: "Test Meeting for Debugging",
    date: new Date(),
    transcript: "This is a test transcript. We are discussing the search functionality debug process. The goal is to verify Pinecone integration."
};

async function testUpsertAndSearch() {
    try {
        console.log("1. Upserting meeting...");
        await aiService.upsertMeetingVectors(mockMeeting);
        console.log("Upsert complete.");

        console.log("Waiting 5 seconds for indexing...");
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log("2. Searching for 'debug process'...");
        const results = await aiService.searchMeetings('debug process');
        console.log("Search Results:", JSON.stringify(results, null, 2));
    } catch (error) {
        console.error("Error:", error);
    }
}

testUpsertAndSearch();
