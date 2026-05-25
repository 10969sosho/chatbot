import "next-auth";
import "next-auth/adapters";
import "next-auth/jwt";

import type { UserStatus } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      status: UserStatus;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    status: UserStatus;
  }
}

declare module "next-auth/adapters" {
  interface AdapterUser {
    status: UserStatus;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    status: UserStatus;
  }
}
