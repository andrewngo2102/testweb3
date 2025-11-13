const express = require("express");
const router = express.Router();
const {
  processPracticeMaterial,
} = require("../controllers/userUploadTestController");

router.post("/process-material", processPracticeMaterial);

module.exports = router;
