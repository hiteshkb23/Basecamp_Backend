class ApiError extends Error {
    constructor(
        statusCode,
        message = "Something went wrong",
        errors = [],
        stack = ""
    ){
        super(message);
        this.statusCode = statusCode;
        this.data = null;
        this.message = message;
        this.success = false;
        this.errors = errors;

        if(stack){
            this.stack = stack;
        } else {
            Error.captureStackTrace(this,this.constructor);
        }
    }
}

export { ApiError };


//here also like response we have standardize the error but we 
//have error class built-in node.js which we can use 

//we have array of error so that if any error comes up we keep on 
//pushing it into this

//stack contain a string which represents the stack trace of the error
//A stack trace is a list of the function calls that were active at 
// the time the error occurred, helping developers trace the error's origin.
//If a stack trace is provided in the constructor, it's used; otherwise,
//Error.captureStackTrace is called to generate one automatically.