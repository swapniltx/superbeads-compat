import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function extractAndStripFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { frontmatter: {}, content };

  const frontmatter = {};
  for (const line of match[1].split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, "");
      frontmatter[key] = value;
    }
  }

  return { frontmatter, content: match[2] };
}

function readSkillBody(skillsDir, skillName) {
  const filePath = path.join(skillsDir, skillName, "SKILL.md");
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  return extractAndStripFrontmatter(raw).content;
}

function normalizePath(input) {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed === "~") return os.homedir();
  if (trimmed.startsWith("~/")) return path.join(os.homedir(), trimmed.slice(2));
  return path.resolve(trimmed);
}

export const BeadsSuperpowersCompatPlugin = async () => {
  const compatSkillsDir = path.resolve(__dirname, "../skills");
  const envSuperpowersPath = normalizePath(process.env.SUPERPOWERS_SKILLS_PATH);

  const readAgentsGuide = () => {
    const candidates = [
      path.join(process.cwd(), "AGENTS.md"),
      path.join(process.cwd(), ".opencode", "AGENTS.md")
    ];

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate, "utf8");
      }
    }

    return null;
  };

  const buildBootstrap = () => {
    const compatCore = readSkillBody(compatSkillsDir, "using-superbeads");
    if (!compatCore) return null;
    const agentsGuide = readAgentsGuide();
    const beadsManagedByAgents = Boolean(
      agentsGuide &&
      (agentsGuide.includes("BEGIN BEADS INTEGRATION") ||
        agentsGuide.includes("Use `bd` for ALL task tracking") ||
        agentsGuide.includes("This project uses **bd") )
    );

    const superpowersHint = envSuperpowersPath
      ? `\nSuperpowers skills hint: ${envSuperpowersPath}`
      : "\nSuperpowers skills hint: install superpowers plugin alongside this plugin.";

    return `<EXTREMELY_IMPORTANT>
You are running with the Beads + Superpowers compatibility bootstrap.

The using-superbeads skill content is included below and must be treated as already loaded.

${compatCore}

Precedence policy:
1) Project AGENTS.md rules (if present)
2) using-superbeads policy
3) superpowers process skills

Conflict resolution:
- If any superpowers workflow suggests markdown task tracking, use Beads (bd) instead.
- If project AGENTS.md says to use Beads for tracking, do not use TodoWrite/markdown TODOs as source of truth.
- Superpowers remains valid for process discipline (brainstorming/debugging/verification), not task-state storage.

Project Beads integration detected: ${beadsManagedByAgents ? "yes" : "no"}

Tool mapping:
- Skill loading: use native skill tool
- Task orchestration: use Task/subagent system
- Task-state tracking: use bd commands
- Source of truth for execution state: Beads entities, not markdown docs
${superpowersHint}
</EXTREMELY_IMPORTANT>`;
  };

  return {
    config: async (config) => {
      config.skills = config.skills || {};
      config.skills.paths = config.skills.paths || [];

      if (!config.skills.paths.includes(compatSkillsDir)) {
        config.skills.paths.push(compatSkillsDir);
      }

      if (envSuperpowersPath && !config.skills.paths.includes(envSuperpowersPath)) {
        config.skills.paths.push(envSuperpowersPath);
      }
    },

    "experimental.chat.system.transform": async (_input, output) => {
      const bootstrap = buildBootstrap();
      if (!bootstrap) return;
      output.system ||= [];
      output.system.push(bootstrap);
    }
  };
};
