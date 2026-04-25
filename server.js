const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { generatePromptPackage } = require('./ai/prompt-builder');

loadEnv();

const PORT = Number(process.env.PORT || 3000);
const API_BASE = 'https://api.kie.ai';
const CREATE_TASK_PATH = '/api/v1/jobs/createTask';
const TASK_DETAIL_PATH = '/api/v1/jobs/recordInfo';
const PUBLIC_DIR = __dirname;
const jobs = new Map();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === 'POST' && url.pathname === '/api/poster/prompt') {
      return handlePrompt(req, res);
    }

    if (req.method === 'POST' && url.pathname === '/api/poster/tasks') {
      return handleCreateTask(req, res);
    }

    if (req.method === 'GET' && url.pathname.startsWith('/api/poster/tasks/')) {
      return handleGetTask(req, res, url.pathname.split('/').pop());
    }

    if (req.method === 'GET' && url.pathname === '/api/config') {
      return sendJson(res, 200, {
        configured: Boolean(process.env.KIE_API_KEY),
        apiBase: API_BASE,
        maskedKey: maskApiKey(process.env.KIE_API_KEY || '')
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/config') {
      return handleSaveConfig(req, res);
    }

    return serveStatic(url.pathname, res);
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: '服务器内部错误', detail: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`儿童识字小报生成器已启动: http://localhost:${PORT}`);
});

async function handlePrompt(req, res) {
  const body = await readJsonBody(req);
  const result = generatePromptPackage({
    theme: body.theme,
    title: body.title,
    vocabulary: body.vocabulary
  });

  return sendJson(res, 200, result);
}

async function handleSaveConfig(req, res) {
  const body = await readJsonBody(req);
  const apiKey = String(body.apiKey || '').trim();

  if (!apiKey) {
    return sendJson(res, 400, { error: 'API 密钥不能为空。' });
  }

  writeEnvValue('KIE_API_KEY', apiKey);
  process.env.KIE_API_KEY = apiKey;

  return sendJson(res, 200, {
    configured: true,
    maskedKey: maskApiKey(apiKey),
    message: 'API 密钥已保存到本地 .env 文件。'
  });
}

async function handleCreateTask(req, res) {
  if (!process.env.KIE_API_KEY) {
    return sendJson(res, 400, { error: '未检测到 KIE_API_KEY，请先在本地 .env 文件中配置 API 密钥。' });
  }

  const body = await readJsonBody(req);
  const promptMarkdown = String(body.promptMarkdown || '').trim();
  const aspectRatio = String(body.aspectRatio || '3:4').trim();
  const resolution = String(body.resolution || '1K').trim();
  const outputFormat = String(body.outputFormat || 'png').trim();

  if (!promptMarkdown) {
    return sendJson(res, 400, { error: 'promptMarkdown 不能为空。' });
  }

  const payload = {
    model: 'nano-banana-pro',
    input: {
      prompt: promptMarkdown,
      image_input: [],
      aspect_ratio: aspectRatio,
      resolution: resolution,
      output_format: outputFormat
    }
  };

  const apiResponse = await fetchJson(`${API_BASE}${CREATE_TASK_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.KIE_API_KEY}`
    },
    body: JSON.stringify(payload)
  });

  if (!apiResponse.ok || apiResponse.data?.code !== 200) {
    return sendJson(res, apiResponse.status || 500, {
      error: mapProviderError(apiResponse.data?.code),
      detail: apiResponse.data?.msg || apiResponse.data?.message || '创建任务失败'
    });
  }

  const providerTaskId = apiResponse.data.data.taskId;
  const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  jobs.set(jobId, {
    jobId,
    providerTaskId,
    status: 'queued',
    imageUrl: '',
    errorMessage: '',
    createdAt: Date.now()
  });

  return sendJson(res, 200, {
    jobId,
    providerTaskId,
    status: 'queued'
  });
}

