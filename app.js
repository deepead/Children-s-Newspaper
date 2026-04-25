const themeInput = document.getElementById('themeInput');
const titleInput = document.getElementById('titleInput');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyButton = document.getElementById('saveApiKeyButton');
const generatePromptButton = document.getElementById('generatePromptButton');
const shuffleVocabularyButton = document.getElementById('shuffleVocabularyButton');
const resetVocabularyButton = document.getElementById('resetVocabularyButton');
const copyPromptButton = document.getElementById('copyPromptButton');
const generateImageButton = document.getElementById('generateImageButton');

const configStatus = document.getElementById('configStatus');
const configBadge = document.getElementById('configBadge');
const messageBox = document.getElementById('messageBox');
const promptOutput = document.getElementById('promptOutput');
const taskStatus = document.getElementById('taskStatus');
const taskMessage = document.getElementById('taskMessage');
const imageResult = document.getElementById('imageResult');
const resultImage = document.getElementById('resultImage');
const downloadLink = document.getElementById('downloadLink');
const vocabularyCards = document.getElementById('vocabularyCards');

const coreList = document.getElementById('coreList');
const itemsList = document.getElementById('itemsList');
const environmentList = document.getElementById('environmentList');

const aspectRatioSelect = document.getElementById('aspectRatioSelect');
const resolutionSelect = document.getElementById('resolutionSelect');
const outputFormatSelect = document.getElementById('outputFormatSelect');

let state = {
  vocabulary: {
    core: [],
    items: [],
    environment: []
  },
  defaultVocabulary: {
    core: [],
    items: [],
    environment: []
  },
  promptMarkdown: '',
  activeJobId: '',
  pollTimer: null,
  pollStartedAt: 0
};

boot();

async function boot() {
  bindEvents();
  await checkConfig();
}

function bindEvents() {
  saveApiKeyButton.addEventListener('click', handleSaveApiKey);
  generatePromptButton.addEventListener('click', handleGeneratePrompt);
  shuffleVocabularyButton.addEventListener('click', handleGeneratePrompt);
  resetVocabularyButton.addEventListener('click', handleResetVocabulary);
  copyPromptButton.addEventListener('click', handleCopyPrompt);
  generateImageButton.addEventListener('click', handleGenerateImage);
}

async function checkConfig() {
  try {
    const response = await fetch('/api/config');
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '读取配置失败');
    }

    if (data.maskedKey) {
      apiKeyInput.value = data.maskedKey;
    }

    updateConfigState(Boolean(data.configured), data.configured
      ? '已检测到本地 API 配置，可以直接生成图片。'
      : '请先在上方输入并保存 API 密钥。');
  } catch {
    updateConfigState(false, '无法检测本地配置，请先启动本地服务。');
  }
}

async function handleSaveApiKey() {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey || apiKey.includes('*')) {
    setMessage('请输入新的完整 API Key 后再保存。', 'error');
    return;
  }

  saveApiKeyButton.disabled = true;

  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '保存 API Key 失败');
    }

    apiKeyInput.value = data.maskedKey || '';
    updateConfigState(true, data.message || 'API 密钥已保存。');
    setMessage('API 密钥已保存到本地 .env 文件。', 'success');
  } catch (error) {
    setMessage(error.message, 'error');
  } finally {
    saveApiKeyButton.disabled = false;
  }
}

async function handleGeneratePrompt() {
  const theme = themeInput.value.trim();
  const title = titleInput.value.trim();

  if (!theme || !title) {
    setMessage('请先填写主题/场景和标题。', 'error');
    return;
  }

  setMessage('正在生成识字词汇和 Prompt...', 'warn');

  try {
    const response = await fetch('/api/poster/prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme, title })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || '生成 Prompt 失败');
    }

    state.vocabulary = cloneVocabulary(data.vocabulary);
    state.defaultVocabulary = cloneVocabulary(data.vocabulary);
    state.promptMarkdown = data.promptMarkdown;

    renderVocabulary();
    promptOutput.value = data.promptMarkdown;

    if (data.warning) {
      setMessage(data.warning, 'warn');
    } else {
      setMessage('识字词汇已生成，可以继续微调后再出图。', 'success');
    }
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

function handleResetVocabulary() {
  state.vocabulary = cloneVocabulary(state.defaultVocabulary);
  renderVocabulary();
  rebuildPromptFromCurrentInputs();
  setMessage('已恢复默认词汇。', 'success');
}

async function handleCopyPrompt() {
  if (!promptOutput.value.trim()) {
    setMessage('请先生成 Prompt。', 'error');
    return;
  }

  try {
    await navigator.clipboard.writeText(promptOutput.value);
    setMessage('Prompt 已复制到剪贴板。', 'success');
  } catch {
    setMessage('复制失败，请手动选择文本复制。', 'error');
  }
}

async function handleGenerateImage() {
  if (!promptOutput.value.trim()) {
    setMessage('请先生成 Prompt。', 'error');
    return;
  }

  generateImageButton.disabled = true;
  setTaskState('处理中', '正在提交图片生成任务...');
  hideImageResult();

  try {
    const response = await fetch('/api/poster/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        promptMarkdown: promptOutput.value,
        aspectRatio: aspectRatioSelect.value,
        resolution: resolutionSelect.value,
        outputFormat: outputFormatSelect.value
      })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.detail || '提交生成任务失败');
    }

    state.activeJobId = data.jobId;
    state.pollStartedAt = Date.now();
    setTaskState('排队中', '任务已提交，正在等待生成结果。');
    startPolling();
  } catch (error) {
    generateImageButton.disabled = false;
    setTaskState('失败', error.message);
  }
}

