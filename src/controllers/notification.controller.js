const { Notification } = require('../models');

const NOTIF_LIMIT = 15;

const pruneNotifications = async (userId) => {
  try {
    const count = await Notification.count({ where: { userId } });
    if (count <= NOTIF_LIMIT) return;

    const excess = count - NOTIF_LIMIT;

    const oldest = await Notification.findAll({
      where: { userId, isRead: true },
      order: [['createdAt', 'ASC']],
      limit: excess,
      attributes: ['id'],
    });

    if (oldest.length > 0) {
      await Notification.destroy({ where: { id: oldest.map(n => n.id) } });
      return;
    }

    const oldestUnread = await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'ASC']],
      limit: excess,
      attributes: ['id'],
    });

    await Notification.destroy({ where: { id: oldestUnread.map(n => n.id) } });
  } catch (err) {
    console.error(`pruneNotifications failed for user ${userId}:`, err.message);
  }
};

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [
        ['isRead', 'ASC'],
        ['createdAt', 'DESC'],
      ],
      limit: 10,
    });

    return res.status(200).json({ notifications });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notificación no encontrada.' });
    }

    await notification.update({ isRead: true });

    return res.status(200).json({ message: 'Notificación marcada como leída.' });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { userId: req.user.id, isRead: false } }
    );

    return res.status(200).json({ message: 'Todas las notificaciones marcadas como leídas.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, pruneNotifications };