import mongoose from "mongoose"

//this is a synchronouse and simple way to connect
// mongoose.connect(process.env.MONGO_URI);

const connectDB = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");
    } catch(error){
        console.error("MongoDB connection error",error);
        process.exit(1);
    }
};

export default connectDB;

//here all database logic is kept in one file making it easy to manage and modify