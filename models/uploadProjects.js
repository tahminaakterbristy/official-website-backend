const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Folder path
const uploadDir = path.join(__dirname, "uploads/projects");

// Folder create যদি না থাকে
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const uploadProject = multer({ storage });

module.exports = uploadProject;
