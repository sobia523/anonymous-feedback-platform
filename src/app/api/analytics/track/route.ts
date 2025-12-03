import dbConnect from "@/lib/dbConnect";
import AnalyticsModel from "@/model/analytics";

export async function POST(request: Request) {
    await dbConnect();

    try {
        let { userId, username, event, metadata } = await request.json();

        if ((!userId && !username) || !event) {
            return Response.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        if (!userId && username) {
            const UserModel = (await import("@/model/user")).default;
            const user = await UserModel.findOne({ username });
            if (user) {
                userId = user._id;
            } else {
                return Response.json(
                    { success: false, message: "User not found" },
                    { status: 404 }
                );
            }
        }

        // Get IP and user agent from headers
        const ipAddress = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
        const userAgent = request.headers.get('user-agent');

        const analyticsEntry = await AnalyticsModel.create({
            userId,
            event,
            metadata: metadata || {},
            ipAddress,
            userAgent,
            timestamp: new Date()
        });

        return Response.json({
            success: true,
            message: "Event tracked successfully",
            id: analyticsEntry._id
        });

    } catch (error) {
        console.error("Error tracking analytics:", error);
        return Response.json(
            { success: false, message: "Failed to track event" },
            { status: 500 }
        );
    }
}
