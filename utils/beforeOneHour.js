// Date
export default function isMoreThanOneHourBefore(dbDateTime) {
    const dbDate = new Date(dbDateTime);
    const oneHourBefore = new Date(dbDate.getTime() - 60 * 60 * 1000);
    return new Date() > oneHourBefore;
}