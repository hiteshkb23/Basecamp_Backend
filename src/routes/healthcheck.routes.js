import { Router } from "express";
import { healthCheck } from "../controllers/healthcheck.controllers.js";

const router = Router();

router.route("/").get(healthCheck)

export default router;

//with export set to default while importing we can change its name

/*
here
This creates a new Express router
This is the key line. It says: "When a GET request comes to the root path (/) of this router,
execute the healthCheck function from the controller."

here "/" means corresponding to the full path, we can have more routes with different function attached
ex if the full path is /api/v1/healthcheck/insta , in app.js everything before insta will assign this r
request to the this router and here we can have another router like 
router.route("/insta") which will call the function

here
An instance of express() is your entire application, while an instance of express.Router() is a pluggable,
modular subsection of that application used just for organizing routes.
*/
