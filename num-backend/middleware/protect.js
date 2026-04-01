const jwt = require("jsonwebtoken");
const asyncHandler = require("./asyncHandle"); // asyncHandler-ийг зөв зам руу засав
const MyError = require("../utils/myError"); // Таны MyError-ийг MyError болгон нэрлэв (Кодын жишгээр)

/**
 * @desc    Хэрэглэгч нэвтэрсэн эсэхийг шалгах (JWT Token-оор)
 * Мөн User model-оос хэрэглэгчийн мэдээллийг авч req.user-т нэмнэ.
 * @route   Middleware
 */
exports.protect = asyncHandler(async (req, res, next) => {
    // req.db обьектоос User моделийг авна
    const { User } = req.db; 
    let token;

    // 1. Authorization header-ээс токен авах
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        // Жишээ: 'Bearer eyJhbGciOiJIUzI1Ni...'
        token = req.headers.authorization.split(" ")[1];
    } 
    // Cookie-ээс токен авах (Хэрэв cookie ашиглаж байгаа бол)
    else if (req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        // Токен байхгүй үед
        throw new MyError(
            "Энэ үйлдлийг хийхэд таны эрх хүрэхгүй байна. Та эхлээд логин хийнэ үү.",
            401
        );
    }

    try {
        // 2. Токен шалгах
        const tokenObj = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Токеноос ирсэн ID-аар DB-ээс хэрэглэгчийн мэдээллийг авах
        const user = await User.findByPk(tokenObj.id);

        if (!user) {
            throw new MyError("Хэрэглэгчийн ID алдаатай тул токен хүчингүй байна.", 401);
        }

        // 4. Хэрэглэгчийн мэдээлэл болон role-ийг request-д нэмэх
        req.user = user; // Бүх мэдээллийг Controller-т ашиглахын тулд
        req.userRole = user.role; // authorize middleware-д ашиглахын тулд

        next();

    } catch (err) {
        console.error(err);
        throw new MyError("Токен хүчингүй байна.", 401);
    }
});

/**
 * @desc    Role шалгах (Жишээ: authorize('ADMIN', 'MANAGER'))
 * @route   Middleware
 */
exports.authorize = (...roles) => {
    return (req, res, next) => {
        // req.userRole нь protect функцээс ирж байгаа
        if (!roles.includes(req.userRole)) { 
            throw new MyError(
                "Таны эрх [" + req.userRole + "] энэ үйлдлийг гүйцэтгэхэд хүрэлцэхгүй! (Зөвхөн " + roles.join(", ") + " эрхтэй хэрэглэгч зөвшөөрөгдөнө).",
                403
            );
        }

        next();
    };
};