const express = require('express');
const {
  createOrder,
  getMyOrders,
  updateOrderStatus,
  getAdminOrders,
  getRoomOrdersPublic,
  cancelMyOrder,              
} = require('../controller/order');

const { authorize, protect } = require('../middleware/protect');

const router = express.Router();

// ================== PUBLIC ROOM SCHEDULE ==================
// GET /api/v1/orders/room/:roomId/public
router.get('/room/:roomId/public', getRoomOrdersPublic);

// ================== CUSTOMER ROUTES ======================

// POST /api/v1/orders          (шинэ захиалга үүсгэх)
router
  .route('/')
  .post(protect, createOrder);

// GET /api/v1/orders/my        (миний захиалгууд)
router
  .route('/my')
  .get(protect, getMyOrders);

// PATCH /api/v1/orders/:id/cancel  (миний захиалгыг цуцлах)
router
  .route('/:id/cancel')
  .patch(protect, cancelMyOrder);  

// ================== ADMIN ROUTES =========================

// PUT /api/v1/orders/:id/status   (админ статус өөрчилнө)
router
  .route('/:id/status')
  .put(protect, authorize('ADMIN'), updateOrderStatus);

// GET /api/v1/orders              (админ бүх захиалгыг харах)
router
  .route('/')
  .get(protect, authorize('ADMIN'), getAdminOrders);

module.exports = router;
