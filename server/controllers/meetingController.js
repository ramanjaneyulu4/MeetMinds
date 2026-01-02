const Meeting = require('../models/Meeting');
const aiService = require('../services/aiService');

exports.createMeeting = async (req, res) => {
    try {
        const { transcript, title, attendees, date } = req.body;

        // 1. Clean Transcript
        const cleanedTranscript = await aiService.cleanTranscript(transcript);

        // 2. Generate MoM
        const mom = await aiService.generateMoM(cleanedTranscript);

        // 3. Extract Action Items
        const actionItems = await aiService.extractActionItems(cleanedTranscript);

        // 4. Save to MongoDB
        const newMeeting = new Meeting({
            title,
            date: date || new Date(),
            attendees,
            transcript: cleanedTranscript, // Save cleaned version
            mom,
            actionItems
        });

        const savedMeeting = await newMeeting.save();

        // 5. Generate Embeddings & Upsert to Pinecone (Async)
        aiService.upsertMeetingVectors(savedMeeting).catch(err => console.error("Pinecone Error:", err));

        // 6. Check for Unresolved Topics (Async/Optional for response time)
        // For MVP, not blocking response.

        res.status(201).json(savedMeeting);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating meeting', error: error.message });
    }
};

exports.getMeetings = async (req, res) => {
    try {
        const meetings = await Meeting.find().sort({ date: -1 });
        res.json(meetings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching meetings', error: error.message });
    }
};

exports.getMeetingById = async (req, res) => {
    try {
        const meeting = await Meeting.findById(req.params.id);
        if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
        res.json(meeting);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching meeting', error: error.message });
    }
};

exports.searchMeetings = async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) return res.status(400).json({ message: 'Query is required' });

        // 1. Semantic Search
        const userMatches = await aiService.searchMeetings(query);

        // 2. Generate Answer
        const answer = await aiService.answerQuestion(query, userMatches);

        res.json({ answer, sources: userMatches });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error searching meetings', error: error.message });
    }
};

exports.generateEmail = async (req, res) => {
    try {
        const { meetingId } = req.body;
        const meeting = await Meeting.findById(meetingId);
        if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

        const emailBody = await aiService.generateFollowUpEmail(meeting);
        res.json({ emailBody });
    } catch (error) {
        res.status(500).json({ message: 'Error generating email', error: error.message });
    }
};
