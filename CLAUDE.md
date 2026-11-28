# Wicked Ages — working rules for Claude

## Models
- **Planning:** Sonnet 5.5. Do all planning (plan mode, Plan subagent, research-to-plan steps) with `model: "sonnet"` (claude-sonnet-5-5).
- **Execution and complex tasks:** Opus 5.5 at high effort (session default, set in `.claude/settings.json`).
- **Eyes and ears:** Gemini 4 Neon (`gemini-4-neon`, Antigravity provider via T3 `delegate_task`). Use it for perception: looking at images, renders, logos, thumbnails and video frames; listening to voiceover, music and audio; reviewing reference videos; checking visual quality. Opus acts on what Neon reports.

## Context
- Auto-compact at 250k tokens (`autoCompactWindow: 250000` in `.claude/settings.json`).

## Continuity
- If `handoff.md` exists in the project root, read it first: it holds the current state of in-progress work.
- Keep `handoff.md` updated during long work so a reset session can continue.

## Project
- The project record lives in `Wicked Ages.zip` → `Wicked Ages/PROJECT.md` (channel, brand identity, logo kit, next steps).
- **Master Short Production Workflow & Decision Bible:** Always read `03 Production/PRODUCTION_WORKFLOW.md` before starting any new video — it locks our finalized visual clarity, typography, keying/slicing, foreground props, SenseVoice alignment, stereo BGM/SFX mix, Flow prompt templates, and reusable asset kit from Video 1 (*01 Cadaver Synod Short*).
- Folders: `01 Branding`, `02 Scripts`, `03 Production`.
