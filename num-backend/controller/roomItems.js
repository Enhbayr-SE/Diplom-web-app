const asyncHandler = require('../middleware/asyncHandle');
const MyError = require('../utils/myError');

/**
 * @desc    Өрөөнд тоног төхөөрөмж нэмэх
 * @route   POST /api/v1/roomItems
 * @access  Private (Admin)
 */
exports.createRoomItem = asyncHandler(async (req, res, next) => {
  const { RoomItem, Room } = req.db;
  const { room_id, itemName, quantity } = req.body;

  // 1. Шаардлагатай талбар шалгах
  if (!room_id || !itemName) {
    throw new MyError(
      'room_id болон itemName талбарууд шаардлагатай.',
      400
    );
  }

  const qty = Number(quantity) || 1;
  if (qty <= 0) {
    throw new MyError('quantity нь 1-ээс их байх ёстой.', 400);
  }

  // 2. Өрөө байгаа эсэхийг шалгах
  const room = await Room.findByPk(room_id);
  if (!room) {
    throw new MyError(`Өрөө ID: ${room_id} олдсонгүй.`, 404);
  }

  // 3. Төхөөрөмж үүсгэх
  const roomItem = await RoomItem.create({
    room_id,
    itemName: itemName.trim(),
    quantity: qty,
  });

  res.status(201).json({
    success: true,
    data: roomItem,
  });
});

/**
 * @desc    Өрөөний тоног төхөөрөмжийн нэр/тоо хэмжээг шинэчлэх
 * @route   PUT /api/v1/roomItems/:id
 * @access  Private (Admin)
 */
exports.updateRoomItem = asyncHandler(async (req, res, next) => {
  const { RoomItem } = req.db;
  const { quantity, itemName } = req.body;

  let roomItem = await RoomItem.findByPk(req.params.id);

  if (!roomItem) {
    throw new MyError(
      `Тоног төхөөрөмж ID: ${req.params.id} олдсонгүй.`,
      404
    );
  }

  const updateData = {};

  if (quantity !== undefined) {
    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      throw new MyError('quantity нь 1-ээс их байх ёстой.', 400);
    }
    updateData.quantity = qty;
  }

  if (itemName !== undefined && itemName.trim() !== '') {
    updateData.itemName = itemName.trim();
  }

  roomItem = await roomItem.update(updateData);

  res.status(200).json({
    success: true,
    data: roomItem,
  });
});

/**
 * @desc    Өрөөний тоног төхөөрөмжийг устгах
 * @route   DELETE /api/v1/roomItems/:id
 * @access  Private (Admin)
 */
exports.deleteRoomItem = asyncHandler(async (req, res, next) => {
  const { RoomItem } = req.db;

  const roomItem = await RoomItem.findByPk(req.params.id);

  if (!roomItem) {
    throw new MyError(
      `Тоног төхөөрөмж ID: ${req.params.id} олдсонгүй.`,
      404
    );
  }

  await roomItem.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
