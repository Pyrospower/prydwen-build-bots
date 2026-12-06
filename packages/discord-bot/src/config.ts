export function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export function botToken() {
  return process.env.DISCORD_TOKEN?.trim() || requiredEnv("TOKEN");
}
