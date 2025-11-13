const express = require("express");
const practiceMaterialController = require("../controllers/practiceMaterialController");
const upload = require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post(
  "/practice-materials/submit",
  upload.fields([
    { name: "listening_files", maxCount: 3 },
    { name: "speaking_files", maxCount: 3 },
  ]),
  practiceMaterialController.submitPracticeMaterial
);

router.get(
  "/practice-materials",
  practiceMaterialController.loadPracticeMaterials
);

router.get(
  "/practice-materials/load-for-user",
  practiceMaterialController.loadPracticeMaterialForUser
);

router.get(
  "/practice-materials/:material_id",
  practiceMaterialController.loadPracticeMaterialById
);

module.exports = router;
