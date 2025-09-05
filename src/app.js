import express from "express"
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

//basic configurations
//1
app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true, limit: "16kb"}));
app.use(express.static("public"));
app.use(cookieParser());
//cors configuration
//2
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials:true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
}))


//import the routes for health check
//3
import healthCheckRouter from "./routes/healthcheck.routes.js";
app.use("/api/v1/healthcheck",healthCheckRouter);


//import auth route
import authRouter from "./routes/auth.routes.js";
app.use("/api/v1/auth",authRouter);


//   route       callback
app.get("/", (req,res) => {
    res.send("Hello World!");
});
//res have many methods to send the response here we are using .send

//http://localhost:8000/instagram 
//if we run this on run browser this function will be called
app.get("/instagram" , (req,res) => {
    res.send("this is an instagram page");
});

export default app;





/* NOTES 

1. 
app.use(express.json({limit: "16kb"}));
This middleware parses incoming requests with JSON payloads. When a client sends JSON data
this line automatically converts the JSON string into a JavaScript object with bodysize limit 16kb

app.use(express.urlencoded({}));
This middleware parses incoming requests with URL-encoded payloads

app.use(express.static("public"));
This middleware serves static files (like HTML, CSS, JavaScript files, and images)
from the specified directory. In this case, it's the public folder.


2.
app.use(cors({...}))
This line adds the cors middleware to your application, which handles all CORS-related headers.

origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173"
It specifies which origins (domains) are allowed to make requests to your API.
process.env.CORS_ORIGIN attempts to read a list of allowed origins from an environment variable. 
Using split(",") it turns the comma-separated string into an array.
If the environment variable isn't set,it defaults to allowing requests only from http://localhost:5173

credentials: true
This tells the browser to include cookies and authentication headers (like Authorization) in the 
cross-origin requests.Without this, the browser would not send these sensitive credentials.

methods: [...]
This explicitly lists the HTTP methods that the server will allow from a cross-origin request

lowedHeaders: [...]
This specifies which HTTP headers are allowed in the cross-origin request


3.
An automated service (or you, via Postman) sends a GET request to your server's address, specifically to the path /api/v1/health-check.
Your main Express instance (app) is the first to see the request , since you defined: app.use("/api/v1/health-check", healthCheckRouter). 
This rule tells it, "For any request that starts with this path, I'm not going to handle it myself. I'll pass it on to the healthCheckRouter."
Actual path can be more the passed one which will be handled by the healthCheckrouter
*/

