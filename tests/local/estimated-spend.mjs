import assert from 'node:assert/strict';
import { calculateCostFromTokens, getPricingForModel } from '../../open-sse/providers/pricing.js';

const sol = getPricingForModel('codex', 'gpt-6.2-sol[1m]');
assert.deepEqual(sol, getPricingForModel('codex', 'gpt-6.2-sol'));
assert.ok(Math.abs(calculateCostFromTokens({ prompt_tokens: 300_000, cached_tokens: 250_000,
  completion_tokens: 1000, reasoning_tokens: 700 }, sol, 'gpt-6.2-sol[1m]') - 0.265) < 1e-12);

const haiku = getPricingForModel('claude', 'claude-haiku-5-5[1m]');
assert.deepEqual(haiku, getPricingForModel('claude', 'claude-haiku-5-5'));
assert.ok(Math.abs(calculateCostFromTokens({ prompt_tokens: 110_000, cached_tokens: 90_000,
  cache_creation_input_tokens: 10_000, cache_creation_1h_input_tokens: 4_000,
  completion_tokens: 1000 }, haiku, 'claude-haiku-5-5[1m]') - 0.01975) < 1e-12);
