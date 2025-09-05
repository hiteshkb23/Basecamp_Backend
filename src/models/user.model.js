import mongoose,{ Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new Schema(
    {
        avatar: {
            type: {
                url: String,
                localPath: String,
            },
            default: {
                url: `https://placehold.co/200x200`,
                localPath: ""
            }
        },

        username: {
            type: String,
            requied: true,
            unique: true,
            lowercase: true,
            trim: true, //remove spaces
            index: true,
        },

        email: {
            type: String,
            requied: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        fullName: {
            type: String,
            trim: true,
        },

        password: {
            type: String,
            required: [true, "password is required"]
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        },

        refreshToken: {
            type: String,
        },

        forgotPasswordToken: {
            type: String,
        },

        forgotPasswordExpiry: {
            type: Date
        },

        emailVerificationToken: {
            type: String
        },

        emailVerificationExpiry: {
            type: Date
        }
    },

    {
        timestamps: true,
        //The timestamps option in Mongoose automatically adds two fields to your schema: createdAt and updatedAt.
        //These fields track when a document was created and when it was last modified, which is useful for logging,
        //auditing, and sorting data.
    },
);

//this is pre-hook 
// hooks automatically run when you perform an action like saving or deleting.
userSchema.pre("save" , async function(next){
    if(!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10) //10 means 10 rounds of hasing algorithm
    next()
});

//attaching methods to it
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password,this.password); //true/false
}

//creating the tokens
userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {   //this is the payload
            _id: this._id,  
            email: this.email,
            username: this.username
        },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
    )
}

//creating the refresh token
userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {  
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
    )
}

//creating temporary tokens using crypto modules
userSchema.methods.generateTemporaryToken = function () {
    const unHashedToken = crypto.randomBytes(20).toString("hex");

    const hashedToken = crypto.createHash("sha256").update(unHashedToken).digest("hex");

    const tokenExpiry = Date.now() + (20*60*1000) //20 min
    return {unHashedToken, hashedToken, tokenExpiry};
};

export const User = mongoose.model("User",userSchema);

/*
User: This is the Mongoose model for your user collection in the database.

what is bcrypt
bcrypt is a password-hashing function designed to securely store passwords. 
It takes a plain-text password and converts it into a complex,
fixed-length string of characters, called a hash. 

how it works
This process is one-way, meaning the original password cannot be retrieved from the hash.
When a user tries to log in, the password they enter is put through the same bcrypt hashing process, 
and the resulting hash is compared to the one stored in the database. If they match, the login is successful.

*/

//methods are usually stored in controller but
//some methods like checking the password should be attached to the shcema

