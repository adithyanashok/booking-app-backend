import express from 'express';
import { PORT, NODE_ENV, SESSION_SEC, MONGO_URL } from './config/appConfig.js'
import errorMiddleware from './middlewares/error.middleware.js';
import mongoDBConnection from './database/database.js';
import MongoStore from 'connect-mongo';
import authRouter from './routes/auth.route.js';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import serviceRouter from './routes/service.route.js';
import userRouter from './routes/user.routes.js';
import staffRouter from './routes/staff.route.js';
import workingHoursRouter from './routes/workingHours.routes.js';
import appoinmentRouter from './routes/appoinment.routes.js';
import notificationRouter from './routes/notification.routes.js';
import Agenda from 'agenda';

const app = express();
app.use(express.json());
app.use(session({
    secret: SESSION_SEC,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 * 14
    },
    store: MongoStore.create({
        mongoUrl: MONGO_URL,
        collectionName: 'sessions',
        ttl: 14 * 24 * 60 * 60,
    }),
}));


app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());


app.use("/api/v1/auth", authRouter);
app.use("/api/v1/service", serviceRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/staff", staffRouter);
app.use("/api/v1/date", workingHoursRouter);
app.use("/api/v1/appoinment", appoinmentRouter);
app.use("/api/v1/notification", notificationRouter);

app.use(errorMiddleware)

app.listen(PORT, '0.0.0.0', async () => {
    console.log(`Server is running on port ${NODE_ENV} ${PORT}`);
    await mongoDBConnection();
});