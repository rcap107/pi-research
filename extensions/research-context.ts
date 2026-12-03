import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
	type ExtensionAPI,
	type ExtensionContext,
	isReadToolResult,
} from "@earendil-works/pi-coding-agent";

const DEFAULT_CONTEXT_PATH = "/Users/rcap/research/context.md";
const WATCHED_SKILLS = ["paper-summarizer", "tool-scout"] as const;
const OUTPUT_SECTION_RE = /^##\s+Output Locations?\b/m;

function getContextPath(): string {
	return (
		process.env.PI_RESEARCH_CONTEXT_PATH ||
		process.env.PI_PAPER_CONTEXT_PATH ||
		DEFAULT_CONTEXT_PATH
	);
}

function isPlainMode(pi: ExtensionAPI): boolean {
	const flagValue = pi.getFlag?.("no-research-context");
	return (
		flagValue === true ||
		process.env.PI_RESEARCH_NO_CONTEXT === "1" ||
		process.env.PI_RESEARCH_NO_CONTEXT?.toLowerCase() === "true"
	);
}

function extractOutputSection(contextText: string): string {
	const match = OUTPUT_SECTION_RE.exec(contextText);
	if (!match) return "";
	return contextText.slice(match.index).trim();
}

function matchWatchedSkillPath(rawPath: unknown): string | null {
	if (typeof rawPath !== "string") return null;
	const normalized = rawPath.replace(/^@/, "").replace(/\\/g, "/");
	for (const skill of WATCHED_SKILLS) {
		if (
			normalized === `${skill}/SKILL.md` ||
			normalized.endsWith(`/${skill}/SKILL.md`)
		) {
			return skill;
		}
	}
	return null;
}

function matchWatchedSkillCommand(text: string): string | null {
	const trimmed = text.trim();
	for (const skill of WATCHED_SKILLS) {
		if (new RegExp(`^/skill:${skill}(?:\\s|$)`).test(trimmed)) {
			return skill;
		}
	}
	return null;
}

async function loadResearchContext(): Promise<string | null> {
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

function formatContextBlock(
	contextText: string,
	ctx: ExtensionContext,
	skillName: string,
	plain: boolean,
): string {
	const contextPath = getContextPath();
	if (plain) {
		const outputRules = extractOutputSection(contextText);
		const parts = [
			`<!-- Plain summary mode enabled for ${skillName} (product/research lens omitted) -->`,
			"## Summary Mode: Plain (General / Standalone)",
			"Summarize and evaluate this source objectively on its own merits. Do NOT compare it against a specific internal product, harness, benchmark, or library stack. Keep Practical Implications general for practitioners, and omit product-specific positioning/relevance framing.",
		];
		if (outputRules) {
			parts.push(outputRules);
		}
		parts.push(formatSessionMetadata(ctx));
		parts.push(
			"Follow the output location, Obsidian formatting, session-linking, and living-note update instructions above, while keeping the analysis itself general and standalone.",
		);
		return parts.join("\n\n");
	}

	return [
		`<!-- Research context loaded from ${contextPath} for ${skillName} -->`,
		contextText,
		formatSessionMetadata(ctx),
		"Apply this research context when evaluating Practical Implications, Relevance to us, and Action, and follow all output, formatting, session-linking, and living-note update instructions specified in it.",
	].join("\n\n");
}

export default function researchContextExtension(pi: ExtensionAPI) {
	pi.registerFlag("no-research-context", {
		description:
			"Skip the product/research lens for paper-summarizer and tool-scout (keep Obsidian output & session links)",
		type: "boolean",
		default: false,
	});

	let pendingSkillCommand: string | null = null;

	pi.on("session_start", async () => {
		pendingSkillCommand = null;
	});

	// Path 1: User explicitly runs /skill:paper-summarizer or /skill:tool-scout
	pi.on("input", async (event) => {
		if (event.source !== "extension") {
			const matched = matchWatchedSkillCommand(event.text);
			if (matched) {
				pendingSkillCommand = matched;
			}
		}
		return { action: "continue" };
	});

	pi.on("before_agent_start", async (event, ctx) => {
		if (!pendingSkillCommand) return;
		const skillName = pendingSkillCommand;
		pendingSkillCommand = null;

		if (event.messageType !== "user") return;

		const contextText = await loadResearchContext();
		if (!contextText) {
			if (ctx.hasUI) {
				ctx.ui.notify(`Research context file not found: ${getContextPath()}`, "warning");
			}
			return;
		}

		const plain = isPlainMode(pi);
		if (ctx.hasUI) {
			ctx.ui.notify(
				plain
					? `Loaded Obsidian/session rules (plain mode) for ${skillName}`
					: `Loaded research context for ${skillName}`,
				"info",
			);
		}

		return {
			message: {
				customType: "research-context",
				content: formatContextBlock(contextText, ctx, skillName, plain),
				display: false,
			},
		};
	});

	// Path 2: Model loads a watched skill via the read tool
	pi.on("tool_result", async (event, ctx) => {
		if (!isReadToolResult(event) || event.isError) return;
		const skillName = matchWatchedSkillPath(event.input.path);
		if (!skillName) return;

		const offset = event.input.offset;
		if (typeof offset === "number" && offset > 1) return;

		const contextText = await loadResearchContext();
		if (!contextText) {
			if (ctx.hasUI) {
				ctx.ui.notify(`Research context file not found: ${getContextPath()}`, "warning");
			}
			return;
		}

		const plain = isPlainMode(pi);
		if (ctx.hasUI) {
			ctx.ui.notify(
				plain
					? `Loaded Obsidian/session rules (plain mode) for ${skillName}`
					: `Loaded research context for ${skillName}`,
				"info",
			);
		}

		return {
			content: [
				...event.content,
				{
					type: "text",
					text: `\n\n---\n\n${formatContextBlock(contextText, ctx, skillName, plain)}`,
				},
			],
		};
	});
}
