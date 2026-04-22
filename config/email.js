const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "admin@soloheliski.com",
    pass: "ivwi gcuh dhrb sssd",
  },
});

module.exports = transporter;
