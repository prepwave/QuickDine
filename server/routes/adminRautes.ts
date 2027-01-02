import { Router } from "express";
import { aproveRestaurant, getAllRestaurant, getAllRestaurants } from "../controllers/adminController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const adminRoutes = Router();

adminRoutes.use(protect, adminOnly);

adminRoutes.get("/restaurant", getAllRestaurants);
adminRoutes.put("/restaurant/:id/approve", aproveRestaurant);
adminRoutes.get("/stats", getAllRestaurant);

export default adminRoutes;
