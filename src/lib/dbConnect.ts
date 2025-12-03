import mongoose from "mongoose";

type ConnectionObject = {
    isConnected?: number
};

const connection: ConnectionObject = {};

async function dbConnect(): Promise<void> {

    if (connection.isConnected) {
        console.log("Already connected to database");
        return;
    }

    try {

        const db = await mongoose.connect(process.env.MONGODB_URI || "")
        connection.isConnected = db.connections[0].readyState;
        console.log("DB Connected to database");

    } catch (error) {
        console.log("DB Connection Error:", error);
        // Do not exit the process in serverless/production environments
        throw new Error("Database connection failed");
    }
}

export default dbConnect;