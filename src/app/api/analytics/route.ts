import dbConnect from "@/lib/dbConnect";
import AnalyticsModel from "@/model/analytics";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";

export async function GET(request: Request) {
    await dbConnect();

    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return Response.json(
                { success: false, message: "Not authenticated" },
                { status: 401 }
            );
        }

        const userId = session.user._id;

        // Get stats for last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Total messages received
        const totalMessages = await AnalyticsModel.countDocuments({
            userId,
            event: 'message_received',
            timestamp: { $gte: thirtyDaysAgo }
        });

        // Profile views
        const profileViews = await AnalyticsModel.countDocuments({
            userId,
            event: 'profile_viewed',
            timestamp: { $gte: thirtyDaysAgo }
        });

        // Link clicks
        const linkClicks = await AnalyticsModel.countDocuments({
            userId,
            event: 'link_clicked',
            timestamp: { $gte: thirtyDaysAgo }
        });

        // Messages by day (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const messagesByDay = await AnalyticsModel.aggregate([
            {
                $match: {
                    userId: new (require('mongoose').Types.ObjectId)(userId),
                    event: 'message_received',
                    timestamp: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: "%Y-%m-%d", date: "$timestamp" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Recent activity
        const recentActivity = await AnalyticsModel.find({
            userId,
            timestamp: { $gte: sevenDaysAgo }
        })
            .sort({ timestamp: -1 })
            .limit(10)
            .select('event metadata timestamp');

        return Response.json({
            success: true,
            analytics: {
                totalMessages,
                profileViews,
                linkClicks,
                messagesByDay,
                recentActivity
            }
        });

    } catch (error) {
        console.error("Error fetching analytics:", error);
        return Response.json(
            { success: false, message: "Failed to fetch analytics" },
            { status: 500 }
        );
    }
}
