import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";
import { User } from "next-auth";
import mongoose from "mongoose";

/**
 * GET /api/get-messages
 * Retrieves all messages for the authenticated user
 * Returns messages sorted by creation date (newest first)
 */
export async function GET(request: Request) {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const currentUser: User = session?.user as User;

    if (!session || !session.user) {
        return Response.json(
            {
                success: false,
                message: "Unauthorized",
                messages: []
            },
            { status: 401 }
        );
    }

    const userId = new mongoose.Types.ObjectId(currentUser._id);

    try {
        // Simple findById approach - handles empty arrays correctly
        const user = await UserModel.findById(userId).select('messages');

        if (!user) {
            return Response.json(
                {
                    success: false,
                    message: "User not found",
                    messages: []
                },
                { status: 404 }
            );
        }

        // Sort messages by createdAt descending (newest first)
        const sortedMessages = (user.messages || []).sort((a: any, b: any) => {
            const dateA = new Date(a.createdAt || a.timestamp || 0);
            const dateB = new Date(b.createdAt || b.timestamp || 0);
            return dateB.getTime() - dateA.getTime();
        });

        return Response.json(
            {
                success: true,
                message: "Messages retrieved successfully",
                messages: sortedMessages
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error retrieving messages:", error);
        return Response.json(
            {
                success: false,
                message: "Error retrieving messages",
                messages: []
            },
            { status: 500 }
        );
    }
}