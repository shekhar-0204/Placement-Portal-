const express = require("express");
const router = express.Router();
const { uploadOffer, getMyOffers, downloadOffer } = require("../controllers/offerController");
const { protect, authorize } = require("../middleware/auth");
const { uploadOffer: multerOffer } = require("../middleware/upload");

// Upload offer letter — placement only
router.post("/", protect, authorize("placement"), multerOffer.single("offerFile"), uploadOffer);

// Get student's own offers
router.get("/my", protect, authorize("student"), getMyOffers);

// Download an offer letter — student (own) or placement/management
router.get("/download/:id", protect, downloadOffer);

module.exports = router;
