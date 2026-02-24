import { ApiError } from "../utils/ApiError.js"

import { Ticket } from "../models/tickets.model.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { User } from "../models/users.model.js"
import { TicketComment } from "../models/ticket_comments.model.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const addTicket = asyncHandler(async (req, res) => {

    const { title, description, priority } = req.body;

    if (!title || title.length < 5) {
        throw new ApiError(400, "Title must be atleast 5 character");
    }

    if (!description || description.length < 10) {
        throw new ApiError(400, "Description must be atleast 10 character");
    }

    const tic = await Ticket.create({
        title,
        description,
        priority,
        created_by: req.user._id
    });

    const finalRes = await Ticket.findById(tic._id)
        .populate({
            path: 'created_by',
            select: '-password',
            populate: { path: 'role' }
        })
        .populate({
            path: 'assigned_to',
            select: '-password',
            populate: { path: 'role' }
        });

    return res.status(200).json(finalRes);
});

const getTickets = asyncHandler(async (req, res) => {
    try {
        let where = {}

        if (req.user.role === 'USER') {
            where.created_by = req.user._id;
        }

        if (req.user.role === 'SUPPORT') {
            where.assigned_to = req.user._id;
        }
        const tickets = await Ticket.find(where)
            .populate({
                path: 'created_by',
                populate: { path: 'role' },
                select: '-passowrd'
            })
            .populate({
                path: 'assigned_to',
                populate: { path: 'role' },
                select: '-password'
            })

        return res.status(200).json(tickets)


    } catch (err) {
        throw new ApiError(500, "Internal Server Error")
    }
})


const deleteTicket = asyncHandler(async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
        if (!ticket) {
            throw new ApiError(404, "Ticket Not Found")
        }

        await ticket.deleteOne()

        return res.status(204).json(
            new ApiResponse(204, { message: "No content" })
        )
    } catch (error) {
        throw new ApiError(500, error.message || "Server error")
    }
})

const assignTicket = asyncHandler(async (req, res) => {
    try {
        const { userId } = req.body

        const ticket = await Ticket.findById(req.params.id)

        if (!ticket) {
            throw new ApiError(404, "ticket not found")
        }
        const user = await User.findById(userId).populate('role');
        if (!user) {
            throw new ApiError(404, "User not found")
        }

        ticket.assigned_to = userId;
        await ticket.save();

        const ticketU = await Ticket.findByIdAndUpdate(
            req.params.id,
            { assigned_to: userId },
            { new: true, runValidators: true }
        )
            .populate({
                path: 'created_by',
                populate: { path: 'role' },
                select: '-password'
            })
            .populate({
                path: 'assigned_to',
                populate: { path: 'role' },
                select: '-password'
            });

        return res.status(200).json(ticketU)
    } catch (err) {
        throw new ApiError(400, err.message)
    }

})

const updateTicketStatus = asyncHandler(async (req, res) => {
    try {
        const { status } = req.body

        const ticket = await Ticket.findById(req.params?.id)

        if (!ticket) {
            throw new ApiError(404, "ticket not found")
        }


        const ticketU = await Ticket.findOneAndUpdate(
            { _id: req.params.id },
            {
                status,
                changed_by: req.user._id
            },
            { new: true, runValidators: true }
        ).populate({
            path: 'created_by',
            populate: { path: 'role' },
            select: '-password'
        })
            .populate({
                path: 'assigned_to',
                populate: { path: 'role' },
                select: '-password'
            });


        res.status(200).json(ticketU)

    } catch (error) {
        throw new ApiError(500 , "Internal server erorr")
    }
})

async function accessOfT(ticket, user) {
    if (user.role === 'MANAGER') { return true }

    if (user.role === 'USER' && ticket.created_by.toString() === user._id)
        return true

    if (
        user.role === 'SUPPORT' &&
        ticket.assigned_to &&
        ticket.assigned_to.toString() === user._id
    ) {
        return true
    }

    return false
}

const createComments = asyncHandler(async (req, res) => {
    try {
        const { comment } = req.body
        if (!comment || comment.trim().length === 0) {
            throw new ApiError(400, "Comment is required")
        }

        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            throw new ApiError(404, "Ticket not found")
        }

        if (!accessOfT(ticket, req.user)) {
            throw new ApiError(403, 'Forbidden')
        }
        const newComment = await TicketComment.create({
            ticket_id: ticket._id,
            user_id: req.user._id,
            comment
        });

        const resp = await TicketComment.findById(newComment._id)
            .populate({
                path: 'user_id',
                populate: { path: 'role' }
            });

        return res.status(201).json(formatComment(resp));

    } catch (error) {
        throw new ApiError(500, error.message || "server Error")
    }
})


const getComments = asyncHandler(async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);
        if (!ticket) {
            throw new ApiError(404, "Ticket Not Found")
        }

        const allowed = await accessOfT(ticket, req.user);
        if (!allowed) {
            throw new ApiError(403, "Forbidden")
        }

        const comments = await TicketComment.find({ ticket_id: ticket._id })
            .populate({
                path: 'user_id',
                populate: { path: 'role' }
            });

        return res.status(200).json(comments.map(formatComment));
    } catch (error) {
        throw new ApiError(500, "Internal Server Error")
    }
})

function formatComment(comment) {
    return {
        id: comment._id,
        comment: comment.comment,
        user: {
            id: comment.user_id._id,
            name: comment.user_id.name,
            email: comment.user_id.email,
            role: {
                id: comment.user_id.role._id,
                name: comment.user_id.role.name
            },
            created_at: comment.user_id.created_at
        },
        created_at: comment.created_at
    };
}

export {
    addTicket,
    deleteTicket,
    assignTicket,
    getTickets,
    updateTicketStatus,
    createComments,
    getComments
}