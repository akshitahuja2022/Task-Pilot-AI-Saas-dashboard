import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing");
    }

    const connection = await mongoose.connect(mongoURI);

    console.log("MongoDB connected successfully!");
    console.log("Database:", connection.connection.name);
    console.log("Host:", connection.connection.host);

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
