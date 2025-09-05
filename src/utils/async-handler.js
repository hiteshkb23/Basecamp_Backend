const asyncHandler = (requestHandler) => {
    return (req,res,next) => {
        Promise
        .resolve(requestHandler(req,res,next))
        .catch((err) => next(err))
    };
};

export { asyncHandler };

//In JavaScript, you can call a function with more arguments than it has declared parameters. 
//The extra arguments are simply ignored by the function.

//asyncHandler is a higher-order function
//It acts like a wrapper or a "bodyguard" for your async controllers. 
//Its only job is to run your code and catch any errors that happen,
//then pass them to Express's error handler using next().