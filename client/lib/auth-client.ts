import { createAuthClient } from "better-auth/react";
export const authClient = createAuthClient({
  baseURL: "http://localhost:8080/api/auth",
});

export const signIn = async () => {
  const data = await authClient.signIn.social({
    provider: "github",
    callbackURL: "http://localhost:3000/home",
  });
  return data;
};
