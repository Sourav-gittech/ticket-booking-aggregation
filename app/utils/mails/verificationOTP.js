module.exports = (user, otp) => {
    return (
        `<p>Dear ${user.name},</p><p>Thank you for signing up with our website. To complete your registration, please verify your email address by entering the following one-time password (OTP)</p>
                <h2 style="text-align: center; background-color: #a61616ff; padding: 10px;">OTP: ${otp}</h2>
                <p>This OTP is valid for 5 minutes. If you didn't request this OTP, please ignore this email.</p>`
    )
}