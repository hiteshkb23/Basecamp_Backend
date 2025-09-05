import { Router } from "express";
import {
    registerUser,
    login,
    logoutUser, 
    getCurrentUser, 
    verifyEmail,
    resendEmailVerification,
    refreshAcessToken,
    forgotPasswordRequest,
    resetForgotPassword,
    changeCurrentPassword
} from "../controllers/auth.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import { 
    userRegisterValidator,
    userLoginValidator,
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator
} from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middelware.js";

const router = Router();

/*(unsecure route)*/
// for register (restfull api ?)
router.route("/register").post(userRegisterValidator(), validate, registerUser);

//for login 
router.route("/login").post(userLoginValidator(), validate, login);

//for verify email     (name of the param in the controller)
router.route("/verify-email/:verificationToken").get(verifyEmail);

//for refresh router
router.route("/refresh-token").post(refreshAcessToken);

//forgot password
router.route("/forgot-password").post(userForgotPasswordValidator(), validate, forgotPasswordRequest);

//resert password
router.route("/reset-password/:resetToken").post(userResetForgotPasswordValidator(), validate, resetForgotPassword);


/*(secure routes)*/
//for logout
router.route("/logout").post(verifyJWT,logoutUser);

//for current user
router.route("/current-user").post(verifyJWT,getCurrentUser);

//for change password
router.route("/change-password").post(verifyJWT,userChangeCurrentPasswordValidator(),validate,changeCurrentPassword);

//for resend email verification
router.route("/resend-email-verification").post(verifyJWT,resendEmailVerification);



export default router;


/*

---for register
The flow of code -

->A client(web browser) sends a POST request with a JSON body to your server's /register route.

->Your Express application's router looks at the request's method (POST) and path (/register)
if it finds a match

->: Express sees that there are three functions to execute in order for this route: userRegisterValidator(), 
validate, and registerUser. It starts with the first one.

->This function isn't the validation itself; it's a factory that provides the validation rules, returns an array
of middleware functions configured by express-validator.These express-validator middleware run. They inspect req.body
for the specified fields (email, username, etc.), apply the rules (is it an email? is it lowercase?), and internally
attach any validation errors to the req object. They do not stop the request on their own. They just collect the results.

->After all these validation rules have run, Express automatically calls next() to move to the next function in the chain.

->validate Middleware is your custom gatekeeper. It's now its turn to execute.

->validationResult is a function from express-validator that looks at the req object and collects all the errors that were
found and attached in the previous step.

->If the user provided perfect data, errors.isEmpty() will be true. Your code then executes return next()
control is passed to the final function: registerUser.

-> If there are any validation errors.The request is stopped here.Your code creates a clean array extractedErrors to format the errors nicely
then your code throws an error and immediately stops the normal execution flow. The registerUser function will never be called.
Express will catch this thrown error and pass it to a dedicated error-handling middleware that will send the 422 error response back to the client.
            
---for login
for login as well we write similar code as register 
we have a valitor to find error and use the same middleware and then the login is called


----for verify email and reset password 
here :verificationToken" is imp because in the controller we have mentioned it so its name should be same

*/