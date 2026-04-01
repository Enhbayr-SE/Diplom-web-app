const { Op } = require("sequelize");
const asyncHandler = require("../middleware/asyncHandle");
const MyError = require("../utils/myError");

/**
 * @desc    Одоогийн хэрэглэгчийн бүх мэдэгдлийг авах
 * @route   GET /api/v1/notifications
 * @access  Private
 */
exports.getMyNotifications = asyncHandler(async (req, res, next) => {
  const { Notification } = req.db;

  const notifications = await Notification.findAll({
    where: {
      [Op.or]: [
        { user_id: req.user.id }, // Зөвхөн тухайн хүнд хамаарах
        { is_global: true }, // Бүх нийтэд хамаарах
      ], // Зөвхөн өөрт хамаарахыг авах
    },
    order: [["created_at", "DESC"]],
  });

  const unseenCount = notifications.filter((n) => n.status === "unseen").length;

  res.status(200).json({
    success: true,
    unseenCount: unseenCount,
    count: notifications.length,
    data: notifications,
  });
});

/**
 * @desc    Мэдэгдлийн төлөвийг "seen" болгож шинэчлэх
 * @route   PUT /api/v1/notifications/:id/seen
 * @access  Private
 */
exports.markAsSeen = asyncHandler(async (req, res, next) => {
  const { Notification } = req.db;

  let notification = await Notification.findByPk(req.params.id);

  if (!notification) {
    throw new MyError(`Мэдэгдэл ID: ${req.params.id} олдсонгүй.`, 404);
  }

  // Зөвхөн тухайн хэрэглэгчийн мэдэгдлийг өөрчлөхийг зөвшөөрөх
  if (notification.user_id !== req.user.id) {
    throw new MyError(`Та энэ мэдэгдлийг өөрчлөх эрхгүй.`, 403);
  }

  notification.status = "seen";
  await notification.save();

  res.status(200).json({
    success: true,
    data: notification,
  });
});

exports.markAllNotificationsAsSeen = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { Notification } = req.db;

  if (!userId) {
    throw new MyError("Нэвтэрсэн хэрэглэгч олдсонгүй.", 401);
  }
  const [affectedRows] = await Notification.update(
    { status: "seen" },
    {
      where: {
        user_id: userId, // 💡 Таны Notification Model дээрх Foreign Key-г userId гэж таамаглав
        status: "unseen",
      },
    }
  );
  res.status(200).json({
    success: true,
    message: `Амжилттай: ${affectedRows} ширхэг нотификэйшн seen боллоо.`,
  });
});
