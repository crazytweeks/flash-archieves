import { validateEnv } from "./validate-env";

const { data, error, success } = validateEnv();

if (!success) {
	console.error("❌ Environment validation failed:", error);
	process.exit(1);
}

export const env = data;
