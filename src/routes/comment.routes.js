import { Router } from "express";
import { deleteComments, updateComments } from "../controllers/comment.controller.js";
import { verifyUser } from "../middlewares/auth.middleware.js";

const router = Router()


router.route("/:id").patch(verifyUser  , updateComments)
router.route("/:id").delete(verifyUser  , deleteComments)

export default router