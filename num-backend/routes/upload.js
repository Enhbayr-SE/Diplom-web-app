const express = require("express");
const router = express.Router();
const { uploadFile, cleanOldImages } = require("../controller/upload");
const { protect } = require("../middleware/protect");

router.route("/").post(protect, uploadFile);
router.route("/delete").delete(protect, cleanOldImages); // TODO: Файл устгах
module.exports = router;
