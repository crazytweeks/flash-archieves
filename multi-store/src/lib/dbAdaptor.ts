import { type MongooseAdapter, mongooseAdapter } from "@payloadcms/db-mongodb";

// import { postgresAdapter } from "@payloadcms/db-postgres";

// const consoleColors = {
// 	green: "\x1b[32m",
// 	red: "\x1b[31m",
// 	reset: "\x1b[0m",
// };

const dbAdaptor = () => {
	// const DB_SUFFIX = process.env.DATABASE_SUFFIX || "flash-store"; // Define the suffix if needed
	const DB_URL = process.env.DATABASE_URL ?? (process.env.DATABASE_URI || "");
	// const DB_URL_FORMATTED = DB_URL.replace("SUFFIX", DB_SUFFIX); // Replace 'SUFFIX' with the actual suffix if needed
	// const dbType = DB_URL.startsWith("mongodb") ? "mongodb" : "postgresql";

	// const usingDbTypeLogMsg = `Using database type: ${dbType}`;
	// const dbTypeLogMsg = `Database URL: ${DB_URL_FORMATTED}`;
	// if (process.env.NODE_ENV === "development") {
	// 	console.log(
	// 		`${consoleColors.green}${usingDbTypeLogMsg}${consoleColors.reset}`,
	// 	);
	// 	console.log(`${consoleColors.green}${dbTypeLogMsg}${consoleColors.reset}`);
	// }

	// const db =
	// 	dbType === "mongodb"
	// 		? mongooseAdapter({
	// 				url: DB_URL,
	// 				connectOptions: {
	// 					appName: "flash-cms",
	// 				},
	// 			})
	// 		: postgresAdapter({
	// 				pool: {
	// 					connectionString: DB_URL_FORMATTED || "",
	// 				},
	// 				idType: "uuid",
	// 			});

	// return db;

	const limitedBd: MongooseAdapter["connectOptions"] =
		process.env.DB_LIMIT === "1"
			? {
					maxConnecting: 2,
					maxPoolSize: 5,
					minPoolSize: 1,
				}
			: {};

	return mongooseAdapter({
		url: DB_URL,
		connectOptions: {
			appName: "flash-cms",
			...limitedBd,
		},
	});
};

export { dbAdaptor };
