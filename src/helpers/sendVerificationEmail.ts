import { resend } from "@/lib/resend";
import VerificationEmail from "../../emails/VerificationEmail";
import { ApiResponse } from "@/types/ApiResponse";

export async function sendVerificationEmail(
    username: string,
    email: string,
    verifyCode: string,
): Promise<ApiResponse<null>> {
    try {
        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: 'Your Verification Code',
            react: VerificationEmail({ username, otp: verifyCode }),
        });
        return {
            success: true,
            message: "Verification email sent successfully.",
        };
    } catch (emailError) {
        console.error("Error sending verification email:", emailError);

        // FALLBACK: Log code to console so development can continue
        console.log("\n\n=================================================");
        console.log(`[FALLBACK] Email failed. Verification Code for ${username}: ${verifyCode}`);
        console.log("=================================================\n\n");

        return {
            success: true,
            message: "Email failed, but code logged to console (Dev Mode).",
        };
    }
}