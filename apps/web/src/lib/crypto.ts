import crypto from "crypto";

export function generateApiKey() {
  const raw = crypto.randomBytes(32).toString("base64url");
  return `cb_${raw}`;
}

export function sha256(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

