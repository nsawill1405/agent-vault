#!/usr/bin/env node
// Publish a local file as a Vault Platform artifact using the task's gateway
// environment. Dependency-free Node 24 ESM; runs from the read-only snapshot.

import { readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_ARTIFACT_BYTES = 33554432;
const REQUEST_TIMEOUT_MS = 120000;
const MAX_ERROR_BODY_CHARS = 500;
const MAX_FALLBACK_TEXT_CHARS = 500;
const MAX_BASE64_CHARS = Math.ceil(MAX_ARTIFACT_BYTES / 3) * 4;

const CONTENT_TYPES_BY_EXTENSION = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
  ['.svg', 'image/svg+xml'],
  ['.html', 'text/html'],
  ['.htm', 'text/html'],
  ['.txt', 'text/plain'],
  ['.md', 'text/markdown'],
  ['.json', 'application/json'],
  ['.csv', 'text/csv'],
  ['.pdf', 'application/pdf'],
  ['.mp4', 'video/mp4'],
  ['.webm', 'video/webm'],
  ['.mp3', 'audio/mpeg'],
  ['.wav', 'audio/wav'],
  ['.glb', 'model/gltf-binary'],
  ['.gltf', 'model/gltf+json'],
  ['.obj', 'model/obj'],
  ['.stl', 'model/stl'],
  ['.ply', 'model/ply'],
]);

const USAGE = `Usage: node vault-publish-artifact.mjs <file> --title "<title>" [options]

Options:
  --title <text>          Artifact title (defaults to the filename)
  --filename <name>       Display/download filename (defaults to the file basename)
  --description <text>    Optional plain-English description
  --content-type <mime>   Optional MIME type (inferred from the extension when omitted)
  --help                  Show this help

Reads VAULT_GATEWAY_URL and VAULT_GATEWAY_TOKEN from the task environment.
Maximum file size is 32 MB (${MAX_ARTIFACT_BYTES} bytes).
`;

function parseArgs(argv) {
  const options = {
    title: null,
    filename: null,
    description: '',
    contentType: null,
  };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      return { help: true };
    }
    if (!argument.startsWith('--')) {
      positional.push(argument);
      continue;
    }
    const equalsIndex = argument.indexOf('=');
    const flag = equalsIndex >= 0 ? argument.slice(0, equalsIndex) : argument;
    const inlineValue = equalsIndex >= 0 ? argument.slice(equalsIndex + 1) : null;
    const takeValue = () => {
      if (inlineValue !== null) {
        return inlineValue;
      }
      const value = argv[index + 1];
      if (value === undefined || value.startsWith('--')) {
        throw new Error(`missing value for ${flag}`);
      }
      index += 1;
      return value;
    };
    if (flag === '--title') {
      options.title = takeValue();
    } else if (flag === '--filename') {
      options.filename = takeValue();
    } else if (flag === '--description') {
      options.description = takeValue();
    } else if (flag === '--content-type') {
      options.contentType = takeValue();
    } else {
      throw new Error(`unknown option ${flag}`);
    }
  }
  if (positional.length !== 1) {
    throw new Error('expected exactly one <file> argument');
  }
  if (options.title !== null && options.title.trim().length === 0) {
    throw new Error('--title must not be empty');
  }
  if (options.filename !== null && options.filename.trim().length === 0) {
    throw new Error('--filename must not be empty');
  }
  if (options.contentType !== null && options.contentType.trim().length === 0) {
    throw new Error('--content-type must not be empty');
  }
  return {
    filePath: positional[0],
    title: options.title === null ? null : options.title.trim(),
    filename: options.filename === null ? null : options.filename.trim(),
    description: options.description.trim(),
    contentType: options.contentType === null ? null : options.contentType.trim(),
  };
}

function readRuntimeGatewayToken() {
  // DeepSeek Harness strips apiKeyEnv variables from shell tool environments,
  // so fall back to the task-scoped MCP header in the sibling runtime directory.
  const runtimeDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const candidates = [
    {
      path: join(runtimeDir, 'dsh.patch.yml'),
      pattern: /Authorization:\s*['"]?Bearer\s+([^\s'"]+)['"]?/i,
    },
    {
      path: join(runtimeDir, 'opencode.json'),
      pattern: /"Authorization"\s*:\s*"Bearer\s+([^"]+)"/i,
    },
  ];
  for (const candidate of candidates) {
    try {
      const contents = readFileSync(candidate.path, 'utf8');
      const match = candidate.pattern.exec(contents);
      if (match && match[1]) {
        return match[1].trim();
      }
    } catch {
      // Try the next runtime config candidate.
    }
  }
  return '';
}

