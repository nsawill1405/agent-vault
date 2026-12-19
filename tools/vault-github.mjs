#!/usr/bin/env node
// Publish a workspace snapshot to a real GitHub repository branch and open or
// update a pull request through the Vault Platform GitHub write tools.
// Dependency-free Node 24 ESM; runs from the read-only agent-vault snapshot.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_FILES = 2000;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 24 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 600000;
const MAX_ERROR_BODY_CHARS = 500;
const MAX_FALLBACK_TEXT_CHARS = 500;

const SKIPPED_DIRECTORIES = new Set([
  '.git',
  'node_modules',
  '.venv',
  'venv',
  '__pycache__',
  '.cache',
  '.next',
  'dist',
  'build',
  'target',
]);

const SENSITIVE_BASENAMES = new Set(['.DS_Store', 'Thumbs.db', '.env', 'id_rsa', 'id_ed25519']);

const USAGE = `Usage: node vault-github.mjs pr --repo <owner/repo|name> --title "<title>" [options]

Publishes a full snapshot of files to a vault/* branch on GitHub and opens or
updates a pull request. Reads VAULT_GATEWAY_URL and VAULT_GATEWAY_TOKEN from the
task environment (with the same runtime fallback as vault-publish-artifact.mjs).

Options:
  --repo <value>            GitHub repository "owner/name", or a bare name with --create
  --create                  Create the GitHub repo if missing (private by default)
  --owner <owner>           Optional user/org for a bare repo name with --create
  --private                 Make a created repo private (default)
  --public                  Make a created repo public
  --description <text>      Optional description for a created repo
  --dir <path>              Directory snapshot to publish (default current directory)
  --branch <name>           vault/* branch to create/update (default vault/team-create-<timestamp>)
  --base <branch>           PR base branch (default repository default branch)
  --title <text>            Pull request title (required)
  --body <text>             Pull request body
  --commit-message <text>   Commit message (defaults to the PR title)
  --json                    Print the raw result JSON
  --help                    Show this help
`;

function parseArgs(argv) {
  const options = {
    help: false,
    json: false,
    create: false,
    private: true,
    repo: null,
    owner: null,
    description: '',
    dir: '.',
    branch: null,
    base: null,
    title: null,
    body: '',
    commitMessage: null,
  };
  if (argv.length === 0 || argv[0] === '--help' || argv[0] === '-h') {
    return { ...options, help: true };
  }
  if (argv[0] !== 'pr') {
    throw new Error(`unknown command ${argv[0]}; expected pr`);
  }
  for (let index = 1; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--help' || argument === '-h') {
      options.help = true;
      continue;
    }
    if (argument === '--json') {
      options.json = true;
      continue;
    }
    if (argument === '--create') {
      options.create = true;
      continue;
    }
    if (argument === '--private') {
      options.private = true;
      continue;
    }
    if (argument === '--public') {
      options.private = false;
      continue;
    }
    if (!argument.startsWith('--')) {
      throw new Error(`unexpected argument ${argument}`);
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
    if (flag === '--repo') {
      options.repo = takeValue().trim();
    } else if (flag === '--owner') {
      options.owner = takeValue().trim();
    } else if (flag === '--description') {
      options.description = takeValue().trim();
    } else if (flag === '--dir') {
      options.dir = takeValue().trim();
    } else if (flag === '--branch') {
      options.branch = takeValue().trim();
    } else if (flag === '--base') {
      options.base = takeValue().trim();
    } else if (flag === '--title') {
      options.title = takeValue().trim();
    } else if (flag === '--body') {
      options.body = takeValue();
    } else if (flag === '--commit-message') {
      options.commitMessage = takeValue().trim();
    } else {
      throw new Error(`unknown option ${flag}`);
    }
  }
  if (!options.repo) {
    throw new Error('--repo is required');
  }
  if (!options.title) {
    throw new Error('--title is required');
  }
  if (!options.branch) {
    options.branch = `vault/team-create-${Date.now()}`;
  }
  return options;
}

function readRuntimeGatewayToken() {
  const runtimeDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const candidates = [
    { path: join(runtimeDir, 'dsh.patch.yml'), pattern: /Authorization:\s*['"]?Bearer\s+([^\s'"]+)['"]?/i },
    { path: join(runtimeDir, 'opencode.json'), pattern: /"Authorization"\s*:\s*"Bearer\s+([^"]+)"/i },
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
    throw new Error(text || 'unknown tool error');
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
  throw new Error('vault GitHub tool returned no payload');
}

async function callVaultTool(gateway, name, toolArguments) {
  const requestBody = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name, arguments: toolArguments },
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
  return unwrapRpcResult(payload);
}

function isSensitivePath(relativePath) {
  const basename = relativePath.split('/').pop() ?? '';
  if (SENSITIVE_BASENAMES.has(basename)) {
    return true;
  }
  if (basename.startsWith('.env.') && basename !== '.env.example') {
    return true;
  }
  return basename.endsWith('.pem') || basename.endsWith('.key');
}

function gitEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (
      key === 'GIT_CONFIG_COUNT'
      || key === 'GIT_CONFIG_PARAMETERS'
      || /^GIT_CONFIG_(KEY|VALUE)_\d+$/.test(key)
    ) {
      delete env[key];
    }
  }
  return env;
}

