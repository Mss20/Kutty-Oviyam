import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("Please define JWT_SECRET in .env.local");
}

const secretKey = new TextEncoder().encode(JWT_SECRET);

// Create JWT token
export async function createToken(user) {
  const token = await new SignJWT({
    userId: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username || user.firstName,
    parentEmail: user.parentEmail,
  })
    .setProtectedHeader({
      alg: "HS256",
    })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);

  return token;
}

// Verify JWT token
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey);

    return payload;
  } catch {
    return null;
  }
}