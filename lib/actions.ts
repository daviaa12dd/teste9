"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
// TODO: Re-add bcrypt imports when implementing secure password authentication
// import { compare, hash } from "bcryptjs";
// import { eq } from "drizzle-orm";

import type { resetPasswordSchema, signUpSchema } from "./validations";
import type { z } from "zod";

import { db } from "./db";
import { users } from "./db/schema";

export async function createNewAccount(
  credentials: z.infer<typeof signUpSchema>,
) {
  const { email } = credentials;

  // TODO: Implement proper password hashing when auth schema is complete
  console.warn("Password authentication temporarily disabled for security");

  const user = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.email, email),
  });

  if (user) {
    throw new Error("Email already exists, please try logging in");
  }

  await db.insert(users).values({ username: randomUUID(), email });

  redirect("/");
}

export async function resetPassword(
  _credentials: z.infer<typeof resetPasswordSchema>,
) {
  // TODO: Implement password reset when secure auth schema is complete
  throw new Error(
    "Password reset temporarily disabled for security - please use OAuth authentication",
  );
}
