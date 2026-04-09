const jwt = require("jsonwebtoken");

const STATUS_CODE = require("../utils/statusCode");

const checkAuth = async (req, res, next) => {
    try {
        const token = req.query?.token || req.params?.token || req.headers['authorization'] || req.headers['x-access-token'];

        if (!token) {
            return res.status(STATUS_CODE.NOT_FOUND).json({
                success: false,
                message: "Token is required"
            })
        }
        else {
            const verifyToken = jwt.verify(token, process.env.JWT_SECRET_KEY);

            if (!verifyToken) {
                return res.status(STATUS_CODE.BAD_GATEWAY).json({
                    success: false,
                    message: "Invalid token"
                })
            }
            else {
                req.user = verifyToken;
                next();
            }
        }
    }
    catch (err) {
        return res.status(STATUS_CODE.BAD_GATEWAY).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = checkAuth;