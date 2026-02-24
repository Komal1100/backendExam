import { Router } from "express";
import { getUser, logout, registerUser } from "../controllers/user.controller.js";
import { authorize, verifyUser } from "../middlewares/auth.middleware.js";

const router = Router()

router.route("/").post(verifyUser , authorize('MANAGER') , registerUser)

router.route("/").get(verifyUser , authorize('MANAGER') , getUser)
router.route("/logout").post(verifyUser , logout)

export default router