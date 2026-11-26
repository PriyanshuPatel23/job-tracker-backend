const { registerUser, userlogin } = require("../services/userService")

const register = async (req, res, next) => {
    try {
        const response = await registerUser(req.body);
        console.log(req.body, "body from request")
        return res.status(201).json({
            success: true,
            data: response,
            error: {},
            message: "User Created Successfully"
        })
    } catch (error) {
        next(error);
    }
}

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const response = await userlogin(email, password);
        return res.status(200).json({
            success: true,
            data: response,
            error: {},
            message: "Login Successful"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login
}