const Sequelize = require("sequelize");

var db = {};

const sequelize = new Sequelize(
  process.env.SEQUELIZE_DATABASE,
  process.env.SEQUELIZE_USER,
  process.env.SEQUELIZE_USER_PASSWORD,
  {
    host: process.env.SEQUELIZE_HOST,
    port: process.env.SEQUELIZE_PORT,
    dialect: process.env.SEQUELIZE_DIALECT,
    define: {
      freezeTableName: true,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 60000,
      idle: 10000,
    },

    operatorAliases: false,
  }
);

// 1. Бүх Model-уудыг дуудах
const models = [
  require("../models/users"), // User model (users хүснэгт)
  require("../models/room"), // Room model (rooms хүснэгт)
  require("../models/order"), // Order model (orders хүснэгт)
  require("../models/roomImage"), // RoomImage model (roomimages хүснэгт)
  require("../models/roomItem"), // RoomItem model (roomitems хүснэгт)
  require("../models/notification"), // Notification model (notifications хүснэгт)
];

// 2. Model тус бүрийг Sequelize-тэй холбох (define)
models.forEach((model) => {
  const seqModel = model(sequelize, Sequelize);
  console.log("==>", seqModel.name);
  db[seqModel.name] = seqModel;
});

// 3. Model-уудын хоорондын харилцааг (Associations) тодорхойлох
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;

module.exports = db;