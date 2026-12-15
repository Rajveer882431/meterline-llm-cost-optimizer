# Model quality tiers

Tier 1 is frontier, tier 2 advanced, tier 3 balanced, and tier 4 compact. Placements are task-specific and conservative.

| Model | Tier | Source | Judgment |
|---|---|---|---|
| GPT-6.3 Astra | 1 | [OpenAI models](https://developers.openai.com/api/docs/models) | Flagship reasoning baseline. |
| GPT-6.2 Sol | 2 | [OpenAI models](https://developers.openai.com/api/docs/models) | Advanced general-purpose model. |
| GPT-6 Luna | 3; agentic 4 | [OpenAI models](https://developers.openai.com/api/docs/models) | Compact speed model; excluded from agentic frontier assumptions. |
| Claude Opus 5.5 | 1 | [Anthropic models](https://platform.claude.com/docs/en/about-claude/models) | Frontier reasoning and coding. |
| Claude Sonnet 5.5 | 2 | [Anthropic models](https://platform.claude.com/docs/en/about-claude/models) | Advanced general-purpose option. |
| Claude Haiku 5.5 | 3; agentic 4 | [Anthropic models](https://platform.claude.com/docs/en/about-claude/models) | Efficient bounded-task model. |
| Gemini 4 Carbon | 1 | [Gemini models](https://ai.google.dev/gemini-api/docs/models) | Strongest reasoning and agentic placement. |
| Gemini 4 Neon | 2 | [Gemini models](https://ai.google.dev/gemini-api/docs/models) | Advanced fast end-to-end model. |
| Gemini 4 Hydrogen | 3; agentic 4 | [Gemini models](https://ai.google.dev/gemini-api/docs/models) | Efficient everyday coding and agentic workflows. |
| Mistral Large 4 | 1 | [Mistral models](https://docs.mistral.ai/models) | Generalist flagship. |
| Mistral Small 4 | 2 | [Mistral models](https://docs.mistral.ai/models) | Advanced generalist. |
| Ministral 3 (3B) | 3; agentic 4 | [Mistral models](https://docs.mistral.ai/models) | Compact model for bounded tasks. |
| DeepSeek V4 Pro | 1 | [DeepSeek models](https://api-docs.deepseek.com/quick_start/pricing) | Reasoning flagship. |
| DeepSeek V4 Flash | 2 | [DeepSeek models](https://api-docs.deepseek.com/quick_start/pricing) | Advanced fast model. |
| DeepSeek Flash | 3; agentic 4 | [DeepSeek models](https://api-docs.deepseek.com/quick_start/pricing) | Cost-efficient model; not assumed for broad agents. |
| GPT OSS 120B (Groq) | 2 | [Groq models](https://console.groq.com/docs/models) | Strong hosted open-weight model, but kept below frontier-only tier. |
| Qwen3.8 27B (Groq) | 2 | [Groq models](https://console.groq.com/docs/models) | Advanced open-weight option. |
| GPT OSS 20B (Groq) | 3; agentic 4 | [Groq models](https://console.groq.com/docs/models) | Compact open-weight model. |

These tiers are a conservative starting point, not a production quality guarantee. Teams should validate exact prompts against their own evaluation set before routing traffic.
