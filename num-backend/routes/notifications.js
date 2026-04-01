const express = require('express');
const {
    getMyNotifications,
    markAsSeen,
    markAllNotificationsAsSeen
} = require('../controller/notifications');

const {protect} = require('../middleware/protect');

const router = express.Router();

// GET /api/v1/notifications - Одоогийн хэрэглэгчийн бүх мэдэгдлийг авах
router.route('/')
    .get(protect, getMyNotifications);

// PUT /api/v1/notifications/:id/seen - Нэг мэдэгдлийг "уншсан" болгох
router.route('/:id/seen')
    .put(protect, markAsSeen);
// PUT /api/v1/notifications/:id/seen - Нэг мэдэгдлийг "уншсан" болгох
router.route('/mark-all-as-seen')
    .patch(protect, markAllNotificationsAsSeen);

module.exports = router;