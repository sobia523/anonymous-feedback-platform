import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";
import { Message } from "@/model/user";
import AnalyticsModel from "@/model/analytics";

export async function POST(request: Request) {
    await dbConnect();

    const { username, content } = await request.json();

    try {
        const user = await UserModel.findOne({ username });

        if (!user) {
            return Response.json(
                {
                    success: false,
                    message: "User not found"
                },
                { status: 404 }
            );
        }
        // is user accepting the messages
        if (!user.isAcceptingMessage) {
            return Response.json(
                {
                    success: false,
                    message: "User is not accepting messages"
                },
                { status: 403 }
            );
        }
        const newMessage = { content, createdAt: new Date() };
        user.messages.push(newMessage as unknown as Message);
        await user.save();

        // Track analytics (fire and forget)
        try {
            await AnalyticsModel.create({
                userId: user._id,
                event: 'message_received',
                metadata: { sender: 'anonymous' },
                timestamp: new Date()
            });
        } catch (err) {
            console.error("Failed to track analytics:", err);
        }

        return Response.json(
            {
                success: true,
                message: "Message sent successfully"
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("Error sending message:", error);
        return Response.json(
            {
                success: false,
                message: "Error sending message"
            },
            { status: 500 }
        );
    }
}