async function handleGetTask(req, res, jobId) {
  const job = jobs.get(jobId);
  if (!job) {
    return sendJson(res, 404, { error: '任务不存在。' });
  }

  if (!process.env.KIE_API_KEY) {
    return sendJson(res, 400, { error: '未检测到 KIE_API_KEY，请先在本地 .env 文件中配置 API 密钥。' });
  }

  const apiUrl = new URL(`${API_BASE}${TASK_DETAIL_PATH}`);
  apiUrl.searchParams.set('taskId', job.providerTaskId);

  const apiResponse = await fetchJson(apiUrl.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${process.env.KIE_API_KEY}`
    }
  });

  if (!apiResponse.ok || apiResponse.data?.code !== 200) {
    return sendJson(res, apiResponse.status || 500, {
      error: mapProviderError(apiResponse.data?.code),
      detail: apiResponse.data?.msg || apiResponse.data?.message || '查询任务失败'
    });
  }

  const providerData = apiResponse.data.data || {};
  const mapped = mapProviderState(providerData.state, providerData.failMsg);
  const imageUrl = extractImageUrl(providerData.resultJson);

  const updatedJob = {
    ...job,
    status: mapped.status,
    imageUrl,
    errorMessage: mapped.errorMessage,
    providerState: providerData.state || ''
  };

  jobs.set(jobId, updatedJob);

  return sendJson(res, 200, updatedJob);
}

function serveStatic(pathname, res) {
  const normalizedPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(PUBLIC_DIR, normalizedPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: '禁止访问。' });
  }

  fs.readFile(filePath, (error, file) => {
    if (error) {
      return sendJson(res, 404, { error: '文件不存在。' });
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(file);
  });
}

function mapProviderState(state, failMsg) {
  const normalized = String(state || '').toLowerCase();

  if (normalized === 'success' || normalized === 'succeed' || normalized === 'completed') {
    return { status: 'succeeded', errorMessage: '' };
  }

  if (normalized === 'fail' || normalized === 'failed' || normalized === 'error') {
    return { status: 'failed', errorMessage: failMsg || '图片生成失败。' };
  }

  if (normalized === 'timeout') {
    return { status: 'timeout', errorMessage: '生成超时，请稍后重试。' };
  }

  return { status: 'processing', errorMessage: '' };
}

function extractImageUrl(resultJson) {
  if (!resultJson) {
    return '';
  }

  try {
    const parsed = typeof resultJson === 'string' ? JSON.parse(resultJson) : resultJson;
    if (Array.isArray(parsed.resultUrls) && parsed.resultUrls.length > 0) {
      return parsed.resultUrls[0];
    }
    if (Array.isArray(parsed.result_urls) && parsed.result_urls.length > 0) {
      return parsed.result_urls[0];
    }
    return '';
  } catch {
    return '';
  }
}

function mapProviderError(code) {
  switch (Number(code)) {
    case 401:
      return '服务配置异常，请检查 API 密钥。';
    case 402:
      return '额度不足，暂时无法生成图片。';
    case 408:
      return '生成超时，请稍后重试。';
    case 422:
      return '输入参数不合法，请检查提示词或生成参数。';
    case 429:
      return '请求过于频繁，请稍后再试。';
    case 455:
      return '服务维护中，请稍后再试。';
    case 500:
    case 501:
      return '图片生成失败，请调整提示词后重试。';
    default:
      return '调用图片生成接口失败。';
  }
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('请求体过大'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  let data;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  return {
    ok: response.ok,
    status: response.status,
    data
  };
}

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function writeEnvValue(key, value) {
  const envPath = path.join(__dirname, '.env');
  const sanitizedValue = String(value).replace(/\r?\n/g, '').trim();
  const line = `${key}=${sanitizedValue}`;

  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(envPath, `${line}\n`, 'utf8');
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  let replaced = false;
  const nextLines = lines.map((currentLine) => {
    if (currentLine.startsWith(`${key}=`)) {
      replaced = true;
      return line;
    }
    return currentLine;
  }).filter((currentLine, index, array) => !(index === array.length - 1 && currentLine === ''));

  if (!replaced) {
    nextLines.push(line);
  }

  fs.writeFileSync(envPath, `${nextLines.join('\n')}\n`, 'utf8');
}

function maskApiKey(apiKey) {
  const value = String(apiKey || '').trim();
  if (!value) {
    return '';
  }

  if (value.length <= 8) {
    return '*'.repeat(value.length);
  }

  return `${value.slice(0, 4)}${'*'.repeat(Math.max(4, value.length - 8))}${value.slice(-4)}`;
}
