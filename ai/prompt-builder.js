const { getVocabularyForTheme } = require('./vocabulary');

function assertRequired(value, fieldName) {
  if (!String(value || '').trim()) {
    throw new Error(`${fieldName}不能为空`);
  }
}

function formatWord(entry) {
  return `${entry.pinyin} ${entry.text}`;
}

function formatWordList(entries) {
  return entries.map(formatWord).join(', ');
}

function normalizeVocabulary(inputVocabulary, fallbackVocabulary) {
  const merged = {
    core: Array.isArray(inputVocabulary?.core) && inputVocabulary.core.length ? inputVocabulary.core : fallbackVocabulary.core,
    items: Array.isArray(inputVocabulary?.items) && inputVocabulary.items.length ? inputVocabulary.items : fallbackVocabulary.items,
    environment: Array.isArray(inputVocabulary?.environment) && inputVocabulary.environment.length ? inputVocabulary.environment : fallbackVocabulary.environment
  };

  return {
    core: merged.core.map((entry) => ({
      text: String(entry.text || '').trim(),
      pinyin: String(entry.pinyin || '').trim(),
      kind: entry.kind || 'item'
    })).filter((entry) => entry.text && entry.pinyin),
    items: merged.items.map((entry) => ({
      text: String(entry.text || '').trim(),
      pinyin: String(entry.pinyin || '').trim(),
      kind: entry.kind || 'item'
    })).filter((entry) => entry.text && entry.pinyin),
    environment: merged.environment.map((entry) => ({
      text: String(entry.text || '').trim(),
      pinyin: String(entry.pinyin || '').trim(),
      kind: entry.kind || 'environment'
    })).filter((entry) => entry.text && entry.pinyin)
  };
}

function buildValidation(vocabulary) {
  const total = vocabulary.core.length + vocabulary.items.length + vocabulary.environment.length;
  const hasPerson = [...vocabulary.core, ...vocabulary.items, ...vocabulary.environment].some((entry) => entry.kind === 'person');
  const hasItem = [...vocabulary.core, ...vocabulary.items, ...vocabulary.environment].some((entry) => entry.kind === 'item');
  const hasFacility = [...vocabulary.core, ...vocabulary.items, ...vocabulary.environment].some((entry) => entry.kind === 'facility');
  const hasEnvironment = [...vocabulary.core, ...vocabulary.items, ...vocabulary.environment].some((entry) => entry.kind === 'environment');

  return {
    total,
    totalValid: total >= 15 && total <= 20,
    categoryValid: hasPerson && hasItem && hasFacility && hasEnvironment,
    groupValid: vocabulary.core.length >= 3 && vocabulary.core.length <= 5 && vocabulary.items.length >= 5 && vocabulary.items.length <= 8 && vocabulary.environment.length >= 3 && vocabulary.environment.length <= 5,
    hasPerson,
    hasItem,
    hasFacility,
    hasEnvironment
  };
}

function buildPromptMarkdown({ theme, title, vocabulary }) {
  return `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${formatWordList(vocabulary.core)}

**2. 常见物品/工具：**
${formatWordList(vocabulary.items)}

**3. 环境与装饰：**
${formatWordList(vocabulary.environment)}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;
}

function generatePromptPackage({ theme, title, vocabulary: customVocabulary }) {
  assertRequired(theme, '主题/场景');
  assertRequired(title, '标题');

  const { matchedScene, warning, vocabulary: fallbackVocabulary } = getVocabularyForTheme(theme);
  const vocabulary = normalizeVocabulary(customVocabulary, fallbackVocabulary);
  const validation = buildValidation(vocabulary);
  const promptMarkdown = buildPromptMarkdown({ theme: String(theme).trim(), title: String(title).trim(), vocabulary });

  return {
    theme: String(theme).trim(),
    title: String(title).trim(),
    matchedScene,
    warning,
    vocabulary,
    validation,
    promptMarkdown
  };
}

module.exports = {
  generatePromptPackage,
  buildValidation
};
