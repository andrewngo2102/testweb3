const express = require("express");
const router = express.Router();
const writingTopicController = require("../controllers/writingTopicController");

router.get("/writing-topic/", writingTopicController.getAll);
router.get("/writing-topic/random", writingTopicController.getRandom);
router.get("/writing-topic/:id", writingTopicController.getById);
router.post("/writing-topic/", writingTopicController.create);
router.put("/writing-topic/:id", writingTopicController.update);
router.delete("/writing-topic/:id", writingTopicController.delete);

module.exports = router;
