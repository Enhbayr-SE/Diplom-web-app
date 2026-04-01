const express = require("express");
const dotenv = require("dotenv");
var path = require("path");
const fileUpload = require("express-fileupload");
var rfs = require("rotating-file-stream");
const colors = require("colors");
const errorHandler = require("./middleware/error");
var morgan = require("morgan");
const logger = require("./middleware/logger");
const injectDb = require("./middleware/injectDb");
const cors = require("cors");
const cookieParser = require("cookie-parser"); 

// 1. Бүх Router-уудыг оруулж ирэх
const userRoutes = require("./routes/users");
const roomRoutes = require("./routes/rooms");
const orderRoutes = require("./routes/order");
const uploadRoutes = require("./routes/upload");
const roomImageRoutes = require("./routes/roomImages");
const roomItemRoutes = require("./routes/roomItems");
const notificationRoutes = require("./routes/notifications");
const roomImagesRouter = require('./routes/roomImages');



// Аппын тохиргоог process.env рүү ачаалах
dotenv.config({ path: "./config/config.env" });

// 2. Өгөгдлийн сангийн холболт болон Model-уудыг дуудах
const db = require("./config/db-mysql");

const app = express();

var accessLogStream = rfs.createStream("access.log", {
  interval: "1d",
  path: path.join(__dirname, "log"),
});


app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true, 
  })
);
app.use(express.json());
app.use(fileUpload());
app.use(logger);
app.use(cookieParser()); 

app.use(injectDb(db));

app.use(express.static("public"));
app.use(morgan("combined", { stream: accessLogStream }));

// 4. API Router-уудыг холбох
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/roomImages", roomImageRoutes);
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/roomItems", roomItemRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use('/api/v1/rooms/:roomId/roomImages', roomImagesRouter);




// 5. Алдааг баригч middleware
app.use(errorHandler);

// Sequelize-ийг sync хийх (Хүснэгт үүсгэх/шинэчлэх)
db.sequelize
  .sync()
  .then((result) => {
    console.log("✅ Sequelize sync хийгдлээ...");
  })
  .catch((err) => console.log(err));


const server = app.listen(
  process.env.PORT,
  console.log(`Express сэрвэр ${process.env.PORT} порт дээр аслаа... `.rainbow)
);

// Process-ийн алдааг барих
process.on("unhandledRejection", (err, promise) => {
  console.log(`❌ Алдаа гарлаа : ${err.message}`.underline.red.bold);
  server.close(() => {
    process.exit(1);
  });
});