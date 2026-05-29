import { NextResponse } from "next/server";
import { Client } from "pg";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();

    // 🔍 Step 1: Find user by email
    const result = await client.query(
      "SELECT id, name, email, password, role, phone FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = result.rows[0];

    // 🔐 Step 2: Verify password
    if (user.password !== password) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    // 🔑 Step 3: Fetch RSA private key
    const keyResult = await client.query(
      "SELECT private_key FROM public_keys WHERE user_id = $1",
      [user.id]
    );

    const privateKey = keyResult.rows.length > 0 ? keyResult.rows[0].private_key : null;

    if (!privateKey) {
      console.warn(`No private key found for user ${user.id}`);
    }

    // ✅ Step 4: Return login data + privateKey
    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        privateKey, 
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  } finally {
    await client.end();
  }
}
