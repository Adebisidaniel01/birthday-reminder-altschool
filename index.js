const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const nodemailer = require("nodemailer");
const cron = require("node-cron");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const DB_FILE = "users.json";

/* ---------- helper functions ---------- */

function readUsers() {
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function saveUsers(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

/* ---------- routes ---------- */

app.post("/add-user", (req, res) => {
  const { username, email, dob } = req.body;

  const users = readUsers();

  // ensure unique email
  if (users.find(u => u.email === email)) {
    return res.send("Email already exists");
  }

  users.push({ username, email, dob });
  saveUsers(users);

  res.send("User saved successfully");
});

/* ---------- email setup ---------- */

/*
TODO:
- create a Gmail account
- enable App Password
- replace values below
*/
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "YOUR_EMAIL@gmail.com",
    pass: "YOUR_APP_PASSWORD"
  }
});

/* ---------- cron job ---------- */

/*
Runs every day at 7am
Checks whose birthday is today
*/
cron.schedule("0 7 * * *", () => {
  const today = new Date();
  const users = readUsers();

  users.forEach(user => {
    const dob = new Date(user.dob);

    if (
      dob.getDate() === today.getDate() &&
      dob.getMonth() === today.getMonth()
    ) {
      // TODO: customize email message if you want
      transporter.sendMail({
        from: "YOUR_EMAIL@gmail.com",
        to: user.email,
        subject: "Happy Birthday!",
        text: `Happy Birthday ${user.username}! Wishing you a great year ahead.`
      });
    }
  });
});

/* ---------- server ---------- */

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
