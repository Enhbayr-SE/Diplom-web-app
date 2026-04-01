exports.createGlobalNotification = async (db, userId, message, type = 'global_announcement') => {
    try {
        const { Notification } = db;

        if (!Notification) {
            console.error("Sequelize Notification Model is not available in db object.");
            return;
        }

        const notification = await Notification.create({
            type: type,
            message: message,
            is_global: true, // Глобал мэдэгдэл
            status: 'unseen',
            user_id: userId, // Глобал тул user_id-г NULL-ээр тохируулна.
        });

        console.log(`Global Notification (ID: ${notification.id}) created successfully.`);
        return notification;

    } catch (error) {
        console.error("Error creating global notification:", error);
    }
};