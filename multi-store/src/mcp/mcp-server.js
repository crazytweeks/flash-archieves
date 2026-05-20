#!/usr/bin/env node

/**
 * Flash Turbo CMS MCP Server Wrapper
 *
 * This script acts as an MCP server wrapper for the Flash Turbo CMS HTTP API,
 * translating MCP protocol messages to HTTP API calls.
 */

import http from "http";
import { URL } from "url";

const BASE_URL = "http://localhost:3000";

class FlashTurboMCPServer {
	constructor() {
		this.tools = [];
		this.init();
	}

	async init() {
		try {
			// Fetch available tools from the API
			const toolsResponse = await this.makeRequest("GET", "/api/mcp/tools");
			if (
				toolsResponse.success &&
				toolsResponse.data &&
				toolsResponse.data.tools
			) {
				this.tools = toolsResponse.data.tools.map((tool) => ({
					name: tool.name,
					description: tool.description,
					inputSchema: tool.inputSchema,
				}));
			}
		} catch (error) {
			console.error("Failed to initialize tools:", error.message);
		}
	}

	async makeRequest(method, path, data = null) {
		return new Promise((resolve, reject) => {
			const url = new URL(path, BASE_URL);
			const options = {
				method,
				headers: {
					"Content-Type": "application/json",
				},
			};

			const req = http.request(url, options, (res) => {
				let responseData = "";
				res.on("data", (chunk) => {
					responseData += chunk;
				});
				res.on("end", () => {
					try {
						const parsed = JSON.parse(responseData);
						resolve(parsed);
					} catch {
						reject(new Error(`Invalid JSON response: ${responseData}`));
					}
				});
			});

			req.on("error", reject);

			if (data) {
				req.write(JSON.stringify(data));
			}
			req.end();
		});
	}

	async handleRequest(request) {
		const { method, params } = request;

		switch (method) {
			case "initialize":
				return {
					protocolVersion: "2024-11-05",
					capabilities: {
						tools: {},
					},
					serverInfo: {
						name: "flash-turbo-cms",
						version: "1.0.0",
					},
				};

			case "tools/list":
				return {
					tools: this.tools,
				};

			case "tools/call": {
				const { name, arguments: args } = params;
				try {
					const response = await this.makeRequest("POST", "/api/mcp/execute", {
						tool: name,
						input: args || {},
					});

					if (response.success) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify(response.data, null, 2),
								},
							],
						};
					} else {
						throw new Error(response.message || "Tool execution failed");
					}
				} catch (error) {
					return {
						content: [
							{
								type: "text",
								text: `Error: ${error.message}`,
							},
						],
						isError: true,
					};
				}
			}

			default:
				throw new Error(`Unknown method: ${method}`);
		}
	}

	start() {
		process.stdin.setEncoding("utf8");
		process.stdin.on("data", async (data) => {
			try {
				const lines = data.trim().split("\n");
				for (const line of lines) {
					if (line.trim()) {
						const request = JSON.parse(line);
						const response = await this.handleRequest(request);

						const result = {
							jsonrpc: "2.0",
							id: request.id,
							result: response,
						};

						console.log(JSON.stringify(result));
					}
				}
			} catch (error) {
				const errorResponse = {
					jsonrpc: "2.0",
					id: null,
					error: {
						code: -32603,
						message: error.message,
					},
				};
				console.log(JSON.stringify(errorResponse));
			}
		});

		process.stdin.on("end", () => {
			process.exit(0);
		});
	}
}

// Start the MCP server
const server = new FlashTurboMCPServer();
server.start();
