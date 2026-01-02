const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
    title: { type: String, required: true, default: 'Untitled Meeting' },
    date: { type: Date, required: true, default: Date.now },
    attendees: { type: [String], default: [] },
    transcript: { type: String, required: true },
    mom: {
        keyPoints: [String],
        decisions: [String],
        openQuestions: [String]
    },
    actionItems: [{
        task: String,
        owner: String,
        deadline: String,
        status: { type: String, default: 'Pending' } // Added status for frontend checklist
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Meeting', MeetingSchema);
