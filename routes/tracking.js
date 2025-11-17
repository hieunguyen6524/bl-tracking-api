const express = require("express");
const router = express.Router();
const trackingController = require("../controller/trackingController");

router.get("/:billOfLading", trackingController.trackBillOfLading);

router.post("/", trackingController.trackBillOfLadingPost);

module.exports = router;
