const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/materialsUserDoneController");
// const upload = require("../middlewares/speakingMaterials");

router.post("/material-user-done", ctrl.submitMaterial);
router.get("/material-user-done/:id", ctrl.getOne);

module.exports = router;
