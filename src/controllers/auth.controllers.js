import {User} from "../models/user.model.js";
import {ApiResponse} from "../utils/api-response.js";
import {ApiError} from "../utils/api-error.js";
import {asyncHandler} from "../utils/async-handler.js";
import {forgotPasswordMailgenContent, sendEmail} from "../utils/mail.js";
import {emailVerficationMailgenContent} from "../utils/mail.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const generateAccessAndRefreshTokens = async (userId) => {
    try{
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false}); 
        return {accessToken ,refreshToken};
    } catch(error){
        throw new ApiError(500,
            "Something went Wrong while generating access token",
        );
    }
}

//for register
const registerUser = asyncHandler(async (req,res) => {
    //Extracting User Data
    const {email, username, password, role} = req.body;

    //Checking for Existing Users
    const existedUser = await User.findOne({
        $or: [{username},{email}]
    })
    
    if(existedUser){
        throw new ApiError(409, "user with email or username already eixists",[]);
    }

    //Creating the New User
    const user = await User.create({
        email,
        password,
        username,
        isEmailVerified:false
    })

    // Generating and Storing an Email Verification Token
    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    //saves to the db
    await user.save({validateBeforeSave: false});

    //Sending the Verification Email
    await sendEmail({
        email: user?.email,
        subject: "Please veirfy your email",
        mailgenContent: emailVerficationMailgenContent(
            user.username,
            //constructs a unique verification URL
            `${req.protocol}://${req.get("host")}/api/v1/users/veify-email/${unHashedToken}`
        )
    });

    //checking if user created successfully
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if(!createdUser){
        throw new ApiError(500,"Something went wrong while registering a user")
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                200,
                {user: createdUser},
                "User registered successfully and verification email has been sent on your email",
            ),
    );
});


//for login
const login = asyncHandler(async (req,res) => {
    //Extract Credentials
    const {email,password,username} = req.body;
    
    //if email is emtpy
    if(!email){
        throw new ApiError(400,"email is required")
    }

    //Find the User using the email
    const user =  await User.findOne({email});
    if(!user){
        throw new ApiError(400, "user does not exist");
    }
    
    //Verify the Password (function is written by us in the model)
    const isPasswordValid = await user.isPasswordCorrect(password);

    if(!isPasswordValid){
        throw new ApiError(400,"invalid credentials");
    }

    //Generate Tokens
    const {accessToken, refreshToken}  = await generateAccessAndRefreshTokens(user._id);

    //The code fetches the user's data again but uses .select() to remove sensitive fields
    //like the password and refresh token
    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    //send the token as cookies
    //It defines options for the cookies. httpOnly: true is a crucial security measure
    //that prevents the cookies from being accessed by client-side JavaScript, protecting 
    //against XSS attacks. secure: true ensures the cookies are only sent over HTTPS.
    const options = {
        httpOnly: true,
        secure: true,
    }
    //Send Cookies and JSON Response
    return res
        .status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)
        .json(
            new ApiResponse(
                200,
                {user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User loggedin successfully",
            ),
    );
});


//for logout
const logoutUser = asyncHandler(async(req,res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {   //$set operator to update the user's document in the database
            $set: {
                refreshToken: ""
            },
        },
        {   //new: true: This option ensures that the method returns the updated document,
            //though in this case, the returned value isn't used.
            new: true,
        },
    );

    const options = {
        httpOnly: true,
        secure: true
    };

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken",options)
        .json(new ApiResponse(200, {} , "User logged out"));
});


//for current user
const getCurrentUser = asyncHandler(async(req,res) => {
    return res
        .status(200)
        .json(
            new ApiResponse(200,req.user,"current user fetched successfully")
        );
});


//for verify email
const verifyEmail = asyncHandler(async(req,res) => {
    //extracts the verificationToken from the request URL's parameters. This is the token that was sent to the user's email
    const { verificationToken } = req.params

    if(!verificationToken){
        throw new ApiError(400, "email verification token is missing");
    }

    let hashedToken = crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex")

    const user = await User.findOne({
        emailVerificationToken: hashedToken,
        emailVerificationExpiry: {$gt : Date.now()} 
        // The $gt operator stands for "greater than." This ensures the token has not expired.
    })

    if(!user){
        throw new ApiError(400,"token is invalid or expired")
    }

    user.emailVerificationToken = undefined;
    user.emailVerificationExpiry = undefined;

    user.isEmailVerified = true;
    await user.save({validateBeforeSave: false});

    return res 
        .status(200)
        .json(
            new ApiResponse(200,{isEmailVerified: true}, "email is verified")
        )
});


