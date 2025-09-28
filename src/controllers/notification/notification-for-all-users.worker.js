import { parentPort } from 'worker_threads';

import { send_notification_to_one_user } from './notification.controller';

function sendNotifications(users, user_notification_data) {

    users.forEach(async (user) => {

        await send_notification_to_one_user(user_notification_data, user.device_token);

    })

    return 'Notifications sent successfully';
}

parentPort.on('message', (data) => {
    const users = data.users
    const user_notification_data = data.user_notification_data
    const result = sendNotifications(users, user_notification_data);

    parentPort.postMessage(result);
});
