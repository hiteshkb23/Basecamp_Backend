import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js"
dotenv.config({
    //if we restructure our project it will help use later on
    path: "./.env",
})

const port = process.env.PORT || 3000;

// app.listen(port , () => {
//     console.log(`listening of port http://localhost:${port}`);
// });
//here we are just listening to the port

//we want our application to listen to the port only when we are connected to mongodb 

connectDB()
    .then(() => {
        app.listen(port , () => {
            console.log(`listening of port http://localhost:${port}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection error",err);
        process.exit(1);
    })







///to make the index more readeble and and make it large with express code 
//we have a separate app file for express code