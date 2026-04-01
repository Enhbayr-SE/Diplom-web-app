/* jshint indent: 1 */
module.exports = function (sequelize, DataTypes) {
  const Notification = sequelize.define(
    "Notification",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      type: {
        type: DataTypes.ENUM(
          "reservation",
          "approval",
          "rejection",
          "cancellation"
        ),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("seen", "unseen"),
        allowNull: false,
        defaultValue: "unseen",
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      user_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      is_global: {
        type: DataTypes.BOOLEAN, // 💡 Шинэ талбар
        allowNull: false,
        defaultValue: false, // Default-аар хувь хүнд хамаарна
      },
    },
    {
      tableName: "notifications",
      timestamps: false,
    }
  );

  // Associations
  Notification.associate = function (models) {
    Notification.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Notification;
};
