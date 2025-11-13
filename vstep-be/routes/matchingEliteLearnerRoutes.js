const express = require("express");
const router = express.Router();
const matchingEliteLearnerController = require("../controllers/matchingEliteLearnerController");

router.post("/matching/:user_id", matchingEliteLearnerController.autoMatch);
router.get("/match/:user_id", matchingEliteLearnerController.getMatchesByUser);

module.exports = router;
