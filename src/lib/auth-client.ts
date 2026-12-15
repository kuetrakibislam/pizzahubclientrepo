import { createAuthClient } from "better-auth/react"
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins"

/**
 * Better Auth now runs inside the Express server (`pizzahub_server`), not in
 * Next.js. The browser talks to it directly and the session cookie lives on the
 * API host, so every call includes credentials by default.
 */
export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_SERVER_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000",

  fetchOptions: {
    credentials: "include",
  },
  
  plugins: [
    // Types for the custom user fields. Privileged fields (premium, isBlocked)
    // are `input: false`, so they can never be set through sign-up/updateUser.
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: true,
        },
        premium: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        isBlocked: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
        businessName: {
          type: "string",
          required: false,
          input: true,
        },
      },
    }),
    jwtClient(),
  ],
})

export const { signIn, signUp, useSession, signOut } = authClient
