const express = require('express');
const {
  createRoomImage,
  deleteRoomImage,
  getRoomImagesByRoomId,
} = require('../controller/roomImages');

const { authorize, protect } = require('../middleware/protect');

// /api/v1/rooms/:roomId/roomImages гэсэн зам дээр roomId авахын тулд
const router = express.Router({ mergeParams: true });

// GET, POST /api/v1/rooms/:roomId/roomImages
router
  .route('/')
  .get(getRoomImagesByRoomId)                      // 👈 тухайн өрөөний бүх зураг авах
  .post(protect, authorize('ADMIN'), createRoomImage); // 👈 зураг нэмэх

// DELETE /api/v1/rooms/:roomId/roomImages/:id
router
  .route('/:id')
  .delete(protect, authorize('ADMIN'), deleteRoomImage);

module.exports = router;
