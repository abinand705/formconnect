require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const submitRoutes = require("./routes/submit");
const submissionRoutes = require("./routes/submissions");
const analyticsRoutes = require("./routes/analytics");

const app = express();

app.set("trust proxy", 1);
const allowedOrigins = [
  "https://formconnect.vercel.app",
  "https://abinandes.vercel.app",
  "https://abinand.netlify.app",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:4173",
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",").map(o => o.trim()) : [])
];

const corsOptionsDelegate = (req, callback) => {
  let corsOptions;
  // Public submission endpoint accepts submissions from any website using their API key
  if (req.path.startsWith("/api/submit") || req.url.startsWith("/api/submit")) {
    corsOptions = { origin: true };
  } else {
    corsOptions = {
      origin: (origin, cb) => {
        if (!origin || allowedOrigins.includes(origin)) {
          cb(null, true);
        } else {
          cb(null, false);
        }
      }
    };
  }
  callback(null, corsOptions);
};

app.use(cors(corsOptionsDelegate));
app.use(express.json());

// Fast server health check endpoint (public, unauthenticated)
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "FormConnect API",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/submit", submitRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/stats", require("./routes/stats"));

// Mobile Application Download Endpoint
app.get("/api/download/app", (req, res) => {
  const candidatePaths = [
    path.resolve(__dirname, "../dashboard/public/formconnect.apk"),
    path.resolve(__dirname, "../application/build/app/outputs/flutter-apk/app-release.apk"),
    path.resolve(__dirname, "../application/build/app/outputs/flutter-apk/app-debug.apk")
  ];

  for (const filePath of candidatePaths) {
    if (fs.existsSync(filePath)) {
      return res.download(filePath, "FormConnect.apk");
    }
  }

  res.status(404).json({ error: "Mobile application package not found." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT} (0.0.0.0)`);
});
