const https = require("https");
const fs = require("fs");
require("dotenv").config();
const path = require("path");
const passport = require("passport");
const { Strategy } = require("passport-google-oauth20");

const helmet = require("helmet");
const express = require("express");

const PORT = process.env.PORT || 3000;
const config = {
  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET,
};

const OAUTH_OPTIONS = {
  clientID: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  callbackURL: "https://localhost:3000/auth/google/callback",
};

function virfayCallback(accessToken, refreshToken, profile, done) {
  console.log("Google profile  ", profile);
  return done(null, profile);
}

passport.use(new Strategy(OAUTH_OPTIONS, virfayCallback));

const app = express();
app.use(helmet());
app.use(passport.initialize());

function chickIsLogin(req, res, next) {
  const isLogIn = true;

  if (!isLogIn) {
    return res.status(401).json({
      error: "You must log in",
    });
  }

  next();
}

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/failure",
    successRedirect: "/",
    session: false,
  }),
);
app.get("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    res.redirect("/");
  });
});

app.get("/failure", (req, res) => res.send("Failed to log in!"));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/secrit", chickIsLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
const server = https.createServer(
  {
    key: fs.readFileSync("key.pem"),
    cert: fs.readFileSync("cert.pem"),
  },
  app,
);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
