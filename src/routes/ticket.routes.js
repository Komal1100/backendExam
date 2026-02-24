import { Router } from "express";
import { authorize, verifyUser } from "../middlewares/auth.middleware.js";
import { addTicket, assignTicket, createComments, deleteTicket, getComments, getTickets, updateTicketStatus } from "../controllers/ticket.controller.js";

const router = Router()

router.route("/").post(verifyUser , authorize('USER', 'MANAGER') , addTicket)
router.route("/").get(verifyUser  , getTickets )
router.route("/:id/assign").patch(verifyUser  ,authorize('MANAGER', 'SUPPORT'), assignTicket)
router.route("/:id/status").patch(verifyUser  ,authorize('MANAGER', 'SUPPORT'), updateTicketStatus)

router.route("/:id").delete(verifyUser , authorize('MANAGER') , deleteTicket)
router.route("/:id/comments").post(verifyUser  , createComments)
router.route("/:id/comments").get(verifyUser  , getComments)

export default router