function listGitFiles(root) {
  try {
    const env = gitEnv();
    const tracked = execFileSync(
      'git',
      ['-c', 'safe.directory=*', '-C', root, 'ls-files', '-z', '--cached'],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], env },
    );
    const untracked = execFileSync(
      'git',
      ['-c', 'safe.directory=*', '-C', root, 'ls-files', '-z', '--others', '--exclude-standard'],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], env },
    );
    return {
      tracked: tracked.split('\0').filter((entry) => entry.length > 0),
      untracked: untracked.split('\0').filter((entry) => entry.length > 0),
    };
  } catch {
    return null;
  }
}

function walkFiles(root, prefix = '') {
  const entries = [];
  const names = readdirSync(prefix ? join(root, prefix) : root);
  for (const name of names) {
    const relativePath = prefix ? `${prefix}/${name}` : name;
    const absolutePath = join(root, relativePath);
    let stats;
    try {
      stats = statSync(absolutePath);
    } catch {
      continue;
    }
    if (stats.isDirectory()) {
      if (SKIPPED_DIRECTORIES.has(name)) {
        continue;
      }
      entries.push(...walkFiles(root, relativePath));
      continue;
    }
    if (stats.isFile()) {
      entries.push(relativePath);
    }
  }
  return entries;
}

function collectSnapshotFiles(dirOption) {
  const root = resolve(process.cwd(), dirOption);
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    throw new Error(`--dir is not a directory: ${dirOption}`);
  }
  const gitFiles = listGitFiles(root);
  let trackedPaths = new Set();
  let paths = [];
  if (gitFiles && (gitFiles.tracked.length > 0 || gitFiles.untracked.length > 0)) {
    trackedPaths = new Set(gitFiles.tracked.map((entry) => entry.replace(/\\/g, '/')));
    paths = [...gitFiles.tracked, ...gitFiles.untracked];
  } else {
    paths = walkFiles(root);
  }
  const files = [];
  let totalBytes = 0;
  for (const rawPath of paths) {
    const normalized = rawPath.replace(/\\/g, '/');
    if (!normalized) {
      continue;
    }
    const isTracked = trackedPaths.has(normalized);
    const segments = normalized.split('/');
    let isSkipped = false;
    for (const segment of segments) {
      if (segment === '.git' || (!isTracked && SKIPPED_DIRECTORIES.has(segment))) {
        isSkipped = true;
        break;
      }
    }
    if (isSkipped) {
      continue;
    }
    if (!isTracked && isSensitivePath(normalized)) {
      continue;
    }
    const absolutePath = join(root, normalized);
    let stats;
    try {
      stats = statSync(absolutePath);
    } catch {
      continue;
    }
    if (!stats.isFile()) {
      continue;
    }
    if (stats.size > MAX_FILE_BYTES) {
      throw new Error(`${normalized} is ${stats.size} bytes; the per-file limit is ${MAX_FILE_BYTES}`);
    }
    totalBytes += stats.size;
    if (totalBytes > MAX_TOTAL_BYTES) {
      throw new Error(`snapshot exceeds the ${MAX_TOTAL_BYTES} byte total limit`);
    }
    if (files.length >= MAX_FILES) {
      throw new Error(`snapshot exceeds the ${MAX_FILES} file limit`);
    }
    const mode = (stats.mode & 0o111) !== 0 ? '100755' : '100644';
    files.push({
      path: normalized,
      content_base64: readFileSync(absolutePath).toString('base64'),
      mode,
    });
  }
  if (files.length === 0) {
    throw new Error(`no publishable files found in ${dirOption}`);
  }
  return { files, totalBytes };
}

function printResult(result, asJson) {
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  const pr = result.pull_request ?? {};
  console.log(`${pr.created ? 'Pull request opened' : 'Pull request updated'}: #${pr.number} ${pr.url}`);
  console.log(`Repository: ${result.repository?.url ?? ''}`);
  console.log(`Branch: ${result.branch} (${result.base_branch})`);
  console.log(`Commit: ${result.commit_sha}`);
  console.log(`Files published: ${result.files_published} (${result.bytes_published} bytes)`);
}

async function run(argv) {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write(USAGE);
    return;
  }
  const gateway = resolveGateway();
  let owner;
  let repo;
  if (options.repo.includes('/')) {
    const parts = options.repo.split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new Error('--repo must be owner/name or a bare repository name with --create');
    }
    owner = parts[0];
    repo = parts[1];
  } else {
    repo = options.repo;
    owner = options.owner ?? '';
  }
  if (owner && options.create) {
    const ensured = await callVaultTool(gateway, 'github_ensure_repository', {
      name: repo,
      owner,
      private: options.private,
      description: options.description,
    });
    owner = ensured.owner;
    repo = ensured.name;
  } else if (options.create && !options.repo.includes('/')) {
    const ensured = await callVaultTool(gateway, 'github_ensure_repository', {
      name: repo,
      owner: options.owner ?? undefined,
      private: options.private,
      description: options.description,
    });
    owner = ensured.owner;
    repo = ensured.name;
  } else if (!owner) {
    throw new Error('--repo must be owner/name, or use --create with a repository name');
  }
  const snapshot = collectSnapshotFiles(options.dir);
  const toolArguments = {
    owner,
    repo,
    branch: options.branch,
    title: options.title,
    body: options.body,
    files: snapshot.files,
  };
  if (options.base) {
    toolArguments.base_branch = options.base;
  }
  if (options.commitMessage) {
    toolArguments.commit_message = options.commitMessage;
  }
  const result = await callVaultTool(gateway, 'github_publish_pull_request', toolArguments);
  printResult(result, options.json);
}

async function main() {
  try {
    await run(process.argv.slice(2));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`vault-github: ${detail}`);
    console.error(USAGE.trimEnd());
    process.exitCode = 1;
  }
}

await main();