function resolveGateway() {
  const rawUrl = (process.env.VAULT_GATEWAY_URL ?? '').trim();
  const envToken = (process.env.VAULT_GATEWAY_TOKEN ?? '').trim();
  const token = envToken.length > 0 ? envToken : readRuntimeGatewayToken();
  if (rawUrl.length === 0) {
    throw new Error('VAULT_GATEWAY_URL is not set. Run this helper inside a Vault Platform task container.');
  }
  if (token.length === 0) {
    throw new Error(
      'VAULT_GATEWAY_TOKEN is not set and no task runtime gateway config was found. '
      + 'Run this helper inside a Vault Platform task container.',
    );
  }
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('VAULT_GATEWAY_URL is not a valid URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('VAULT_GATEWAY_URL must use http or https');
  }
  const origin = rawUrl.replace(/\/+$/, '').replace(/\/v1$/, '');
  return { endpoint: `${origin}/mcp/agent`, token };
}

function readArtifactFile(filePath) {
  const resolvedPath = resolve(process.cwd(), filePath);
  let stats;
  try {
    stats = statSync(resolvedPath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`cannot read file ${filePath}: ${detail}`);
  }
  if (!stats.isFile()) {
    throw new Error(`not a regular file: ${filePath}`);
  }
  if (stats.size === 0) {
    throw new Error(`file is empty: ${filePath}`);
  }
  if (stats.size > MAX_ARTIFACT_BYTES) {
    throw new Error(
      `file is ${stats.size} bytes; the maximum is 32 MB (${MAX_ARTIFACT_BYTES} bytes) per artifact`,
    );
  }
  let bytes;
  try {
    bytes = readFileSync(resolvedPath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`cannot read file ${filePath}: ${detail}`);
  }
  if (bytes.length > MAX_ARTIFACT_BYTES) {
    throw new Error(
      `file is ${bytes.length} bytes; the maximum is 32 MB (${MAX_ARTIFACT_BYTES} bytes) per artifact`,
    );
  }
  if (bytes.length === 0) {
    throw new Error(`file is empty: ${filePath}`);
  }
  return bytes;
}

