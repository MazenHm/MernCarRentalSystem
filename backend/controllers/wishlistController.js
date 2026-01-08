const Wishlist = require("../models/Wishlist");

const createOrGetWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      vehicles: []
    });
  }

  return wishlist;
};


exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const vehicleId = req.params.vehicleId;

    let wishlist = await createOrGetWishlist(userId);

    // Prevent duplicates
    if (!wishlist.vehicles.includes(vehicleId)) {
      wishlist.vehicles.push(vehicleId);
      await wishlist.save();
    }

    res.json({
      message: "Vehicle added to wishlist",
      wishlist
    });
  } catch (error) {
    console.error("Wishlist add error:", error);
    res.status(500).json({ error: "Failed to add vehicle to wishlist" });
  }
};


exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const vehicleId = req.params.vehicleId;

    let wishlist = await createOrGetWishlist(userId);

    wishlist.vehicles = wishlist.vehicles.filter(
      (id) => id.toString() !== vehicleId.toString()
    );

    await wishlist.save();

    res.json({
      message: "Vehicle removed from wishlist",
      wishlist
    });
  } catch (error) {
    console.error("Wishlist remove error:", error);
    res.status(500).json({ error: "Failed to remove vehicle from wishlist" });
  }
};


exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const wishlist = await Wishlist.findOne({ user: userId })
      .populate("vehicles"); // populate vehicle details

    res.json(wishlist ? wishlist.vehicles : []);
  } catch (error) {
    console.error("Wishlist fetch error:", error);
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
};
