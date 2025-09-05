import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// const healthCheck = async (req,res) => {
//     try{
//         res
//         .status(200)
//         .json(new ApiResponse(200, {message: "server is still running"}));
//     } catch (error) {
//     }
// };


//to make things simpler and  
//to avoid writing try...catch blocks in every single asynchronous route handler.
const healthCheck = asyncHandler(async (req,res) => {
    res
    .status(200)
    .json(new ApiResponse(200, {message:"server is still running"}));
});
export { healthCheck }; 



/*
here
res.status(200): This explicitly sets the HTTP status code of the response to 200 OK,
which is the universal signal for success.

res.json(...): This sends back a JSON object to the client. 
*/