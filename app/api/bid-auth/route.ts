import { NextResponse } from "next/server";

type LoginBody = {
  password?: string;
};

export async function POST(request: Request) {
  try {
    const expectedPassword = process.env.BID_PASSWORD;
    const sessionToken = process.env.BID_SESSION_TOKEN;

    if (!expectedPassword || !sessionToken) {
      console.error("Missing BID_PASSWORD or BID_SESSION_TOKEN");

      return NextResponse.json(
        {
          success: false,
          error: "Server authentication variables are missing.",
        },
        { status: 500 },
      );
    }

    const body = (await request.json()) as LoginBody;

    if (body.password !== expectedPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "Incorrect password.",
        },
        { status: 401 },
      );
    }

    const response = NextResponse.json({
      success: true,
    });

    response.cookies.set("bid_access", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (error) {
    console.error("Bid login error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "The server could not process the login request.",
      },
      { status: 400 },
    );
  }
}