module.exports = (user, data) => {

    const rows = data.map(booking => `
        <tr>
            <td>${booking.movie_details.name}</td>
            <td>${booking.theater_details.name}</td>
            <td>${booking.theater_details.location}</td>
            <td>${booking.showTime}</td>
            <td>${booking.ticket}</td>
            <td>${booking.status}</td>
        </tr>
    `).join("");

    return (
        `<p>Dear ${user.name},</p><p>Your booking history is given below</p>
                <h2 style="text-align: center; background-color: #a61616ff; padding: 10px;">Booking details</h2>
                <table style="border: 1px solid black">
                    <thead>
                    <th>Movie name</th>
                    <th>Theater name</th>
                    <th>Theater location</th>
                    <th>Show time</th>
                    <th>Booked ticket</th>
                    <th>Status</th>
                    </thead>
                    <tbody>
                    ${rows}
                    </tbody >
                </table >
    <p>Thank you.</p>`
    )
}