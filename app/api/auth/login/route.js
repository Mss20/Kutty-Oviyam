import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import LoginLog from "@/models/loginLog";
import { createToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();

    const usernameOrEmail = (body.username || body.parentEmail || body.identifier || "").trim();
    const { password } = body;

    // Validate fields
    if (!usernameOrEmail || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Username and password are required",
        },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Find account by username, parentEmail, or firstName (case-insensitive)
    const lowerIdentifier = usernameOrEmail.toLowerCase();
    const escapedIdentifier = lowerIdentifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const user = await User.findOne({
      $or: [
        { username: lowerIdentifier },
        { parentEmail: lowerIdentifier },
        { firstName: new RegExp(`^${escapedIdentifier}$`, "i") },
      ],
    });

    // Don't reveal whether the user exists
    if (!user) {
      try {
        await LoginLog.create({
          parentEmail: usernameOrEmail.includes("@") ? lowerIdentifier : "",
          username: !usernameOrEmail.includes("@") ? lowerIdentifier : "",
          status: "FAILED",
          loginAt: new Date(),
        });
      } catch (logErr) {
        console.warn("Failed to record failed login log:", logErr);
      }

      return NextResponse.json(
        {
          success: false,
          message: "Invalid username or password",
        },
        { status: 401 }
      );
    }

    // Compare entered password with hashed password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      try {
        await LoginLog.create({
          userId: user._id,
          parentEmail: user.parentEmail,
          username: user.username || user.firstName,
          childName: `${user.firstName} ${user.lastName}`,
          status: "FAILED",
          loginAt: new Date(),
        });
      } catch (logErr) {
        console.warn("Failed to record failed login log:", logErr);
      }

      return NextResponse.json(
        {
          success: false,
          message: "Invalid username or password",
        },
        { status: 401 }
      );
    }

    // Record successful login timestamp and counter on user
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();

    // Record login entry in LoginLog collection
    try {
      await LoginLog.create({
        userId: user._id,
        parentEmail: user.parentEmail,
        username: user.username || user.firstName,
        childName: `${user.firstName} ${user.lastName}`,
        status: "SUCCESS",
        loginAt: new Date(),
      });
    } catch (logErr) {
      console.warn("Failed to record successful login log:", logErr);
    }

    // Create JWT
    const token = await createToken(user);

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username || user.firstName,
          parentEmail: user.parentEmail,
        },
      },
      { status: 200 }
    );

    // Store JWT in HTTP-only cookie
    response.cookies.set({
      name: "kutty_oviyam_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during login",
      },
      { status: 500 }
    );
  }
}