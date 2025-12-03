import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";


export async function POST(request: Request) {
    await dbConnect();

    try {

        const { username, email, password } = await request.json()

        // Check if user already exists
        const existingUser = await UserModel.findOne({ username, isVerified: true });

        if (existingUser) {
            return Response.json({ success: false, message: "User already exists" }, { status: 400 });
        }

        const existingEmail = await UserModel.findOne({ email });
        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

        if (existingEmail) {
            if (existingEmail.isVerified) {
                return Response.json({ success: false, message: "Email already in use" }, { status: 400 });
            } else {
                // Update existing unverified user with new details
                const hashedPassword = await bcrypt.hash(password, 10);
                existingEmail.password = hashedPassword;
                (existingEmail as any).verifyCode = verifyCode;
                (existingEmail as any).verifyCodeExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now
                await existingEmail.save();
            }
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);

            const expiryDate = new Date();
            expiryDate.setHours(expiryDate.getHours() + 1); // 1 hour from now

            const newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifyCode: verifyCode,
                verifyCodeExpiry: expiryDate,
                isVerified: false,
                isAcceptingMessage: true,
                messages: [],

            })

            await newUser.save();
        }

        // Send verification email
        const emailResponse = await sendVerificationEmail(username, email, verifyCode);

        if (!emailResponse.success) {
            return Response.json({ success: false, message: "Failed to send verification email" }, { status: 500 });
        }

        return Response.json({ success: true, message: "User registered successfully. Please check your email for the verification code." }, { status: 201 });

    } catch (error: any) {
        console.error("Error during sign-up:", error);

        // Handle MongoDB duplicate key error (E11000)
        if (error.code === 11000) {
            return Response.json({
                success: false,
                message: "Username or email already exists"
            }, { status: 400 });
        }

        return Response.json({
            success: false,
            message: "Internal Server Error: " + (error.message || "Unknown error")
        }, { status: 500 });
    }
}