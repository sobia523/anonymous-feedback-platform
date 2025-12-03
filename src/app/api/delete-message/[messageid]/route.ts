import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";
import { User } from "next-auth";


export async function DELETE(request: Request, { params }: { params: Promise<{ messageid: string }> }) {
    const { messageid } = await params;
    const messageId = messageid;
    await dbConnect();

    const session = await getServerSession(authOptions);
    const user: User = session?.user as User;

    if (!session || !session.user) {
        return Response.json(
            {
                success: false,
                message: "Unauthorized"
            },
            { status: 401 }
        );
    }

    try {
        const updatedResult = await UserModel.updateOne(
            { _id: user._id },
            { $pull: { messages: { _id: messageId } } }
        );

        if (updatedResult.modifiedCount === 0) {
            return Response.json(
                {
                    success: false,
                    message: "Message not found or could not be deleted"
                },
                { status: 404 }
            );
        }

    } catch (error) {
        return Response.json(
            {
                success: false,
                message: "Error deleting message"
            },
            { status: 500 }
        );
    }


}