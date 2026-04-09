module.exports = (user, data) => {
    return (
        `<p>Dear ${user.name},</p><p>Your booking history is given below</p>
                <h2 style="text-align: center; background-color: #a61616ff; padding: 10px;">${data}</h2>
                <p>Thank you.</p>`
    )
}