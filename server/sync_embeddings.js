require('dotenv').config();
const mongoose = require('mongoose');
const Meeting = require('./models/Meeting');
const aiService = require('./services/aiService');

async function syncEmbeddings() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const meetings = await Meeting.find({});
        console.log(`Found ${meetings.length} meetings to sync.`);

        for (const meeting of meetings) {
            console.log(`Processing: ${meeting.title}`);
            try {
                await aiService.upsertMeetingVectors(meeting);
                console.log(`  > Indexed successfully.`);
            } catch (err) {
                console.error(`  > Failed to index: ${err.message}`);
            }
        }

        console.log("Sync complete.");
    } catch (error) {
        console.error("Sync Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

syncEmbeddings();
