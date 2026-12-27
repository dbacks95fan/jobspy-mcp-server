// Copyright (c) 2026 DPSystems, LLC.
// ABOUTME: Loads every MCP prompt through a real client and server pair, so a message shape
// ABOUTME: the protocol rejects fails here instead of when someone picks the prompt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import * as prompts from '../src/prompts/index.js';

async function connect(t) {
  const server = new McpServer({ name: 'prompts-test', version: '0.0.0' });
  prompts.searchJobsPrompt(server);
  prompts.jobRecommendationsPrompt(server);
  prompts.resumeFeedbackPrompt(server);
  const client = new Client({ name: 'prompts-test-client', version: '0.0.0' });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  t.after(() => client.close());
  return client;
}

for (const name of ['search_jobs', 'job_recommendations', 'resume_feedback']) {
  test(`the ${name} prompt loads and uses every argument`, async (t) => {
    const client = await connect(t);
    const { prompts: listed } = await client.listPrompts();
    const prompt = listed.find((p) => p.name === name);
    assert.ok(prompt, `${name} is not registered`);

    const args = Object.fromEntries(prompt.arguments.map((a) => [a.name, `value-of-${a.name}`]));
    const { messages } = await client.getPrompt({ name, arguments: args });
    const text = messages.map((m) => m.content.text).join('\n');

    for (const value of Object.values(args)) {
      assert.ok(text.includes(value), `${value} is missing from the prompt`);
    }
    assert.doesNotMatch(text, /\{\{|undefined/, 'the prompt has an unfilled blank');
  });
}
