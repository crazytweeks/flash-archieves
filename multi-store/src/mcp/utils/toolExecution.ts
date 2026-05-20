import type { z } from "zod";
import type { MCPTool, MCPToolContext, MCPToolResult } from "../types";

/**
 * Tool execution utilities for MCP tools
 */

export interface ToolExecutionOptions {
	/** Maximum execution time in milliseconds */
	timeout?: number;
	/** Whether to validate input/output schemas */
	validate?: boolean;
	/** Whether to log execution details */
	debug?: boolean;
}

export interface ToolExecutionResult<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
	duration?: number;
	timestamp: string;
}

/**
 * Execute an MCP tool with proper error handling and validation
 */
export async function executeTool<TInput, TOutput>(
	tool: MCPTool<TInput, TOutput>,
	input: unknown,
	context: MCPToolContext,
	options: ToolExecutionOptions = {},
): Promise<ToolExecutionResult<TOutput>> {
	const { timeout = 30000, validate = true, debug = false } = options;

	const startTime = Date.now();

	try {
		// Validate input if enabled
		let validatedInput: TInput;
		if (validate) {
			try {
				validatedInput = tool.inputSchema.parse(input) as TInput;
			} catch (error) {
				if (debug) {
					console.error(
						`[MCP Tool] Input validation failed for ${tool.name}:`,
						error,
					);
				}
				return {
					success: false,
					error: `Invalid input parameters: ${error instanceof Error ? error.message : "Unknown validation error"}`,
					timestamp: new Date().toISOString(),
				};
			}
		} else {
			validatedInput = input as TInput;
		}

		// Execute with timeout
		const executionPromise = tool.handler(validatedInput, context);
		const timeoutPromise = new Promise<never>((_, reject) =>
			setTimeout(() => reject(new Error("Tool execution timeout")), timeout),
		);

		const result = await Promise.race([executionPromise, timeoutPromise]);

		// Validate output if enabled
		let validatedOutput: TOutput;
		if (validate) {
			try {
				validatedOutput = tool.outputSchema.parse(result) as TOutput;
			} catch (error) {
				if (debug) {
					console.error(
						`[MCP Tool] Output validation failed for ${tool.name}:`,
						error,
					);
				}
				return {
					success: false,
					error: `Invalid output format: ${error instanceof Error ? error.message : "Unknown validation error"}`,
					timestamp: new Date().toISOString(),
				};
			}
		} else {
			validatedOutput = result;
		}

		const duration = Date.now() - startTime;

		if (debug) {
			console.log(
				`[MCP Tool] ${tool.name} executed successfully in ${duration}ms`,
			);
		}

		return {
			success: true,
			data: validatedOutput,
			duration,
			timestamp: new Date().toISOString(),
		};
	} catch (error) {
		const duration = Date.now() - startTime;

		if (debug) {
			console.error(`[MCP Tool] ${tool.name} execution failed:`, error);
		}

		return {
			success: false,
			error: error instanceof Error ? error.message : "Unknown execution error",
			duration,
			timestamp: new Date().toISOString(),
		};
	}
}

/**
 * Execute multiple tools in parallel
 */
export async function executeToolsBatch(
	tools: Array<{
		tool: MCPTool<unknown, unknown>;
		input: unknown;
		context: MCPToolContext;
	}>,
	options: ToolExecutionOptions = {},
): Promise<Array<ToolExecutionResult<unknown>>> {
	return Promise.all(
		tools.map(({ tool, input, context }) =>
			executeTool(tool, input, context, options),
		),
	);
}

/**
 * Create a tool execution context from request data
 */
export function createToolContext(
	userId?: string,
	tenantId?: string,
	tenantSlug?: string,
	tenantDomain?: string,
	userRole?: string,
): MCPToolContext {
	return {
		userId,
		tenantId,
		tenantSlug,
		tenantDomain,
		userRole,
	};
}

/**
 * Format tool result for API response
 */
export function formatToolResult<T>(
	result: ToolExecutionResult<T>,
): MCPToolResult<T> {
	return {
		success: result.success,
		data: result.data,
		error: result.error,
		timestamp: result.timestamp,
	};
}

/**
 * Validate tool input against schema
 */
export function validateToolInput<T>(
	schema: z.ZodSchema<T>,
	input: unknown,
): { valid: boolean; data?: T; error?: string } {
	try {
		const data = schema.parse(input);
		return { valid: true, data: data as T };
	} catch (error) {
		return {
			valid: false,
			error: error instanceof Error ? error.message : "Input validation failed",
		};
	}
}

/**
 * Validate tool output against schema
 */
export function validateToolOutput<T>(
	schema: z.ZodSchema<T>,
	output: unknown,
): { valid: boolean; data?: T; error?: string } {
	try {
		const data = schema.parse(output);
		return { valid: true, data: data as T };
	} catch (error) {
		return {
			valid: false,
			error:
				error instanceof Error ? error.message : "Output validation failed",
		};
	}
}

/**
 * Create a safe tool handler with automatic error handling
 */
export function createSafeHandler<TInput, TOutput>(
	handler: (input: TInput, context: MCPToolContext) => Promise<TOutput>,
): (input: TInput, context: MCPToolContext) => Promise<TOutput> {
	return async (input: TInput, context: MCPToolContext): Promise<TOutput> => {
		try {
			return await handler(input, context);
		} catch (error) {
			console.error("[MCP Tool] Handler error:", error);
			throw error;
		}
	};
}

/**
 * Tool execution logger
 */
export class ToolExecutionLogger {
	private logs: Array<{
		toolName: string;
		timestamp: string;
		duration: number;
		success: boolean;
		error?: string;
	}> = [];

	log(
		toolName: string,
		duration: number,
		success: boolean,
		error?: string,
	): void {
		this.logs.push({
			toolName,
			timestamp: new Date().toISOString(),
			duration,
			success,
			error,
		});
	}

	getLogs() {
		return [...this.logs];
	}

	getStats() {
		const total = this.logs.length;
		const successful = this.logs.filter((log) => log.success).length;
		const failed = total - successful;
		const avgDuration =
			total > 0
				? this.logs.reduce((sum, log) => sum + log.duration, 0) / total
				: 0;

		return {
			total,
			successful,
			failed,
			avgDuration,
		};
	}

	clear(): void {
		this.logs = [];
	}
}

// Global logger instance
export const toolExecutionLogger = new ToolExecutionLogger();
