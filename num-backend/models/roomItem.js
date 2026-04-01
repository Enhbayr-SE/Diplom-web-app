/* jshint indent: 1 */
module.exports = function (sequelize, DataTypes) {
  const RoomItem = sequelize.define(
    "RoomItem",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      itemName: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      room_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
    },
    {
      tableName: "roomitems",
      timestamps: false,
    }
  );

  // Associations
  RoomItem.associate = function (models) {
    RoomItem.belongsTo(models.Room, {
      foreignKey: "room_id",
      as: "room",
    });
  };

  return RoomItem;
};