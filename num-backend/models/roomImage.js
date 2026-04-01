/* jshint indent: 1 */
module.exports = function (sequelize, DataTypes) {
  const RoomImage = sequelize.define(
    "RoomImage",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      image_url: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      room_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
    },
    {
      tableName: "roomimages",
      timestamps: false,
    }
  );

  // Associations
  RoomImage.associate = function (models) {
    RoomImage.belongsTo(models.Room, {
      foreignKey: "room_id",
      as: "room",
    });
  };

  return RoomImage;
};