const express = require("express");
const router = express.Router();

const {
  addToWishlist,
  removeFromWishlist,
  getWishlist,
} = require("../controllers/wishlistController");

// Correct import for your app:
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getWishlist);
router.post("/add/:vehicleId", protect, addToWishlist);
router.delete("/remove/:vehicleId", protect, removeFromWishlist);

module.exports = router;
