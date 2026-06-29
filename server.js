// const https = require("https");
// const helmet = require("helmet");
// const express = require("express");
// const fs = require("fs");
// const path = require("path");
// const passport = require("passport");
// const cookieSession = require("cookie-session");
// const { Strategy } = require("passport-google-oauth20");

// require("dotenv").config();

// const app = express();

// const PORT = process.env.PORT || 3000;

// // =====================
// // Google OAuth Config
// // =====================

// const OAUTH_OPTIONS = {
//   clientID: process.env.CLIENT_ID,
//   clientSecret: process.env.CLIENT_SECRET,
//   callbackURL: "https://localhost:3000/auth/google/callback",
// };

// // =====================
// // Passport Config
// // =====================

// function verifyCallback(accessToken, refreshToken, profile, done) {
//   console.log("Google Profile:");

//   console.log(profile);

//   return done(null, profile);
// }

// passport.use(new Strategy(OAUTH_OPTIONS, verifyCallback));

// // Save user to session
// passport.serializeUser((user, done) => {
//   done(null, user);
// });

// // Restore user from session
// passport.deserializeUser((id, done) => {
//   done(null, id);
// });

// // =====================
// // Middleware
// // =====================

// app.use(helmet());

// app.use(
//   cookieSession({
//     name: "session",
//     keys: [process.env.COOKIE_KEY_1, process.env.COOKIE_KEY_2],

//     maxAge: 24 * 60 * 60 * 1000,
//   }),
// );

// app.use(passport.initialize());

// app.use(passport.session());

// // =====================
// // Auth Middleware
// // =====================

// function checkIsLoggedIn(req, res, next) {
//   if (!req.user) {
//     return res.status(401).json({
//       error: "Please log in",
//     });
//   }

//   next();
// }

// // =====================
// // Routes
// // =====================

// // Start Google Login

// app.get(
//   "/auth/google",

//   passport.authenticate(
//     "google",

//     {
//       scope: ["profile", "email"],
//     },
//   ),
// );

// // Google Callback

// app.get(
//   "/auth/google/callback",

//   passport.authenticate(
//     "google",

//     {
//       failureRedirect: "/failure",

//       successRedirect: "/",

//       session: true,
//     },
//   ),
// );

// // Logout

// app.get(
//   "/auth/logout",

//   (req, res, next) => {
//     req.logout((err) => {
//       if (err) {
//         return next(err);
//       }

//       res.redirect("/");
//     });
//   },
// );

// // Failure Page

// app.get(
//   "/failure",

//   (req, res) => {
//     res.send("Failed to login");
//   },
// );

// // Home Page

// app.get("/", (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "index.html"));
// });

// // Protected Route

// app.get(
//   "/auth/secret",

//   checkIsLoggedIn,

//   (req, res) => {
//     res.send(`Welcome user ${req.user}`);
//   },
// );

// // =====================
// // HTTPS Server
// // =====================

// const server = https.createServer(
//   {
//     key: fs.readFileSync("key.pem"),

//     cert: fs.readFileSync("cert.pem"),
//   },

//   app,
// );

// server.listen(PORT, () => {
//   console.log(`Server running on https://localhost:${PORT}`);
// });

const https = require("https");
const helmet = require("helmet");
const express = require("express");
const fs = require("fs");
const path = require("path");
const passport = require("passport");
const session = require("express-session");
const { Strategy } = require("passport-google-oauth20");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// =====================
// Google OAuth Config
// =====================
const OAUTH_OPTIONS = {
  clientID: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  callbackURL: "https://localhost:3000/auth/google/callback",
};

// =====================
// Passport Config
// =====================

function verifyCallback(accessToken, refreshToken, profile, done) {
  console.log("Google Profile:", profile);
  return done(null, profile);
}

passport.use(new Strategy(OAUTH_OPTIONS, verifyCallback));

// Store user in session
passport.serializeUser((user, done) => {
  done(null, user);
});

// Restore user from session
passport.deserializeUser((user, done) => {
  done(null, user);
});

// =====================
// Middleware
// =====================

app.use(helmet());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "my_secret_key",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use(passport.initialize());
app.use(passport.session());

// =====================
// Auth Middleware
// =====================

function checkIsLoggedIn(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      error: "Please log in",
    });
  }
  next();
}

// =====================
// Routes
// =====================

// Start Google Login
app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

// Google Callback
app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/failure",
    successRedirect: "/",
  }),
);

// Logout
app.get("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect("/");
  });
});

// Failure page
app.get("/failure", (req, res) => {
  res.send("Failed to login");
});

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Protected route
app.get("/auth/secret", checkIsLoggedIn, (req, res) => {
  res.send(`Welcome user: ${req.user.displayName}`);
});

// =====================
// HTTPS Server
// =====================

const server = https.createServer(
  {
    key: fs.readFileSync("key.pem"),
    cert: fs.readFileSync("cert.pem"),
  },
  app,
);

server.listen(PORT, () => {
  console.log(`Server running on https://localhost:${PORT}`);
});
