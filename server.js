const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const morgan = require("morgan");
const connectDB = require("./config/database");

// Import routes
const authRoutes = require("./routes/authRoutes");
const internRoutes = require("./routes/internRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const invitationRoutes = require("./routes/invitationRoutes");
const teamMemberRoutes = require("./routes/teamMemberRoutes");

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Team IQ API",
    version: "1.0.0",
    endpoints: {
      auth: "/api/v1/auth",
      interns: "/api/v1/interns",
      organizations: "/api/v1/organizations",
      invitations: "/api/v1/invitations",
      teamMembers: "/api/v1/team-members",
    },
  });
});

// API v1 Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/interns", internRoutes);
app.use("/api/v1/organizations", organizationRoutes);
app.use("/api/v1/invitations", invitationRoutes);
app.use("/api/v1/team-members", teamMemberRoutes);

// Port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
