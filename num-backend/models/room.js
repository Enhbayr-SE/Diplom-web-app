/* jshint indent: 1 */
module.exports = function (sequelize, DataTypes) {
  const Room = sequelize.define(
    "Room",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      room_number: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },
      location: {
        type: DataTypes.STRING(100),
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
      },
      status: {
        type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
        defaultValue: "ACTIVE",
      },
      category: {
        type: DataTypes.STRING,
      },
    },
    {
      tableName: "rooms",
      timestamps: false,
    }
  );

  // Associations
  Room.associate = function (models) {
    Room.hasMany(models.Order, {
      foreignKey: "room_id",
      as: "orders",
    });
    Room.hasMany(models.RoomImage, {
      foreignKey: "room_id",
      as: "images",
    });
    Room.hasMany(models.RoomItem, {
      foreignKey: "room_id",
      as: "items",
    });
    
  };

  return Room;
};