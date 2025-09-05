import { User } from "../models/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import jwt from "jsonwebtoken";


export const verifyJWT = asyncHandler(async(req,res,next) => {
    //The optional chaining (?.) prevents an error if req.cookies is undefined.
    //If the cookie isn't found, it checks the Authorization header. It expects the token to be in
    //the format Bearer <token> and removes the "Bearer" prefix to isolate the token string.
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer","");

    if(!token){
        throw new ApiError(401,"unauthorized request");
    }

    try{
        //verify the token using a secret key
        const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id).select(
            "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
        );

        if(!user){
            throw new ApiError(401,"Invalid access token")
        }
        //If the user is found, their data is attached to the request object as req.user
        req.user = user;
        next()  //The request can now proceed.
    }catch(error){
        throw new ApiError(401,"Invalid access token")
    }
})

/*
This code is a JWT (JSON Web Token) authentication middleware

in the try catch block-
jwt.verify(token, process.env.ACESS_TOKEN_SECRET), decode the token.It checks the token's signature
using the secret key stored in the environment variable process.env.ACESS_TOKEN_SECRET.
If the signature doesn't match, or if the token has expired or is invalid for any other reason, it will throw an error.
If verification is successful, decodedToken will contain the payload data that was originally encoded into the token
*/