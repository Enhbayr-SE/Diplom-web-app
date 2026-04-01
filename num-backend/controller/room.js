const asyncHandler = require("../middleware/asyncHandle");
const myError = require("../utils/myError");
const { createGlobalNotification } = require("../utils/notification");

/**
 * @desc    Бүх өрөөнүүдийг авах (Шүүлт, хуудаслалт хийх боломжтой)
 * @route   GET /api/v1/rooms
 * @access  Public
 */
exports.getRooms = asyncHandler(async (req, res, next) => {
  // Model-ууд req.db обьектоор орж ирж байна
  const { Room, RoomImage, RoomItem } = req.db;

  // Өрөөнүүдийг зураг болон тоног төхөөрөмжийн мэдээлэлтэй хамт авах
  const rooms = await Room.findAll({
    include: [
      {
        model: RoomImage,
        as: "images", 
        attributes: ["image_url"],
      },
      {
        model: RoomItem,
        as: "items", 
        attributes: ["itemName", "quantity"],
      },
    ],
    // Энд нэмэлт шүүлт, эрэмбэлэлт, хуудаслалтын логик орно
    // where: { status: 'ACTIVE' },
  });

  res.status(200).json({
    success: true,
    count: rooms.length,
    data: rooms,
  });
});

exports.getRoom = asyncHandler(async (req, res, next) => {
  const { Room, RoomImage, RoomItem } = req.db;

  const room = await Room.findByPk(req.params.id, {
    include: [
      {
        model: RoomImage,
        as: "images",
        attributes: ["id", "image_url", "room_id"],
      },
      {
        model: RoomItem,
        as: "items",
        attributes: ["id","itemName", "quantity", "room_id"],
      },
    ],
  });

  if (!room) {
    throw new myError(`Өрөө ID: ${req.params.id} олдсонгүй.`, 404);
  }

  res.status(200).json({
    success: true,
    data: room,
  });
});

/**
 * @desc    Шинэ өрөө үүсгэх
 * @route   POST /api/v1/rooms
 * @access  Private (Admin)
 */
exports.createRoom = asyncHandler(async (req, res, next) => {
  const { Room } = req.db;
  // Жич: Өрөөний дугаар давхардаж байгаа эсэхийг шалгах шаардлагатай
  const room = await Room.create(req.body);
  const notificationMessage = `Шинэ өрөө №${room.room_number} (${room.location}) системд бүртгэгдлээ. Багтаамж: ${room.capacity}.`;
  // createGlobalNotification-д db обьектийг дамжуулна
  await createGlobalNotification(req.db, req.user.id, notificationMessage);
  res.status(201).json({
    success: true,
    data: room,
  });
});

/**
 * @desc    Өрөөний мэдээллийг шинэчлэх
 * @route   PUT /api/v1/rooms/:id
 * @access  Private (Admin)
 */
exports.updateRoom = asyncHandler(async (req, res, next) => {
  const { Room } = req.db;

  let room = await Room.findByPk(req.params.id);

  if (!room) {
    throw new myError(`Өрөө ID: ${req.params.id} олдсонгүй.`, 404);
  }

  room = await room.update(req.body);

  res.status(200).json({
    success: true,
    data: room,
  });
});

/**
 * @desc    Өрөөг устгах
 * @route   DELETE /api/v1/rooms/:id
 * @access  Private (Admin)
 */
exports.deleteRoom = asyncHandler(async (req, res, next) => {
  const { Room } = req.db;

  const room = await Room.findByPk(req.params.id);

  if (!room) {
    throw new myError(`Өрөө ID: ${req.params.id} олдсонгүй.`, 404);
  }

  // Холбогдох Orders, RoomImages, RoomItems-ийг устгах логикийг нэмэх шаардлагатай (Cascade Delete)
  await room.destroy();

  res.status(200).json({
    success: true,
    data: {},
  });
});
