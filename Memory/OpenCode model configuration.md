---
title: OpenCode model configuration
type: memory
tags:
  - memory
  - opencode
  - models
---

# OpenCode model configuration

- OpenCode 2.5.1 caps the model `limit.output` it sends on the wire at 256000 tokens; set the provider request body override directly to reach a documented ceiling such as DeepSeek V4.1 Flash 1214's 393216 (`body.max_output_tokens` for the Responses provider, `body.max_completion_tokens` for OpenAI-compatible Chat Completions).
- Auto-compaction triggers at `window - round(window * buffer%)`; with a 1M window, `buffer: "42%"` gives trigger 580000 and reserve 420000, leaving room for the 393216-token output ceiling. Check the effective values from a session's context usage endpoint, not only from config parsing.
- For reasoning-effort models, set `settings.reasoningEffort` on the model (`options.reasoningEffort` in a legacy `provider` config) and verify it appears as `reasoning_effort` on the wire; custom provider models in the v2 config use `capabilities.reasoning: { supported: true }`, not the legacy `reasoning: true` or `tool_call` fields.
- A custom provider's catalog `chunkTimeout` can be shorter than the DeepSeek-recommended 15 minutes; override it in provider `settings` (`chunkTimeout: 900000`, `headerTimeout: 600000`) and remember chat gateways that forward the OpenAI body verbatim will pass these body fields upstream unchanged.
- T3 Code 0.1.18 exposes custom OpenAI-compatible gateways through its OpenCode instance: add top-level `providers.<id>` in `~/.config/opencode/opencode.json`, import the key with `opencode auth import` (`integrationID: <id>`, `value: { type: "key", key }`), run `opencode reload`, then refresh T3 with `orchestrator_capabilities({ refresh: true })`. T3 lists model ids as `<id>/<model>` under `providerInstanceId: "opencode"`; CrowLLM uses `https://crowllm.com/v1` with `max_tokens` and `reasoning_content`.

## Related

- [[Memory Index]]
