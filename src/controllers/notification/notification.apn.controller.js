import apn from "apn"
import fs from "fs";
import Logger from "../../utils/logger";
import path from "path";

// const apn = require('apn');

const apnProvider = new apn.Provider({
  token: {
    key: path.resolve(__dirname + "/notification.p8"),
    keyId: "QGQV2FHBY3",
    teamId: "2H6F6Q7NSS"
  },
  production: false // Set to true for production environment
});	  

export const apple_notification = async (data) => {
  const notification = new apn.Notification({
    alert: {
      title: data.title,
      body: data.message
    },
    sound: 'notifsound.wav',
    topic: 'app.findchow.merchant',
  });
  const device_tokens = data.device_token
  try {
    const results = await Promise.all(
      device_tokens.map((token) => apnProvider.send(notification, token))
    );

    results.forEach(result => {
      if (result.failed.length > 0) {
        Logger.error(`${JSON.stringify(result.failed)}`)
      }
      if (result.sent.length > 0) {
        Logger.error(`${JSON.stringify(result.failed)}`);
      }
    });
  } catch (err) {
    Logger.error(`Error sending notifications: ${JSON.stringify(err)}`)
  }
}

