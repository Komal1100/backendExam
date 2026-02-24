import mongoose from "mongoose";
import { User } from "./users.model.js";
import { TicketStatusLog } from "./ticket_status_logs.model.js";
import { TicketComment } from "./ticket_comments.model.js";
const alloweTrans = {
    OPEN: 'IN_PROGRESS',
    IN_PROGRESS: 'RESOLVED',
    RESOLVED: 'CLOSED',
    CLOSED: null
}
const ticketSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            minLength: 5,
            required: true,
        },
        description: {
            type: String,
            minLength: 10,
            required: true
        },
        status: {
            type: String,
            enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
            default: 'OPEN'
        },
        priority: {
            type: String,
            enum: ['LOW', 'MEDIUM', 'HIGH'],
            default: 'MEDIUM'
        },
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        assigned_to: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }


    },
    {
        timestamps: {
            createdAt: 'created_at', updatedAt: false
        }
    }
)

ticketSchema.pre('save', async function (next) {
    if (this.assigned_to) {
        const assignedUser = await User.findById(this.assigned_to).populate('role')
        if (!assignedUser) next(new Error("Assigned User Not Found"))
        if (assignedUser.role.name === 'USER') {
            return next(new Error("You can not assign a ticket to user"))
        }
    }

})

ticketSchema.pre('findOneAndUpdate', async function (next) {
    const update = this.getUpdate()
    if (update.status) {
        const ticket = await this.model.findOne(this.getQuery())
        const oldS = ticket.status
        const newA = alloweTrans[oldS]

        if (update.status != newA) {
            return next(new Error(`You can not change State ${oldS} to ${update.status}`))
        }
        await TicketStatusLog.create({
            ticket_id: ticket._id,
            old_status: oldS,
            new_status: update.status,
            changed_by: update.changed_by

        })
    }


    next()
})

ticketSchema.pre('findOneAndDelete', async function (next) {
    const ticket = await this.model.findOne(this.getQuery())
    await TicketComment.deleteMany({ ticket_id: ticket._id })
    await TicketStatusLog.deleteMany({ ticket_id: ticket._id });

})

export const Ticket = mongoose.model("Ticket", ticketSchema) 