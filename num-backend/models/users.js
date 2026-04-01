/* jshint indent: 1 */
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

module.exports = function (sequelize, DataTypes) {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      username: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
      },
      phone: {
        type: DataTypes.STRING(15),
      },
      role: {
        type: DataTypes.ENUM("ADMIN", "CUSTOMER"),
        allowNull: false,
        defaultValue: "CUSTOMER",
      },
      companyName: {
        type: DataTypes.STRING(80),
      },
      regDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      // Password reset
      resetPasswordToken: {
        type: DataTypes.STRING,
      },
      resetPasswordExpire: {
        type: DataTypes.DATE,
      },
    },
    {
      tableName: "users",
      timestamps: false, // RegDate-ийг ашиглаж байгаа тул created_at/updated_at-ийг хааж болно
    }
  );

  // Associations
  User.associate = function (models) {
    User.hasMany(models.Order, {
      foreignKey: "user_id",
      as: "orders",
    });
    User.hasMany(models.Notification, {
      foreignKey: "user_id",
      as: "notifications",
    });
  };

  // Хадгалахаас өмнө password шифрлэх
  User.beforeCreate(async (user) => {
    if (user.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
  });

  User.beforeUpdate(async (user) => {
    if (user.changed("password")) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    }
  });

  // JWT үүсгэх
  User.prototype.getJsonWebToken = function () {
    const token = jwt.sign(
      {
        id: this.id,
        email: this.email,
        role: this.role, // role-ийг нэмэх нь чухал
        type: "user",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );
    return token;
  };

  // Нууц үг шалгах
  User.prototype.CheckPass = async function (pass) {
    return await bcrypt.compare(pass, this.password);
  };

  // Password reset token үүсгэх
  User.prototype.generatePasswordChangeToken = function () {
    const resetToken = crypto.randomBytes(20).toString("hex");

    this.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    return resetToken;
  };

  return User;
};