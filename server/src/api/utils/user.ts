import { Request } from "express";
import { auth } from "../lib/auth";

export const getUserInfo = async (req: Request) => {
  const fetchHeaders = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") {
      fetchHeaders.append(key, value);
    }
  }
  const session = await auth.api.getSession({ headers: fetchHeaders });
  return session;
};
