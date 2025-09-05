class ApiResponse{
    constructor(statusCode,data, message = "success"){
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = statusCode < 400;
    }
}

export { ApiResponse };
//we can write export default ...  as well

//here we are designing the structure of the response since
//we have to standardize this