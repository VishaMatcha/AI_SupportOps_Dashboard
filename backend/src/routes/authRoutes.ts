import { Router } from "express";
import { login, register } from "../controllers/authController";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validators/authSchemas";

export const authRoutes = Router();

authRoutes.post("/register", validate({ body: registerSchema }), register);
authRoutes.post("/login", validate({ body: loginSchema }), login);
