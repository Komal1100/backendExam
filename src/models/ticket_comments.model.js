import mongoose from "mongoose";

const ticketCommentSchema = new mongoose.Schema(
    {
        ticket_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Ticket',
            required: true
        },
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        comment: {
            type: String,
            required: true,
        }
    },
    { timestamps: { createdAt: 'created_at', updatedAt: false } }
)

export const TicketComment = mongoose.model("TicketComment", ticketCommentSchema) 