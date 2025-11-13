// routes/testRoutes.js
const express = require("express");
const testController = require("../controllers/testController");
const { audioUpload } = require("../middlewares/upload");
const router = express.Router();

// CRUD Routes
router.post("/tests", audioUpload.single("audio"), testController.createTest);
// router.post("/tests", testController.createTest); // Create a new test
router.get("/tests", testController.getAllTests); // Get all tests
router.get("/tests/:id", testController.getTestById); // Get a single test by ID
router.put("/tests/:id", testController.updateTest); // Update a test by ID
router.delete("/tests/:id", testController.deleteTest); // Delete a test by ID

module.exports = router;
