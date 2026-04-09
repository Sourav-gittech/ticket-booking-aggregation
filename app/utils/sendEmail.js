const transporter = require("./../config/mailConfig");

const verificationOTP = require("./mails/verificationOTP");
const userBookings = require("./mails/userBookings");

const sendEmail = async ({ user, otp, data, type }) => {
    try {
        
        let subject, html;

        if (type == "newRegister") {
            subject = "Verification mail";
            html = verificationOTP(user, otp);
        }
        if (type == "bookingHistory") {
            subject = "Booking history";
            html = userBookings(user, data);
        }
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject,
            text: "",
            html
        });

    } catch (err) {
        console.error("Error while sending mail:", err);
    }
}

module.exports = sendEmail;