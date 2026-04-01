const express = require('express');
const { 
    getRooms, 
    getRoom, 
    createRoom, 
    updateRoom, 
    deleteRoom 
} = require('../controller/room'); 
const { protect } = require('../middleware/protect');

const router = express.Router();

router.route('/')
    .get(getRooms)
    .post(protect, createRoom);

router.route('/:id')
    .get(getRoom)
    .put(protect, updateRoom)
    .delete(protect, deleteRoom);

module.exports = router;