import { ApiError } from "../utils/ApiError.js"
import { TicketComment } from "../models/ticket_comments.model.js";

const updateComments = async (req, res) => {
    try {
        const { comment } = req.body;

        if (!comment || comment.trim().length === 0) {
            throw new ApiError(400, "Comment neede")
        }

        const existing = await TicketComment.findById(req.params.id)
            .populate({
                path: 'user_id',
                populate: { path: 'role' },
                select: '-password'
            });

        if (!existing) {
            throw new ApiError(404, "Comment not found")
        }

        const isAuthor = existing.user_id._id.toString() === req.user._id;
        const isManager = req.user.role === 'MANAGER';

        if (!isAuthor && !isManager) {
            throw new ApiError(403, "You are not allowed to update this comment")
        }

        existing.comment = comment;
        await existing.save();

        return res.status(200).json(formatComment(existing));
    } catch (error) {
        throw new ApiError(500, error.message || "Internal Server error")
    }
}

const deleteComments = async (req, res) => {
    try {
        const existing = await TicketComment.findById(req.params.id)
            .populate('user_id');

        if (!existing) {
            throw new ApiError(404, "Comment not found")
        }


        const isAuthor = existing.user_id._id.toString() === req.user.id;
        const isManager = req.user.role === 'MANAGER';

        if (!isAuthor && !isManager) {
            throw new ApiError(403, "You are not allowed to update this comment")
        }

        await existing.deleteOne();

        return res.status(204).send();
    } catch (error) {
        throw new ApiError(500, error.message || "Internal Server error")
    }
}

export {
    updateComments,
    deleteComments
}