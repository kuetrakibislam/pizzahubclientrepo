import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";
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
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          // Admins block accounts by flipping `isBlocked`. Refuse to issue a
          // new session for them so a blocked user cannot simply sign back in;
          // blocking also deletes their existing sessions (see the Express
          // PATCH /api/users/:id/block route).
          const user = await db
            .collection("user")
            .findOne(
              { _id: new ObjectId(session.userId) },
              { projection: { isBlocked: 1 } }
            );

          if (user?.isBlocked === true) {
            throw new APIError("FORBIDDEN", {
              message:
                "This account has been blocked. Please contact PizzaHub support.",
              code: "ACCOUNT_BLOCKED",
            });
          }

          return { data: session };
        },
      },
    },
  },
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
