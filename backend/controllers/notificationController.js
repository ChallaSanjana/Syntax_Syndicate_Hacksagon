import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { firebaseAdmin } from "../config/firebase.js";
import { sendEmail } from "../utils/emailService.js";
import { io } from "../server.js";

export const sendNotification = async (notificationData) => {
  try {
    const notification = new Notification(notificationData);
    await notification.save();

    await notification.populate("sender", "name profilePicture");

    const recipient = await User.findById(notificationData.recipient);
    if (!recipient) {
      return null;
    }

    io.to(`user_${recipient._id}`).emit("new_notification", notification);

    if (recipient.fcmToken && firebaseAdmin.messaging && firebaseAdmin.apps.length) {
      try {
        await firebaseAdmin.messaging().send({
          notification: {
            title: notificationData.title,
            body: notificationData.message,
          },
          data: {
            type: notificationData.type,
            actionUrl: notificationData.actionUrl || "",
            notificationId: notification._id.toString(),
          },
          token: recipient.fcmToken,
        });
      } catch (fcmError) {
        if (
          fcmError.code === "messaging/invalid-registration-token" ||
          fcmError.code === "messaging/registration-token-not-registered"
        ) {
          recipient.fcmToken = "";
          await recipient.save();
        }
      }
    }

    const emailNotificationTypes = [
      "new_investment",
      "collaboration_request",
      "milestone_achieved",
      "funding_goal_reached",
    ];

    if (emailNotificationTypes.includes(notificationData.type)) {
      await sendEmail({
        to: recipient.email,
        subject: notificationData.title,
        template: "notification",
        data: {
          recipientName: recipient.name,
          title: notificationData.title,
          message: notificationData.message,
          actionUrl: notificationData.actionUrl,
          senderName: notification.sender?.name,
        },
      });
    }

    return notification;
  } catch (error) {
    console.error("Send notification error:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId, userId) => {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { read: true, readAt: new Date() },
    { new: true }
  );
};

export const getUnreadNotificationsCount = async (userId) => {
  try {
    return await Notification.countDocuments({ recipient: userId, read: false });
  } catch (error) {
    return 0;
  }
};
