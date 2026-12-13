import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const dbUrl = process.env.BETTER_AUTH_DB_URL;

if (!dbUrl) {
  throw new Error("BETTER_AUTH_DB_URL is not defined");
}

const authBaseUrl = process.env.BETTER_AUTH_URL?.replace(/\/+$/, "");

const client = new MongoClient(dbUrl.trim());
const db = client.db('pizzahubdb');

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [
    // Issues short-lived JWTs so the Express API can verify requests through
    // the JWKS endpoint instead of trusting anything from the client.
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
        expirationTime: "15m",
        // Better Auth signs the whole user document by default, and `image` is
        // a base64 data URL (up to ~1.5 MB from the sign-up form). That made
        // the JWT hundreds of KB, so any request carrying it as an
        // Authorization header was rejected with 431 Request Header Fields Too
        // Large before reaching a route. Sign only small, stable claims: the
        // Express API reads everything else from MongoDB by `sub` and never
        // trusts role/email from the token.
        definePayload: ({ user }) => ({
          id: user.id,
          role: user.role,
          email: user.email,
        }),
      },
    }),
  ],
});
