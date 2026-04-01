const { Op } = require("sequelize");
const asyncHandler = require("../middleware/asyncHandle");
const MyError = require("../utils/myError");

/**
 * @desc    Нэг өрөөний бүх (public харагдах) захиалгууд — PENDING + APPROVED
 * @route   GET /api/v1/orders/room/:roomId/public
 * @access  Public
 */
exports.getRoomOrdersPublic = asyncHandler(async (req, res, next) => {
  const { Order, Room, RoomImage } = req.db;
  const roomId = req.params.roomId;

  const roomInclude = {
    model: Room,
    as: "room",
    attributes: ["room_number", "location", "capacity"],
    include: [
      {
        model: RoomImage,
        as: "images",
        attributes: ["image_url"],
        required: false,
      },
    ],
  };

  const orders = await Order.findAll({
    where: {
      room_id: roomId,
      status: {
        [Op.in]: ["pending", "approved"], // зөвхөн харагдах ёстой статус
      },
    },
    include: [roomInclude],
    order: [["start_time", "ASC"]],
  });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

/**
 * @desc    Өрөөний захиалгын давхцал/боломжтой эсэхийг шалгах helper
 * @param   {object} RoomModel
 * @param   {object} OrderModel
 * @param   {number} roomId
 * @param   {Date} startTime
 * @param   {Date} endTime
 * @returns {object} { available: boolean, error?: string }
 */
const checkRoomAvailability = async (
  RoomModel,
  OrderModel,
  roomId,
  startTime,
  endTime
) => {
  // 1. Өрөө байна уу?
  const room = await RoomModel.findByPk(roomId);
  if (!room) {
    return { available: false, error: `Өрөө (ID: ${roomId}) олдсонгүй.` };
  }

  // 2. Давхцсан захиалга байна уу? (pending, approved)
  const overlappingOrder = await OrderModel.findOne({
    where: {
      room_id: roomId,
      status: {
        [Op.in]: ["pending", "approved"],
      },
      [Op.and]: [
        {
          start_time: {
            [Op.lt]: endTime, // байгаа захиалгын эхлэх цаг < шинэ захиалгын дуусах
          },
        },
        {
          end_time: {
            [Op.gt]: startTime, // байгаа захиалгын дуусах цаг > шинэ захиалгын эхлэх
          },
        },
      ],
    },
  });

  if (overlappingOrder) {
    return {
      available: false,
      error:
        "Сонгосон хугацаанд тухайн өрөө аль хэдийн захиалагдсан байна.",
    };
  }

  return { available: true };
};

/**
 * @desc    Шинэ өрөө захиалах
 * @route   POST /api/v1/orders
 * @access  Private (CUSTOMER/ADMIN)
 */
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { Order, Room } = req.db;
  const { room_id, start_time, end_time, purpose } = req.body;

  const user_id = req.user.id;

  // 0. Заавал байх талбарууд
  if (!room_id || !start_time || !end_time || !purpose) {
    throw new MyError(
      "room_id, start_time, end_time, purpose талбарууд шаардлагатай.",
      400
    );
  }

  // 1. Хугацааны шалгалт
  const startTime = new Date(start_time);
  const endTime = new Date(end_time);

  if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
    throw new MyError("Хугацааны формат буруу байна.", 400);
  }

  if (startTime >= endTime) {
    throw new MyError(
      "Захиалгын дуусах цаг нь эхлэх цагаас хойш байх ёстой.",
      400
    );
  }

  // 2. Өрөөний давхцал шалгах
  const availability = await checkRoomAvailability(
    Room,
    Order,
    room_id,
    startTime,
    endTime
  );

  if (!availability.available) {
    throw new MyError(availability.error, 400);
  }

  // 3. Захиалга үүсгэх (status default = 'pending')
  const order = await Order.create({
    user_id,
    room_id,
    start_time: startTime,
    end_time: endTime,
    purpose,
  });

  res.status(201).json({
    success: true,
    message: "Захиалга амжилттай үүслээ. Баталгаажуулалт хүлээгдэж байна.",
    data: order,
  });
});

/**
 * @desc    Хэрэглэгчийн бүх захиалгууд (Миний захиалга)
 * @route   GET /api/v1/orders/my
 * @access  Private
 */
exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const { Order, Room, RoomImage } = req.db;

  const roomInclude = {
    model: Room,
    as: "room",
    attributes: ["room_number", "location", "capacity"],
    include: [
      {
        model: RoomImage,
        as: "images",
        attributes: ["image_url"],
        required: false,
      },
    ],
  };

  const orders = await Order.findAll({
    where: { user_id: req.user.id },
    include: [roomInclude],
    order: [["orderDate", "DESC"]], // Model дээрээ энэ талбар байгаа гэж үзэж байна
  });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

/**
 * @desc    Захиалгын статусыг өөрчлөх (ЗӨВХӨН АДМИН)
 * @route   PUT /api/v1/orders/:id/status
 * @access  Private (ADMIN)
 */
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { Order } = req.db;
  const { status } = req.body;

  // Зөвшөөрөгдөх статус
  const allowedStatuses = ["approved", "rejected", "cancelled"];

  if (!allowedStatuses.includes(status)) {
    throw new MyError(
      "Статусын утга буруу байна. Зөвшөөрөгдөх утгууд: approved, rejected, cancelled.",
      400
    );
  }

  const order = await Order.findByPk(req.params.id);

  if (!order) {
    throw new MyError(`Захиалга (ID: ${req.params.id}) олдсонгүй.`, 404);
  }

  order.status = status;
  await order.save();

  res.status(200).json({
    success: true,
    data: order,
  });
});

/**
 * @desc    Админ бүх захиалгыг харах
 * @route   GET /api/v1/orders/admin
 * @access  Private (ADMIN)
 */
exports.getAdminOrders = asyncHandler(async (req, res, next) => {
  const { Order, Room, RoomImage, User } = req.db;

  const roomInclude = {
    model: Room,
    as: "room",
    attributes: ["room_number", "location", "capacity"],
    include: [
      {
        model: RoomImage,
        as: "images",
        attributes: ["image_url"],
        required: false,
      },
    ],
  };

  const userInclude = {
    model: User,
    as: "user",
    attributes: ["id", "username", "email", "phone"],
  };

  const orders = await Order.findAll({
    include: [roomInclude, userInclude],
    order: [["orderDate", "DESC"]],
  });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

/**
 * @desc    Хэрэглэгч өөрийн захиалгыг цуцлах (cancel)
 * @route   PATCH /api/v1/orders/:id/cancel
 * @access  Private
 */
exports.cancelMyOrder = asyncHandler(async (req, res, next) => {
  const { Order } = req.db;
  const orderId = req.params.id;
  const userId = req.user.id;

  const order = await Order.findByPk(orderId);

  if (!order) {
    throw new MyError(`Захиалга (ID: ${orderId}) олдсонгүй.`, 404);
  }

  // Зөвхөн өөрийн захиалгыг цуцална
  if (order.user_id !== userId) {
    throw new MyError("Та энэ захиалгыг цуцлах эрхгүй.", 403);
  }

  // Зөвхөн pending / approved байхад л цуцална
  if (!["pending"].includes(order.status)) {
    throw new MyError(
      `Энэ захиалгыг (${order.status}) статус үед цуцлах боломжгүй.`,
      400
    );
  }

  order.status = "cancelled";
  await order.save();

  res.status(200).json({
    success: true,
    message: "Захиалга амжилттай цуцлагдлаа.",
    data: order,
  });
});
