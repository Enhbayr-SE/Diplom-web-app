const express = require('express');
const {
    createRoomItem,
    updateRoomItem,
    deleteRoomItem
} = require('../controller/roomItems');

const {authorize,protect} = require('../middleware/protect');

const router = express.Router();

// POST /api/v1/roomItems - Шинэ тоног төхөөрөмж нэмэх
router.route('/')
    .post(protect, authorize('ADMIN'), createRoomItem);

// PUT /api/v1/roomItems/:id - Тоо ширхэг шинэчлэх
router.route('/:id')
    .put(protect, authorize('ADMIN'), updateRoomItem)
    .delete(protect, authorize('ADMIN'), deleteRoomItem);

module.exports = router;