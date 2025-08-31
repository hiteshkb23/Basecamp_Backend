//
import dotenv from "dotenv"

//if we restructure our project it will help use later on
dotenv.config({
    path: "./.env",
})
//we can use env content
let myusername = process.env.user;
let db = process.env.database;
console.log("starting new project");
console.log("new line added");
console.log(myusername);
console.log(db);