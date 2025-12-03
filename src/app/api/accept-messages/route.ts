import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";
import { User } from "next-auth";


export async function POST(request: Request) {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const currentUser: User = session?.user as User;

    if (!session || !session.user) {
        return Response.json(
            {
                success: false,
                message: "Unauthorized"
            },
            { status: 401 }
        );
    }

    const userId = currentUser._id;
    const acceptMessages = await request.json();

    try {
        const updatedUser = await UserModel.findByIdAndUpdate(
            userId,
            { acceptMessages: acceptMessages },
            { new: true }
        );

        if (!updatedUser) {
            return Response.json(
                {
                    success: false,
                    message: "User not found"
                },
                { status: 404 }
            );
        }

        return Response.json(
            {
                success: true,
                message: "User status updated to accept messages",
                data: updatedUser
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("failed to update user status to accept messages", error);
        return Response.json(
            {
                success: false,
                message: "failed to update user status to accept messages"
            },
            { status: 500 }
        );
    }

}


export async function GET(request: Request) {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const currentUser: User = session?.user as User;

    if (!session || !session.user) {
        return Response.json(
            {
                success: false,
                message: "Unauthorized"
            },
            { status: 401 }
        );
    }

    const userId = currentUser._id;
    const foundUser = await UserModel.findById(userId);

    if (!foundUser) {
        return Response.json(
            {
                success: false,
                message: "User not found"
            },
            { status: 404 }
        );
    }

    return Response.json(
        {
            success: true,
            message: "User accept messages status retrieved",
            isAcceptingMessages: foundUser.isAcceptingMessage
        },
        { status: 200 }
    );

    try {
        const foundUser = await UserModel.findById(userId);

        if (!foundUser) {
            return Response.json(
                {
                    success: false,
                    message: "User not found"
                },
                { status: 404 }
            );
        }
        return Response.json(
            {
                success: true,
                message: "User accept messages status retrieved",
                isAcceptingMessages: foundUser?.isAcceptingMessage
            },
            { status: 200 }
        );

    } catch (error) {
        console.error("failed to retrieve user accept messages status", error);
        return Response.json(
            {
                success: false,
                message: "failed to retrieve user accept messages status"
            },
            { status: 500 }
        );
    }
}