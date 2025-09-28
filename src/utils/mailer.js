import sgMail from '@sendgrid/mail';
import key from "../config/key";
import Logger from './logger';

sgMail.setApiKey(key.SENDGRID_API_KEY);

export const sendEmail = async (data) => {
  try {
    const response = await sgMail.send(data);
    console.log(response, " the response");
    if (response) Logger.info(`Email sent: ${response[0].statusCode} ${response[0].headers.date}`);
  } catch (err) {
    console.log(err, " the error")
    Logger.error(JSON.stringify(err))
  }
}