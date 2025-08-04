import mongoose from "mongoose"
import { MONGO_URL } from "../config/appConfig.js"


const mongoDBConnection = async () => {
    mongoose.connect(MONGO_URL).then(() => {
        console.log("DATABASE CONNECTED");
    }).catch((error) => {
        console.log(error);

    })
}

export default mongoDBConnection;