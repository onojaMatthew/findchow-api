import { User } from '../../controllers/users/users.schema';
import { Expo } from 'expo-server-sdk';
import { Worker } from 'worker_threads';
import { error, success } from '../../config/response';
import { paginated_data, pagination } from '../../middleware/pagination';
import { admin } from '../../utils/firebase';
import Logger from '../../utils/logger';
import { Notification } from './notification.schema';
import { createMessage, createTopic } from '../../controllers/messaging/messaging.controller';
import { getAllUserTokens, getUserTokensAndIds } from '../../controllers/users/users.controller';
import { convertPayload } from '../../utils/util';

const db = admin.firestore();

export const send_notification_for_order = async (data) => {
  try {
    const message = {
      notification: {
        title: data.title,
        body: data.message,
      },
      data: {
        id: JSON.stringify(data.order && data.notification_id),
        order_id: JSON.stringify(data.order._id),
        type: "push-notification"
      },
      tokens: data.device_token, 
    }
    save_notification(data);
    admin.messaging().sendEachForMulticast(message)
      .then((response) => {
        console.log(response)
        Logger.info(`NOTIFICATION INFO LOG: ${JSON.stringify(response)}`)
      })
      .catch((error) => {
        Logger.error('Error sending multicast message:', error);
      });
  } catch (err) {
    Logger.error(`NOTIFICATION ERROR LOG: ${JSON.stringify(err)}`);
  }
}

export const send_notification_to_one_user = async (data, user_device_token_list) => {
  const { title, message, additional_info } = data
  try {
    const notification_message = {
      notification: {
        title: title,
        body: message,
      },
      data: {
        additional_info: JSON.stringify(additional_info),
        type: "push-notification"
      },
      tokens: user_device_token_list,
    }
    save_notification(data);
    admin.messaging().sendEachForMulticast(notification_message)
      .then((response) => {
        Logger.info(`NOTIFICATION INFO LOG: ${JSON.stringify(response)}`)
        return { status: "SUCCESS", info: JSON.stringify(JSON.stringify(response)) }

      })
      .catch((error) => {
        Logger.error('Error sending multicast message:', error);
        return { status: "ERROR", info: JSON.stringify(error) }
      });
  } catch (err) {
    Logger.error(`NOTIFICATION ERROR LOG: ${JSON.stringify(err)}`);
    return { status: "ERROR", info: JSON.stringify(err) }
  }
}

export const expoNotification = async (data) => {
  try {
    let expo = new Expo({
      useFcmV1: true
    });
    let messages = [];
    for (let pushToken of data.device_token) {
      if (!Expo.isExpoPushToken(pushToken)) {
        console.error(`Push token ${pushToken} is not a valid Expo push token`);
        continue;
      }
      messages.push({
        to: pushToken,
        sound: 'default',
        body: data.message,
        data: {
          score: '850',
          time: '2:45',
          id: JSON.stringify(data.order && data.notification_id),
          order_id: JSON.stringify(data.order._id),
          type: "push-notification"
        },
      })
    }
    let chunks = expo.chunkPushNotifications(messages);
    let tickets = [];
    for (let chunk of chunks) {
      try {
        let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
        tickets.push(...ticketChunk);
      } catch (error) {
        console.error(error);
      }
    }
  } catch (err) {
    console.log(err)
  }
}

export const subscribe_to_messaging = async (req, res) => {
  try {
    const { tokens, topic } = req.body;
    // if token is empty or doesn't exist, it means notification is for all users
    // if there is a token we subscribe only the user which token were provided

    let concernedTokens;

    if (!tokens.length) {
      const userAndDeviceTokens = await getAllUserTokens();
      concernedTokens = userAndDeviceTokens.allTokens;
    } else {
      concernedTokens = tokens;
    }

    const response = await admin
      .messaging()
      .subscribeToTopic(concernedTokens, topic);

    if (response && response.successCount <= 0)
      return res
        .status(400)
        .json(error(response.errors[0].error.message, res.statusCode));

    createTopic(req.body);

    return res.json(
      success("Success", { message: "Request succeeded" }, res.statusCode)
    );
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res
      .status(500)
      .json(error("Request failed. Please contact support", res.statusCode));
  }
};

