const asyncHandler = require("../middleware/asyncHandle");
const MyError = require("../utils/myError");

/**
 * @desc    Тухайн өрөөний бүх зургийг авах
 * @route   GET /api/v1/rooms/:roomId/roomImages
 * @access  Public (эсвэл protect, хүсвэл хамгаал)
 */
exports.getRoomImagesByRoomId = asyncHandler(async (req, res, next) => {
  const { RoomImage } = req.db;

  const roomId = parseInt(req.params.roomId, 10);

  if (isNaN(roomId)) {
    throw new MyError("Өрөөний ID буруу форматтай байна. Тоон утга шаардлагатай.", 400);
  }

  const images = await RoomImage.findAll({
    where: { room_id: roomId },
  });

  res.status(200).json({
    success: true,
    data: images,
  });
});

/**
 * @desc    Өрөөний зургийг нэмэх
 * @route   POST /api/v1/rooms/:roomId/roomImages
 * @access  Private (Admin)
 */
exports.createRoomImage = asyncHandler(async (req, res, next) => {
  const { RoomImage, Room } = req.db;
  const { image_url } = req.body;

  // roomId-г URL параметрээс авах (/rooms/:roomId/roomImages)
  const roomId = parseInt(req.params.roomId, 10);

  if (isNaN(roomId)) {
    throw new MyError("Өрөөний ID буруу форматтай байна. Тоон утга шаардлагатай.", 400);
  }

  // Өрөө байгаа эсэхийг шалгах
  const room = await Room.findByPk(roomId);
  if (!room) {
    throw new MyError(`Өрөө ID: ${roomId} олдсонгүй.`, 404);
  }

  // Зураг үүсгэх
  const roomImage = await RoomImage.create({
    room_id: roomId,
    image_url,
  });

  res.status(201).json({
    success: true,
    data: roomImage,
  });
});

/**
 * @desc    Өрөөний зургийг устгах
 * @route   DELETE /api/v1/rooms/:roomId/roomImages/:id
 * @access  Private (Admin)
 */
exports.deleteRoomImage = asyncHandler(async (req, res, next) => {
  const { RoomImage } = req.db;

  const imageId = req.params.id; // URL параметр (зургийн id)

  if (!imageId || imageId === "undefined") {
    throw new MyError("Устгах зургийн ID шаардлагатай байна.", 400);
  }

  const roomImage = await RoomImage.findByPk(imageId);

  if (!roomImage) {
    throw new MyError(`Зураг ID: ${imageId} олдсонгүй.`, 404);
  }

  await roomImage.destroy();

  res.status(200).json({
    success: true,
    data: {},
    message: `Зураг ID: ${imageId} амжилттай устгагдлаа.`,
  });
});
