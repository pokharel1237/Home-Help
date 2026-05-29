import { NextRequest, NextResponse } from "next/server";
import { client } from "@/lib/db";

import { generateRSAKeys } from "@/lib/rsa-utils"; // ✅ matches your actual file

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      role,
      city,
      phone,
      category,
      experience_years,
      available,
      lat,
      lon,
    } = body;

    // 1️⃣ Check if email already exists
    const check = await client.query("SELECT * FROM users WHERE email = $1", [email]);
    if (check.rows.length > 0) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    // 2️⃣ Create new user
    const userRes = await client.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, password, role]
    );
    const user = userRes.rows[0];

    // 3️⃣ If provider, insert into providers table
    if (role === "provider") {
      await client.query(
        `INSERT INTO providers
         (id, name, email, phone, category, city, experience_years, available, lat, lon)
         VALUES
         ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          user.id,
          name,
          email,
          phone,
          category,
          city,
          experience_years,
          available ?? true,
          lat,
          lon,
        ]
      );
    }

    //  Generate RSA Key Pair using your manual logic
    const { publicKey, privateKey } = generateRSAKeys();

    //  Store keys directly (no encryption)
    await client.query(
      `INSERT INTO public_keys (user_id, public_key, private_key)
       VALUES ($1, $2, $3)`,
      [user.id, JSON.stringify(publicKey), JSON.stringify(privateKey)]
    );

return NextResponse.json({
  message: "Signup successful",
  user,
  privateKey: privateKey // send [d, n] to frontend
});
  } catch (err) {
    console.error(" Signup error:", err);
    return NextResponse.json({ error: "Signup failed" }, { status: 500 });
  }
}
