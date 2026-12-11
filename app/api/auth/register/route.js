import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/user";

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      firstName,
      lastName,
      parentEmail,
      password,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !parentEmail || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "All fields are required",
        },
        { status: 400 }
      );
    }

    // Basic password validation
    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 6 characters",
        },
        { status: 400 }
      );
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(parentEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid parent email",
        },
        { status: 400 }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Check whether email already exists
    const existingUser = await User.findOne({
      parentEmail: parentEmail.toLowerCase().trim(),
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists",
        },
        { status: 409 }
      );
    }

    // Handle and validate chosen username
    let chosenUsername = "";
    if (body.username && body.username.trim()) {
      chosenUsername = body.username.toLowerCase().trim().replace(/[^a-z0-9_]/g, "");
      if (chosenUsername.length < 3) {
        return NextResponse.json(
          {
            success: false,
            message: "Username must be at least 3 alphanumeric characters",
          },
          { status: 400 }
        );
      }
      const existingUsername = await User.findOne({ username: chosenUsername });
      if (existingUsername) {
        return NextResponse.json(
          {
            success: false,
            message: "This username is already taken. Please choose another username.",
          },
          { status: 409 }
        );
      }
    } else {
      chosenUsername = (firstName || parentEmail.split("@")[0])
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_]/g, "");
      const existingUsername = await User.findOne({ username: chosenUsername });
      if (existingUsername) {
        chosenUsername = `${chosenUsername}${Math.floor(100 + Math.random() * 900)}`;
      }
    }

    // Hash password
    const hashedPassword = await
      bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: chosenUsername,
      parentEmail: parentEmail.toLowerCase().trim(),
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        user: {
          id: user._id.toString(),
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          parentEmail: user.parentEmail,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during registration",
      },
      { status: 500 }
    );
  }
}