const express = require("express");
const router = express.Router();
const userWritingController = require("../controllers/userWritingController");

router.get("/user-writing/", userWritingController.getAll);
router.get("/user-writing/random-topic", userWritingController.getRandomTopic);
router.post("/user-writing/save", userWritingController.saveUserWriting);
router.get(
  "/user-writing/:userId",
  userWritingController.getUserWritingByUserId
);
  
module.exports = router;
