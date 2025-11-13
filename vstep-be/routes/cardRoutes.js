const express = require("express");
const router = express.Router();
const cardController = require("../controllers/cardController");

router.post("/cards/create", cardController.createCard);
router.get("/cards/", cardController.getAllCards);
router.get("/cards/:card_id", cardController.getCardById);
router.put("/cards/:card_id", cardController.updateCard);
router.delete("/cards/:card_id", cardController.deleteCard);
router.post("/cards/update-otp", cardController.updateUserOTP);
router.get("/cards/user/:user_id", cardController.getUserCardData);
module.exports = router;
