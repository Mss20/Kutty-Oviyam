import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import PasswordResetToken from "@/models/passwordResetToken";

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, newPassword, confirmPassword } = body;

    const identifier = (username || body.parentEmail || "").toLowerCase().trim();

    if (!identifier) {
      return NextResponse.json(
        { success: false, message: "Username is required" },
        { status: 400 }
      );
    }

    if (!newPassword) {
      return NextResponse.json(
        { success: false, message: "New password is required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 6 characters long",
        },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return NextResponse.json(
        { success: false, message: "Passwords do not match" },
        { status: 400 }
      );
    }

    await connectDB();

    const escapedIdentifier = identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({
      $or: [
        { username: identifier },
        { firstName: new RegExp(`^${escapedIdentifier}$`, "i") },
      ],
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "No account found with that username",
        },
        { status: 404 }
      );
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user's password
    user.password = hashedPassword;
    await user.save();

    // Clean up any existing reset tokens for this user
    try {
      await PasswordResetToken.deleteMany({ userId: user._id });
    } catch (cleanupErr) {
      console.warn("Failed to clean up reset tokens:", cleanupErr);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your password has been successfully updated! You can now log in.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot password reset error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while resetting your password",
      },
      { status: 500 }
    );
  }
}
