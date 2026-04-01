const asyncHandler = require("../middleware/asyncHandle");
const MyError = require("../utils/myError");
const myError = require("../utils/myError");

// Функц: JWT-тэй Cookie үүсгэж, хариу буцаах
const sendTokenResponse = (user, statusCode, res) => {
  // User model-ийн getJsonWebToken функцээр Token үүсгэх
  const token = user.getJsonWebToken();

  const options = {
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 өдөр
    httpOnly: true,
  };

  // HTTPS ашиглаж байвал secure: true нэмнэ
  // if (process.env.NODE_ENV === 'production') {
  //     options.secure = true;
  // }

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
  });
};

/**
 * @desc    Хэрэглэгч бүртгүүлэх
 * @route   POST /api/v1/users/register
 * @access  Public
 */
exports.register = asyncHandler(async (req, res, next) => {
  const { User } = req.db;
  const { username, email, password, phone, companyName } = req.body;

  // Шинэ хэрэглэгч үүсгэх. User model дээрхи beforeCreate hook нууц үгийг шифрлэнэ.
  const user = await User.create({
    username,
    email,
    password,
    phone,
    companyName,
    // Role-ийг CUSTOMER-ээр автоматаар тохируулах (model-д default: 'CUSTOMER')
  });

  sendTokenResponse(user, 200, res);
});

/**
 * @desc    Хэрэглэгч нэвтрэх (Login)
 * @route   POST /api/v1/users/login
 * @access  Public
 */
exports.login = asyncHandler(async (req, res, next) => {
  const { User } = req.db;
  const { email, password } = req.body;

  // 1. Email, Password байгаа эсэхийг шалгах
  if (!email || !password) {
    throw new myError("И-мэйл болон нууц үг заавал оруулна уу.", 400);
  }

  // 2. Хэрэглэгчийг DB-ээс олох (Password-ийг цуг авах шаардлагатай)
  const user = await User.findOne({
    where: { email },
    attributes: { include: ["password"] }, // Password hash-ийг авах
  });

  if (!user) {
    throw new myError("И-мэйл эсвэл нууц үг буруу байна.", 401);
  }

  // 3. Нууц үгийг шалгах (User model дээрх CheckPass функц)
  const isMatch = await user.CheckPass(password);

  if (!isMatch) {
    throw new myError("И-мэйл эсвэл нууц үг буруу байна.", 401);
  }

  sendTokenResponse(user, 200, res);
});

/**
 * @desc    Одоогийн нэвтэрсэн хэрэглэгчийн мэдээллийг авах
 * @route   GET /api/v1/users/me
 * @access  Private
 */
exports.getMe = asyncHandler(async (req, res, next) => {
  // protect middleware-ээр дамжуулан req.user-т User обьект ирж байгаа
  const user = await req.db.User.findByPk(req.user.id);
  res.status(200).json({
    success: true,
    data: user,
  });
});

/**
 * @desc    Хэрэглэгчийн нууц үгийг шинэчлэх
 * @route   PUT /api/v1/users/updatepassword
 * @access  Private
 */
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const { User } = req.db;

  const user = await User.findByPk(req.user.id, {
    attributes: { include: ["password"] }, // Password hash-ийг авах
  });

  // 1. Одоогийн нууц үгийг шалгах
  if (!user) {
    throw new myError("Хэрэглэгч олдсонгүй.", 404);
  }

  const isMatch = await user.CheckPass(currentPassword);

  if (!isMatch) {
    throw new myError("Одоогийн нууц үг буруу байна.", 401);
  }

  // 2. Нууц үгийг шинэчлэх
  user.password = newPassword;
  await user.save(); // User model дээрх beforeUpdate hook нууц үгийг шифрлэнэ.

  sendTokenResponse(user, 200, res);
});

/**
 * @desc    Хэрэглэгчийн мэдээллийг шинэчлэх
 * @route   PUT /api/v1/users/info
 * @access  Private
 */
exports.updateInfo = asyncHandler(async (req, res, next) => {
  const { username, email, phone, companyName } = req.body;
  const { User } = req.db;
  const user = req.user;
  const userDb = await User.findByPk(user.id);

  if (!userDb) {
    throw new MyError("Хэрэглэгч олдсонгүй.", 404);
  }
  if (username !== undefined) userDb.username = username;
  if (email !== undefined) userDb.email = email;
  if (phone !== undefined) userDb.phone = phone;
  if (companyName !== undefined) userDb.companyName = companyName;

  await userDb.save();
  sendTokenResponse(userDb, 200, res);  
});
