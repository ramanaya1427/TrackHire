import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config({ quiet: true });
export function connect() {
  return mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/trackhire",
    { serverSelectionTimeoutMS: 5000, bufferCommands: false },
  );
}