//for resending Email Verification
const resendEmailVerification = asyncHandler(async(req,res) => {
    const user = await User.findById(req.user._id);

    if(!user){
        throw new ApiError(404, "user does not exist");
    }

    if(!user.isEmailVerified){
        throw new ApiError(409, "email is already verified");
    }

    // Generating and Storing an Email Verification Token
    const {unHashedToken, hashedToken, tokenExpiry} = user.generateTemporaryToken();

    user.emailVerificationToken = hashedToken;
    user.emailVerificationExpiry = tokenExpiry;
    //saves to the db
    await user.save({validateBeforeSave: false});

    //Sending the Verification Email
    await sendEmail({
        email: user?.email,
        subject: "Please veirfy your email",
        mailgenContent: emailVerficationMailgenContent(
            user.username,
            //constructs a unique verification URL
            `${req.protocol}://${req.get("host")}/api/v1/users/veify-email/${unHashedToken}`
        )
    });
 
    return res
        .status(200)
        .json(
            new ApiResponse(200,{},"mail has been sent to your email id")
        )
});


//for accessing the access token using refresh token when access token expires
const refreshAcessToken = asyncHandler(async(req,res) => {
    //fetching the refresh token
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if(!incomingRefreshToken){
        throw new ApiError(401,"unauthorized access");
    }

    try{
        //verifying the referesh token
        const decodedToken = jwt.verify(incomingRefreshToken,process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodedToken?._id);

        if(!user){
            throw new ApiError(401,"invalid refresh token");
        }

        if(incomingRefreshToken !== user?.refershToken){
            throw new ApiError(401,"refresh token is expired");
        }

        const options = {
            httpOnly: true,
            secure: true
        }

        //generate and send the new access and refresh tokens
        const {accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshTokens(user._id);

        user.refreshToken = newRefreshToken;
        await user.save();

        return res
            .status(200)
            .cookie("accessToken",accessToken,options)
            .cookie("refreshToken",refreshTokenToken,options)
            .json(
                new ApiResponse(200,{accessToken,refreshToken: newRefreshToken},"access token refreshed")
            )
    }catch(error){
        throw new ApiError(401,"Invalid refresh token");
    }
});


//for forgot password request
//you click on forgot password you enter your email , after that this function is called and sends a mail
const forgotPasswordRequest = asyncHandler(async(req,res) => {
    const {email} = req.body

    const user = await User.findOne({email})

    if(!user){
        throw new ApiError(404, "user does not exits",[])
    }

    const { unHashedToken, hashedToken, tokenExpiry } = user.generateTemporaryToken();

    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpiry = tokenExpiry

    await user.save({validateBeforeSave: false});

    await sendEmail({
        email: user?.email,
        subject: "Password reset",
        mailgenContent: forgotPasswordMailgenContent(
            user.username,
            //constructs a unique verification URL
            `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`
        ),
    });

    return res
        .status(200)
        .json(
            new ApiResponse(200,{},"password reset mail has been sent")
        )
});


//for reset forgot password 
const resetForgotPassword = asyncHandler(async(req,res) => {
    const {resetToken} = req.params
    const {newPassword} = req.body

    let hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex")

    const user = await User.findOne({
        forgotPasswordToken: hashedToken,
        forgotPasswordExpiry: {$gt: Date.now()}
    })

    if(!user){
        throw new ApiError(489, "token is invalid or expired")
    }

    user.forgotPasswordExpiry = undefined;
    user.forgotPasswordToken = undefined;

    user.password = newPassword;
    await user.save({validateBeforeSave: false});

    return res
        .status(200)
        .json(
            new ApiResponse(200,{},"password reset succesfully")
        )
});


//for changing current password
const changeCurrentPassword = asyncHandler(async(req,res) => {
    const {oldPassword, newPassword} = req.body;
    
    const user = await User.findById(req.user?._id);

    const isPasswordValid = await user.isPasswordCorrect(oldPassword);

    if(!isPasswordValid){
        throw new ApiError(400,"invalid old password")
    }
    
    user.password = newPassword;
    await user.save({validateBeforeSave: false});
    return res
        .status(200)
        .json(
            new ApiResponse(200,{},"password changed sucessfully")
        )
});


export { 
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
};


/*

what is happening (registration)?
This code implements a robust user registration process with email verification

User: This is the Mongoose model for your user collection in the database. It defines the schema 
(the structure of user data) and provides methods to interact with the database

The .save() method in Mongoose is used to persist changes made to a document back to the database

validateBeforeSave: false is used here to tell Mongoose to skip schema validation for this particular save operation.

emailverificationtoken is stored in db as a hashedversion

The response object is used to clear the accessToken and refreshToken cookies from the user's browser
*/