function inferContentType(filename) {
  return CONTENT_TYPES_BY_EXTENSION.get(extname(filename).toLowerCase()) ?? null;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function parseSseEvents(text) {
  const events = [];
  let dataLines = [];
  const flush = () => {
    if (dataLines.length === 0) {
      return;
    }
    const data = dataLines.join('\n').trim();
    dataLines = [];
    if (data.length === 0) {
      return;
    }
    const parsed = parseJson(data);
    if (parsed !== null) {
      events.push(parsed);
    }
  };
  for (const line of text.split(/\r?\n/)) {
    if (line === '') {
      flush();
      continue;
    }
    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  flush();
  return events;
}

function parseRpcBody(rawBody, contentType) {
  const trimmed = rawBody.trim();
  if (trimmed.length === 0) {
    throw new Error('empty response from vault MCP endpoint');
  }
  if (
    contentType.toLowerCase().includes('text/event-stream')
    || trimmed.startsWith('data:')
    || trimmed.startsWith('event:')
  ) {
    const events = parseSseEvents(trimmed);
    if (events.length === 0) {
      throw new Error('could not parse SSE response from vault MCP endpoint');
    }
    for (const event of events) {
      if (event && (event.result !== undefined || event.error !== undefined)) {
        return event;
      }
    }
    return events[events.length - 1];
  }
  const parsed = parseJson(trimmed);
  if (parsed === null) {
    throw new Error('could not parse JSON response from vault MCP endpoint');
  }
  return parsed;
}

function extractResponseError(rawBody) {
  const text = rawBody.trim();
  if (text.length === 0) {
    return '';
  }
  const parsed = parseJson(text);
  if (parsed && typeof parsed === 'object') {
    if (parsed.error && typeof parsed.error.message === 'string') {
      return parsed.error.message.slice(0, MAX_ERROR_BODY_CHARS);
    }
    if (parsed.result && Array.isArray(parsed.result.content)) {
      for (const part of parsed.result.content) {
        if (part && part.type === 'text' && typeof part.text === 'string') {
          return part.text.slice(0, MAX_ERROR_BODY_CHARS);
        }
      }
    }
    if (typeof parsed.message === 'string') {
      return parsed.message.slice(0, MAX_ERROR_BODY_CHARS);
    }
  }
  return text.slice(0, MAX_ERROR_BODY_CHARS);
}

function unwrapRpcResult(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('vault MCP endpoint returned an invalid response');
  }
  if (payload.error !== undefined && payload.error !== null) {
    const code = typeof payload.error.code === 'string' || typeof payload.error.code === 'number'
      ? ` (${payload.error.code})`
      : '';
    const message = typeof payload.error.message === 'string'
      ? payload.error.message
      : JSON.stringify(payload.error);
    throw new Error(`MCP error${code}: ${message}`);
  }
  if (!payload.result || typeof payload.result !== 'object') {
    throw new Error('vault MCP response is missing result');
  }
  const result = payload.result;
  const textParts = [];
  if (Array.isArray(result.content)) {
    for (const part of result.content) {
      if (part && part.type === 'text' && typeof part.text === 'string') {
        textParts.push(part.text);
      }
    }
  }
  const text = textParts.join('\n').trim();
  if (result.isError) {
    throw new Error(`vault_publish_artifact failed: ${text || 'unknown tool error'}`);
  }
  if (text.length > 0) {
    const parsed = parseJson(text);
    if (parsed !== null) {
      return parsed;
    }
  }
  if (result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent;
  }
  if (text.length > 0) {
    return text.slice(0, MAX_FALLBACK_TEXT_CHARS);
  }
  throw new Error('vault_publish_artifact returned no payload');
}

function printPublishedArtifact(payload) {
  if (typeof payload === 'string') {
    console.log(payload);
    return;
  }
  const artifact = payload && typeof payload === 'object' ? (payload.artifact ?? payload) : null;
  if (!artifact || typeof artifact !== 'object') {
    console.log('Artifact published');
    return;
  }
  const id = artifact.id ?? 'unknown';
  const title = artifact.title ?? '';
  const filename = artifact.filename ?? '';
  const size = artifact.sizeBytes ?? artifact.size_bytes ?? artifact.size ?? '';
  const kind = artifact.kind ?? '';
  const contentType = artifact.contentType ?? artifact.content_type ?? '';
  console.log(`Published artifact ${id}`);
  if (typeof artifact.id === 'string' && artifact.id.length > 0) {
    console.log(`artifact_id=${artifact.id}`);
  }
  if (title !== '') {
    console.log(`  title: ${title}`);
  }
  if (filename !== '') {
    console.log(`  filename: ${filename}`);
  }
  if (size !== '') {
    console.log(`  size: ${size} bytes`);
  }
  if (kind !== '') {
    console.log(`  kind: ${kind}`);
  }
  if (contentType !== '') {
    console.log(`  content type: ${contentType}`);
  }
}

async function run(argv) {
  let options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`vault-publish-artifact: ${detail}`);
    console.error(USAGE.trimEnd());
    process.exitCode = 1;
    return;
  }
  if (options.help) {
    process.stdout.write(USAGE);
    return;
  }
  const gateway = resolveGateway();
  const bytes = readArtifactFile(options.filePath);
  const filename = options.filename ?? basename(options.filePath);
  const title = options.title ?? basename(filename);
  const contentType = options.contentType ?? inferContentType(filename);
  const base64 = bytes.toString('base64');
  if (base64.length > MAX_BASE64_CHARS) {
    throw new Error('file is too large to base64 encode for an artifact');
  }
  const toolArguments = { title, filename, content_base64: base64 };
  if (contentType !== null) {
    toolArguments.content_type = contentType;
  }
  if (options.description.length > 0) {
    toolArguments.description = options.description;
  }
  const requestBody = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: 'vault_publish_artifact', arguments: toolArguments },
  });
  let response;
  try {
    response = await fetch(gateway.endpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${gateway.token}`,
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
      },
      body: requestBody,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    if (isTimeout) {
      throw new Error(`request to ${gateway.endpoint} timed out after ${REQUEST_TIMEOUT_MS} ms`);
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`request to ${gateway.endpoint} failed: ${detail}`);
  }
  const rawBody = await response.text();
  if (!response.ok) {
    const detail = extractResponseError(rawBody);
    throw new Error(`HTTP ${response.status} from ${gateway.endpoint}${detail ? `: ${detail}` : ''}`);
  }
  const contentTypeHeader = response.headers.get('content-type') ?? '';
  const payload = parseRpcBody(rawBody, contentTypeHeader);
  const output = unwrapRpcResult(payload);
  printPublishedArtifact(output);
}

async function main() {
  try {
    await run(process.argv.slice(2));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`vault-publish-artifact: ${detail}`);
    process.exitCode = 1;
  }
}

await main();
