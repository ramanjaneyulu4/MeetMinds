const express = require('express');
const router = express.Router();
const meetingController = require('../controllers/meetingController');

router.post('/', meetingController.createMeeting);
router.get('/', meetingController.getMeetings);
router.get('/:id', meetingController.getMeetingById);
router.post('/search', meetingController.searchMeetings);
router.post('/email', meetingController.generateEmail);

module.exports = router;
