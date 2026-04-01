const express = require('express');
const {
    register,
    login,
    getMe,
    updatePassword,
    updateInfo,
} = require('../controller/user');
const { protect } = require('../middleware/protect');

const router = express.Router();

// Public routes (Бүртгэл, Нэвтрэх)
router.post('/register', register);
router.post('/login', login);

// Private routes (Хамгаалалттай замууд)
router.get('/me', protect, getMe);
router.put('/updatepassword', protect, updatePassword);
router.put('/', protect, updateInfo);

module.exports = router;