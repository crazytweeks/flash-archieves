import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import redirects from "./redirects";

const rewrites: NextConfig["rewrites"] = async () => {
	const excludedPaths = [
		"api",
		"dev",
		"admin",
		"_next/static",
		"_next/image",
		"favicon.ico",
		"logo.svg",
		"no-image.avif",
		"website-template-OG.webp",
		"robots.txt",
		"sitemap.xml",
		"media/.*",
	];

	const exclusionPattern = `(?!${excludedPaths.join("|")})`;

	return [
		{
			// Rewrite rule for multi-tenant routing
			source: `/:path(${exclusionPattern}.+)`,
			has: [
				{
					type: "host",
					value: "(?<tenant>.+)",
				},
			],
			destination: "/:tenant/:path*",
		},
		{
			// Development route handler
			source: "/dev/:tenant/:path*",
			destination: "/:tenant/:path*",
		},
	];
};

const images: NextConfig["images"] = {
	qualities: [75, 85, 95, 100],
	remotePatterns: [
		{
			protocol: "https",
			hostname: "images.unsplash.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "cdn.shopify.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "s3.ap-south-1.amazonaws.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "flash-cms.online",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "cdn.pixabay.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "http",
			hostname: "localhost",
			port: "3000",
			pathname: "/**",
		},
		{
			protocol: "http",
			hostname: "localhost",
			port: "9000",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "cdn.payloadcms.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "goldfish-harmless-severely.ngrok-free.app",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "multisofts.app",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "multisofts.com",
			port: "",
			pathname: "/**",
		},
		{
			protocol: "https",
			hostname: "showcase.multisofts.app",
			port: "",
			pathname: "/**",
		},
	],
};

const nextConfig: NextConfig = {
	poweredByHeader: false,
	images,
	output:
		process.env.NEXT_BUILD_OUTPUT_TYPE === "standalone"
			? "standalone"
			: undefined,
	redirects,
	rewrites,

	webpack: (webpackConfig) => {
		webpackConfig.resolve.extensionAlias = {
			".cjs": [".cts", ".cjs"],
			".js": [".ts", ".tsx", ".js", ".jsx"],
			".mjs": [".mts", ".mjs"],
		};

		// Handle SCSS files from node_modules to prevent RSC errors
		webpackConfig.module.rules.push({
			test: /\.s[ac]ss$/i,
			use: ["ignore-loader"],
			include: /node_modules/,
		});

		return webpackConfig;
	},
	turbopack: {
		resolveExtensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
	},

	experimental: {
		viewTransition: true,
		globalNotFound: true,
		reactCompiler: true,
		clientSegmentCache: true,
	},
};

export default withPayload(nextConfig, {
	devBundleServerPackages: false,
});
