require("dotenv").config();
const express = require("express");
const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const path = require("path");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'careerbridge-secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    })
}));

app.use(express.static(path.join(__dirname, "public")));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/careers", require("./routes/careerRoutes"));
app.use("/api/opportunities", require("./routes/opportunityRoutes"));
app.use("/api/progress", require("./routes/progressRoutes"));
app.use("/api/resume", require("./routes/resumeRoutes"));

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.use((req, res) => res.status(404).json({ message: "Route not found." }));

connectDB().then(() => {
  app.listen(PORT, () => console.log(`CareerBridge running at http://localhost:${PORT}`));
});
