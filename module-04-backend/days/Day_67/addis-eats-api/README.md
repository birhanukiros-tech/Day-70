
# Day 67 — AI Model Integration

## Overview
Implemented an AI-powered support triage system for Addis Eats. It classifies customer support messages by category and urgency using a replaceable AI service.

## Features
- `AiService` interface for provider independence.
- `FakeAiService` works without an API key or network.
- `ProviderAiService` integrates with OpenAI.
- AI provider selected through the `AI_SERVICE` injection token.
- System prompt loaded from `prompts/triage.system.md`.
- Asynchronous classification; POST responds immediately.
- DTO validation for categories and urgency.
- Fallback for invalid JSON, invented categories, and AI failures.
- Prompt-injection pattern detection.
- Customer name and phone are excluded from AI input.
- Provider timeout and maximum token limit.
- Logging of latency and input/output token counts.

## API Endpoints

### Create Support Message
`POST /api/v1/support-messages`

Example request:

```json
{
  "message": "My delivery has not arrived",
  "customerName": "Test Customer",
  "phone": "0912345678"
}
```

Returns HTTP 201 with a pending support record.

### Retrieve Support Message
`GET /api/v1/support-messages/:id`

Returns the support message and its current classification status.

## Configuration

Optional environment variables:

- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default: `gpt-4o-mini`)

Without an API key, the application automatically uses `FakeAiService`.

## Evaluation Results

| Check | Result |
|---|---|
| Classification cases | 18/20 |
| Classification accuracy | 90% |
| Injection cases | 6/6 |
| Invalid JSON fallback | Passed |
| Invented category fallback | Passed |
| Customer data privacy | Passed |
| Build | Passed |
| Tests | Passed |

## Running the Project

```bash
npm run start:dev
```

Run the build:

```bash
npm run build
```

Run tests:

```bash
npm test
```
