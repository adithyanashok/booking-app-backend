import Agenda from 'agenda'
import { MONGO_URL } from './appConfig.js';
import { sendNotification } from '../controllers/notification.controller.js';
const agenda = new Agenda({ db: { address: MONGO_URL, collection: 'scheduledTasks' } });

agenda.define('send notification', async (job) => {
    const { title, body, fcmToken, userId } = job.attrs.data;
    await sendNotification(fcmToken, title, body, userId)
});


const scheduleNotification = async (isoString, title, body, fcmToken, appoId, userId) => {
    const dateTime = new Date(isoString);
    const notifyTime = new Date(dateTime.getTime() - 30 * 60 * 1000);

    await agenda.start();

    await agenda.schedule(notifyTime, 'send notification', {
        title,
        body,
        fcmToken,
        appoId: String(appoId),
        userId
    });
};

export const deleteAgendaJobByDataId = async (appoId) => {
    try {
        await agenda.start();
        const deletedCount = await agenda.cancel({ 'data.appoId': appoId });
        await agenda.stop();
        return deletedCount;
    } catch (error) {
        console.error('Error deleting job:', error);
        await agenda.stop();
        throw error;
    }
}


export default scheduleNotification;