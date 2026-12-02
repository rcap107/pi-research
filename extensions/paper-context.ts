import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
	type ExtensionAPI,
	type ExtensionContext,
	isReadToolResult,
} from "@earendil-works/pi-coding-agent";

const DEFAULT_CONTEXT_PATH = "/Users/rcap/research/context.md";
const SKILL_NAME = "paper-summarizer";

function getContextPath(): string {
	return process.env.PI_PAPER_CONTEXT_PATH || DEFAULT_CONTEXT_PATH;
}

function isPaperSummarizerSkillPath(rawPath: unknown): boolean {
	if (typeof rawPath !== "string") return false;
	const normalized = rawPath.replace(/^@/, "").replace(/\\/g, "/");
	return (
		normalized === `${SKILL_NAME}/SKILL.md` ||
		normalized.endsWith(`/${SKILL_NAME}/SKILL.md`)
	);
}

function isPaperSummarizerCommand(text: string): boolean {
	return new RegExp(`^/skill:${SKILL_NAME}(?:\\s|$)`).test(text.trim());
}

async function loadPaperContext(): Promise<string | null> {
	const contextPath = getContextPath();
	try {
		const content = await readFile(contextPath, "utf8");
		const trimmed = content.trim();
		return trimmed.length > 0 ? trimmed : null;
	} catch {
		return null;
	}
}

function formatSessionMetadata(ctx: ExtensionContext): string {
	const sessionId = ctx.sessionManager.getSessionId();
	const sessionFile = ctx.sessionManager.getSessionFile();
	const cwd = ctx.sessionManager.getCwd();

	const lines = [
		"## Current Pi Harness Session",
		`- **Session ID:** \`${sessionId}\``,
		`- **Working directory:** \`${cwd}\``,
	];

	if (sessionFile) {
		const fileUrl = pathToFileURL(sessionFile).href;
		lines.push(`- **Session file:** \`${sessionFile}\``);
		lines.push(`- **Session log URL:** ${fileUrl}`);
		lines.push(`- **Resume command:** \`pi --session "${sessionFile}"\``);
	} else {
		lines.push("- **Session file:** ephemeral (not persisted)");
	}

	return lines.join("\n");
}

function formatContextBlock(contextText: string, ctx: ExtensionContext): string {
	const contextPath = getContextPath();
	return [
		`<!-- Research context loaded from ${contextPath} -->`,
		contextText,
		formatSessionMetadata(ctx),
		"Apply this research context when writing the Practical Implications, Relevance to us, and Action sections of the paper summary, and follow all output, formatting, session-linking, and living-note update instructions specified in it.",
	].join("\n\n");
}

export default function paperContextExtension(pi: ExtensionAPI) {
	let pendingSkillCommand = false;

	pi.on("session_start", async () => {
		pendingSkillCommand = false;
	});

	// Path 1: User explicitly runs /skill:paper-summarizer ...
	pi.on("input", async (event) => {
		if (event.source !== "extension" && isPaperSummarizerCommand(event.text)) {
			pendingSkillCommand = true;
		}
		return { action: "continue" };
	});

	pi.on("before_agent_start", async (event, ctx) => {
		if (!pendingSkillCommand) return;
		pendingSkillCommand = false;

		if (event.messageType !== "user") return;

		const contextText = await loadPaperContext();
		if (!contextText) {
			if (ctx.hasUI) {
				ctx.ui.notify(`Paper context file not found: ${getContextPath()}`, "warning");
			}
			return;
		}

		if (ctx.hasUI) {
			ctx.ui.notify("Loaded research context for paper-summarizer", "info");
		}

		return {
			message: {
				customType: "paper-context",
				content: formatContextBlock(contextText, ctx),
				display: false,
			},
		};
	});

	// Path 2: Model loads the paper-summarizer skill via the read tool
	pi.on("tool_result", async (event, ctx) => {
		if (!isReadToolResult(event) || event.isError) return;
		if (!isPaperSummarizerSkillPath(event.input.path)) return;

		const offset = event.input.offset;
		if (typeof offset === "number" && offset > 1) return;

		const contextText = await loadPaperContext();
		if (!contextText) {
			if (ctx.hasUI) {
				ctx.ui.notify(`Paper context file not found: ${getContextPath()}`, "warning");
			}
			return;
		}

		if (ctx.hasUI) {
			ctx.ui.notify("Loaded research context for paper-summarizer", "info");
		}

		return {
			content: [
				...event.content,
				{
					type: "text",
					text: `\n\n---\n\n${formatContextBlock(contextText, ctx)}`,
				},
			],
		};
	});
}