export const send_message_to_topic = async (req, res) => {
  try {
    const { title, topic, image, icon, location, expiryDate, promo_code } = req.body;
    let users_tokens;
    if (location) {
      users_tokens = users_tokens = await User.find({}).select({ device_token: 1, _id: 1 });
      // await User.find({ "address.city": location.toLowerCase()}).select({ device_token: 1, _id: 1 })
    } else {
      users_tokens = await User.find({}).select({ device_token: 1, _id: 1 });
    }

    const deviceTokens = users_tokens && users_tokens.filter(token => token.device_token.length > 0)
      .map(t => t.device_token);
    const ids = users_tokens && users_tokens.map(token => token._id);
    const allTokens = deviceTokens.flat();
    const resp = await admin.messaging().subscribeToTopic(allTokens, topic);
    if (resp && resp.successCount > 0) {
      await createTopic({ title, topic, image, icon });
      const newMessage = await createMessage({ 
        title, 
        topic, 
        image, 
        icon, 
        location,
        expiryDate,
        promo_code,
        body: req.body.message,
        receivers: ids && ids
      });
      
      const message = {
        notification: {
          title: title,
          body: req.body.message,
        },
        data: {
          title: title || "", 
          topic: topic || "", 
          image: image || "", 
          icon: icon || "", 
          location: location || "",
          expiryDate: expiryDate || "",
          promo_code: promo_code || "",
          message: req.body.message,
          type: "in-app-message",
          message_id: JSON.stringify(newMessage.data._id),
        },
        topic
      };
  
      const response = await admin.messaging().send(message);
      return res.json(success("Success", response, res.statusCode));
    }
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
};

export const send_message_through_Portal = async (req, res) => {
  try {
    const { title, topic, image, icon, tokens, message } = req.body;

    let allUserToken, associatedUsers;

    if (!tokens.length) {
      const userAndDeviceTokens = await getAllUserTokens();

      allUserToken = userAndDeviceTokens.allTokens;

      associatedUsers = userAndDeviceTokens.userWithToken;
    } else {
      concernedTokens = tokens;
    }

    const concernedTokens = !tokens.length
      ? extractDeviceTokens(allUserToken)
      : tokens;

    if (!concernedTokens.length)
      return res.status(404).json(error("Token list is empty", res.statusCode));

    const notificationPayload = {
      notification: {
        title: title,
        body: message,
      },
      data: {
        title: title,
        message: message,
        image: image || "",
        topic: topic || "",
        icon: icon || "",
      },
      tokens: concernedTokens,
    };

    const response = await admin
      .messaging()
      .sendEachForMulticast(notificationPayload);

    let successfulTokens = [];

    response.responses.forEach((res, index) => {
      if (res.success) {
        successfulTokens.push(concernedTokens[index]);
      }
    });

    if (!tokens.length) {
      const concernedSuccessEmail = associatedUsers.filter((user) =>
        successfulTokens.some((token) => user.device_token.includes(token))
      );
      // console.log(concernedSuccessEmail);
    }

    const successResponse = `${response.successCount} devices got the message. ${response.failureCount} registered devices was not found`;

    Logger.info(JSON.stringify(response));

    return res.json(success("Success", successResponse, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return { error: "Failed to send send message" };
  }
};

const extractDeviceTokens = (data) => {
  const deviceTokens = new Set();

  data.forEach((token) => {
    deviceTokens.add(token);
  });

  return Array.from(deviceTokens);
};

export const save_notification = async (data) => {
  try {
    let notification = new Notification(data);
    notification = await notification.save();
  } catch (err) {
    Logger.log("error", JSON.stringify(err));
  }
}

export const notification_list = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const notification_list = await Notification.find({ "receiver.user_id": req.query.merchant_id }).sort({ createdAt: -1 });
    const pageCount = page ? parseInt(page) : 1;
    const pageLimit = limit ? parseInt(limit) : 20;
    const result = paginated_data(notification_list, pageCount, pageLimit);
    return res.json(success("Success", notification_list, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Error occured: ${err.message}`, res.statusCode));
  }
}

export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.query.id);
    return res.json(success("Success", notification, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err))
    return res.status(500).json(error(`Error occured: ${err.message}`, res.statusCode));
  }
}

export const update_status = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(req.query.id, { $set: { status: "opened" }}, { new: true });
    if (!notification)  return res.status(404).json(error("Record not found", res.statusCode));
    return res.json(success("Success", notification, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err))
    return res.status(500).json(error(`Some thing went wrong. Please contact support for assistance.`, res.statusCode));
  }
}


export const notify_one_user = async (req, res) => {
  try {
    const { title, message, additional_info } = req.body;

    const user_notification_data = { title, message, additional_info }

    const user = await User.findById({ _id: req.query.user_id });

    if (!user) return res.status(404).json(error("User does not exist", res.statusCode));

    const feedback = await send_notification_to_one_user(user_notification_data, user.device_token);

    if (feedback.status === "SUCCESS") {
      return res.json(success("Success", feedback.info, res.statusCode));
    } else {
      return res.status(500).json(error(`Notification couldn't be sent. Info : ${feedback.info}`, res.statusCode))
    }

  } catch (err) {
    Logger.error(JSON.stringify(err))
    return res.status(500).json(error(`Some thing went wrong. Please contact support for assistance.`, res.statusCode));
  }
}

export const notify_all_user = async (req, res) => {
  try {
    const { title, message, additional_info } = req.body;

    const user_notification_data = { title, message, additional_info }

    const users = await User.find({});;

    if (!users) return res.status(404).json(error("Empty user list fetched", res.statusCode));

    const worker = new Worker('./notification-for-all-users.worker.ts');

    worker.postMessage({ users, user_notification_data });


    worker.on('message', (result) => {
      Logger.info("Push notification sent successfully")
      // return res.json(success("Success", "Push notification sent successfully", res.statusCode));
    });

    worker.on('error', (error) => {
      Logger.error(JSON.stringify(error))
      // return res.status(500).json({ errorMessage: `Some thing went wrong. Please contact support for assistance.`, statusCode: res.statusCode });
    });

    worker.on('exit', (code) => {
      if (code !== 0) {
        Logger.error(JSON.stringify(error))
        // return res.status(500).json({ errorMessage: `Some thing went wrong. Please contact support for assistance. errorCode ${code}`, statusCode: res.statusCode });
      }
    });

    return res.json(success("Success", "Push notification ongoing", res.statusCode));

  } catch (err) {
    Logger.error(JSON.stringify(err))
    return res.status(500).json(error(`Some thing went wrong. Please contact support for assistance.`, res.statusCode));
  }
}

export const socket_notification_list = async (data) => {
  try {
    const notification_list = await Notification.find({ "receiver.user_id": data.merchant_id }).sort({ createdAt: -1 });
    return { data: notification_list };
  } catch (err) {
    return { error: `Error occured: ${err.message}`};
  }
}

export const update_status_by_orderId = async (req, res) => {
  try {
    const { id } = req.query;
    const notification = await Notification.findOne({ order_id: id });

    if (!notification)
      return res
        .status(400)
        .json(error("Notification record not found", res.statusCode));

    const updatedNotification = await Notification.findByIdAndUpdate(
      notification._id,
      { $set: { status: "opened" } },
      { new: true }
    );
    return res.json(success("Success", updatedNotification, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
};


export const emailInputNotification = async (req, res) => {
  try {
    let users = await User.find({ email: { $in: req.body.emails }}).select("device_token");
    let device_tokens;
    if (users.length > 0) {
      device_tokens = users.map(user => user.device_token);
    }

    const formattedTokens = device_tokens && device_tokens.length > 0 && device_tokens.flat();
    const message = {
      notification: {
        title: req.body.title,
        body: req.body.message,
      },
      tokens: formattedTokens, 
    }
  
    admin.messaging().sendEachForMulticast(message)
      .then((response) => {
        Logger.info(`NOTIFICATION INFO LOG: ${JSON.stringify(response)}`)
        return res.json(success("Success", {}, res.statusCode))
      })
      .catch((error) => {
        Logger.error('Error sending multicast message:', error);
      });
  } catch (err) {
    return res.status(500).json(error(`Some thing went wrong. Please contact support for assistance.`, res.statusCode));
  }
}