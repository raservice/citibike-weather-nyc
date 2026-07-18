import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/sign-in", request.url));
  response.cookies.delete("auth_username");
  response.cookies.delete("auth_password");
  return response;
}