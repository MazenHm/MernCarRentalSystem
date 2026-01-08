import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { wishlistAPI } from "../../services/wishlistAPI";
import { vehicleAPI } from "../../services/api";
import { mapVehicleFromBackend } from "../../utils/vehicleMapper";
import styles from "./WishlistPage.module.css";

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const res = await wishlistAPI.get();
      const ids = res.data.map(v => v._id);
      setWishlist(ids);

      const allCars = await vehicleAPI.getAll();
      const mapped = allCars.data.map(mapVehicleFromBackend);

      const filtered = mapped.filter(car => ids.includes(car.id));
      setVehicles(filtered);
    } catch (err) {
      console.error("Loading wishlist failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (vehicleId) => {
    try {
      await wishlistAPI.remove(vehicleId);
      setVehicles(vehicles.filter(v => v.id !== vehicleId));
      setWishlist(wishlist.filter(id => id !== vehicleId));
    } catch (err) {
      console.error("Remove wishlist failed:", err);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <h3>Loading your wishlist...</h3>
      </div>
    );
  }

  return (
    <div className={styles.wishlistPage}>
      <h1 className={styles.title}>My Wishlist ❤️</h1>

      {vehicles.length === 0 ? (
        <div className={styles.empty}>
          <i className="fas fa-heart-broken"></i>
          <h2>Your wishlist is empty</h2>
          <p>Start adding vehicles you want to rent later</p>
          <Link to="/client/cars" className={styles.browseBtn}>
            Browse Vehicles
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {vehicles.map(car => (
            <div key={car.id} className={styles.card}>
              <button
                className={styles.removeBtn}
                onClick={() => removeFromWishlist(car.id)}
              >
                <i className="fas fa-times"></i>
              </button>

              <img
                src={car.image || "/car-placeholder.png"}
                alt={car.name}
                className={styles.image}
              />

              <h3>{car.name}</h3>
              <p>{car.brand} — {car.type}</p>

              <div className={styles.price}>
                <span>TND{car.dailyRate}/day</span>
              </div>

              <Link to={`/client/book/${car.id}`} className={styles.bookBtn}>
                <i className="fas fa-calendar-check"></i> Book Now
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;