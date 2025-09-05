import { body } from "express-validator";

//for register a user
const userRegisterValidator = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("email is required")
            .isEmail()
            .withMessage("email is invalid"),

        body("username")
            .trim()
            .notEmpty()
            .withMessage("username is required")
            .isLowercase()
            .withMessage("username must be in lower case")
            .isLength({min:3})
            .withMessage("username must be at least 3 character long"),

        body("password")
            .trim()
            .notEmpty()
            .withMessage("password is required"),

        body("fullname")
            .optional()
            .trim()
            
    ]
}


//this function provides validation rules for login
const userLoginValidator = () => {
    return [
        body("email")
            .optional()
            .isEmail()
            .withMessage("email is invalid"),

        body("password")
            .notEmpty()
            .withMessage("password is required")
    ]
}


//for change current password
const userChangeCurrentPasswordValidator = () => {
    return [
        body("oldPassword")
            .notEmpty()
            .withMessage("old password requierd"),
        
        body("newPassword")
            .notEmpty()
            .withMessage("new password requierd"),
    ]
};


//for forgot password
const userForgotPasswordValidator = () => {
    return [
        body("email")
            .notEmpty()
            .withMessage("email is requierd")
            .isEmail()
            .withMessage("email is invalid"),
    ]
};

//for reset forgot password
const userResetForgotPasswordValidator = () => {
    return [
        body("newPassword")
            .notEmpty()
            .withMessage("password requierd"),
    ]
};


export {
    userRegisterValidator,
    userLoginValidator,
    userChangeCurrentPasswordValidator,
    userForgotPasswordValidator,
    userResetForgotPasswordValidator
};