function startPolling() {
  stopPolling();
  pollTask();
}

async function pollTask() {
  if (!state.activeJobId) {
    return;
  }

  try {
    const response = await fetch(`/api/poster/tasks/${state.activeJobId}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.detail || '查询任务失败');
    }

    if (data.status === 'succeeded' && data.imageUrl) {
      setTaskState('已完成', '图片生成完成，可以查看结果。');
      showImageResult(data.imageUrl);
      generateImageButton.disabled = false;
      stopPolling();
      return;
    }

    if (data.status === 'failed') {
      setTaskState('失败', data.errorMessage || '图片生成失败。');
      generateImageButton.disabled = false;
      stopPolling();
      return;
    }

    if (data.status === 'timeout') {
      setTaskState('超时', data.errorMessage || '生成超时，请稍后再试。');
      generateImageButton.disabled = false;
      stopPolling();
      return;
    }

    setTaskState(data.status === 'queued' ? '排队中' : '生成中', '图片正在生成，请稍候...');
    const elapsed = Date.now() - state.pollStartedAt;
    const delay = elapsed < 30000 ? 2500 : 5000;
    state.pollTimer = window.setTimeout(pollTask, delay);
  } catch (error) {
    setTaskState('失败', error.message);
    generateImageButton.disabled = false;
    stopPolling();
  }
}

function stopPolling() {
  if (state.pollTimer) {
    window.clearTimeout(state.pollTimer);
    state.pollTimer = null;
  }
}

function renderVocabulary() {
  renderWordCards();
  renderWordGroup(coreList, state.vocabulary.core, 'core');
  renderWordGroup(itemsList, state.vocabulary.items, 'items');
  renderWordGroup(environmentList, state.vocabulary.environment, 'environment');
}

function renderWordCards() {
  vocabularyCards.innerHTML = '';
  const allEntries = [
    ...state.vocabulary.core,
    ...state.vocabulary.items,
    ...state.vocabulary.environment
  ];

  allEntries.forEach((entry) => {
    const card = document.createElement('div');
    card.className = `vocab-card ${kindToClass(entry.kind)}`;

    const kind = document.createElement('span');
    kind.className = 'vocab-kind';
    kind.textContent = kindToLabel(entry.kind);

    const pinyin = document.createElement('span');
    pinyin.className = 'vocab-pinyin';
    pinyin.textContent = entry.pinyin;

    const text = document.createElement('span');
    text.className = 'vocab-text';
    text.textContent = entry.text;

    card.appendChild(kind);
    card.appendChild(pinyin);
    card.appendChild(text);
    vocabularyCards.appendChild(card);
  });
}

function renderWordGroup(container, entries, groupName) {
  container.innerHTML = '';

  entries.forEach((entry, index) => {
    const row = document.createElement('div');
    row.className = 'word-item';

    const pinyinInput = document.createElement('input');
    pinyinInput.value = entry.pinyin;
    pinyinInput.placeholder = '拼音';
    pinyinInput.addEventListener('input', (event) => {
      state.vocabulary[groupName][index].pinyin = event.target.value.trim();
      renderWordCards();
      rebuildPromptFromCurrentInputs();
    });

    const textInput = document.createElement('input');
    textInput.value = entry.text;
    textInput.placeholder = '汉字';
    textInput.addEventListener('input', (event) => {
      state.vocabulary[groupName][index].text = event.target.value.trim();
      renderWordCards();
      rebuildPromptFromCurrentInputs();
    });

    row.appendChild(pinyinInput);
    row.appendChild(textInput);
    container.appendChild(row);
  });
}

async function rebuildPromptFromCurrentInputs() {
  const theme = themeInput.value.trim();
  const title = titleInput.value.trim();

  if (!theme || !title) {
    return;
  }

  try {
    const response = await fetch('/api/poster/prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        theme,
        title,
        vocabulary: state.vocabulary
      })
    });
    const data = await response.json();

    if (response.ok) {
      state.promptMarkdown = data.promptMarkdown;
      promptOutput.value = data.promptMarkdown;
    }
  } catch {
    // ignore refresh error
  }
}

function updateConfigState(isConfigured, text) {
  configStatus.textContent = text;
  configBadge.textContent = isConfigured ? '已配置' : '未配置';
  configBadge.classList.toggle('ready', isConfigured);
}

function showImageResult(url) {
  resultImage.src = url;
  downloadLink.href = url;
  imageResult.classList.remove('hidden');
}

function hideImageResult() {
  imageResult.classList.add('hidden');
  resultImage.removeAttribute('src');
  downloadLink.setAttribute('href', '#');
}

function setMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = `message-box ${type}`;
}

function setTaskState(status, message) {
  taskStatus.textContent = status;
  taskMessage.textContent = message;
}

function kindToLabel(kind) {
  switch (kind) {
    case 'person':
    case 'facility':
      return '核心';
    case 'environment':
      return '环境';
    default:
      return '物品';
  }
}

function kindToClass(kind) {
  switch (kind) {
    case 'person':
    case 'facility':
      return 'core';
    case 'environment':
      return 'environment';
    default:
      return 'item';
  }
}

function cloneVocabulary(vocabulary) {
  return {
    core: vocabulary.core.map((entry) => ({ ...entry })),
    items: vocabulary.items.map((entry) => ({ ...entry })),
    environment: vocabulary.environment.map((entry) => ({ ...entry }))
  };
}
