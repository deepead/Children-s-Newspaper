const SCENE_VOCABULARY = {
  超市: {
    aliases: ['超市', '商店', '便利店', '卖场'],
    core: [
      { text: '收银员', pinyin: 'shōu yín yuán', kind: 'person' },
      { text: '顾客', pinyin: 'gù kè', kind: 'person' },
      { text: '货架', pinyin: 'huò jià', kind: 'facility' },
      { text: '收银台', pinyin: 'shōu yín tái', kind: 'facility' },
      { text: '购物篮', pinyin: 'gòu wù lán', kind: 'item' }
    ],
    items: [
      { text: '苹果', pinyin: 'píng guǒ', kind: 'item' },
      { text: '牛奶', pinyin: 'niú nǎi', kind: 'item' },
      { text: '面包', pinyin: 'miàn bāo', kind: 'item' },
      { text: '饼干', pinyin: 'bǐng gān', kind: 'item' },
      { text: '推车', pinyin: 'tuī chē', kind: 'item' },
      { text: '蔬菜', pinyin: 'shū cài', kind: 'item' },
      { text: '水果', pinyin: 'shuǐ guǒ', kind: 'item' }
    ],
    environment: [
      { text: '入口', pinyin: 'rù kǒu', kind: 'environment' },
      { text: '出口', pinyin: 'chū kǒu', kind: 'environment' },
      { text: '招牌', pinyin: 'zhāo pái', kind: 'environment' },
      { text: '灯', pinyin: 'dēng', kind: 'environment' },
      { text: '地板', pinyin: 'dì bǎn', kind: 'environment' }
    ]
  },
  医院: {
    aliases: ['医院', '诊所', '门诊'],
    core: [
      { text: '医生', pinyin: 'yī shēng', kind: 'person' },
      { text: '护士', pinyin: 'hù shi', kind: 'person' },
      { text: '病人', pinyin: 'bìng rén', kind: 'person' },
      { text: '挂号台', pinyin: 'guà hào tái', kind: 'facility' },
      { text: '药柜', pinyin: 'yào guì', kind: 'facility' }
    ],
    items: [
      { text: '听诊器', pinyin: 'tīng zhěn qì', kind: 'item' },
      { text: '体温计', pinyin: 'tǐ wēn jì', kind: 'item' },
      { text: '口罩', pinyin: 'kǒu zhào', kind: 'item' },
      { text: '药瓶', pinyin: 'yào píng', kind: 'item' },
      { text: '针筒', pinyin: 'zhēn tǒng', kind: 'item' },
      { text: '病历本', pinyin: 'bìng lì běn', kind: 'item' }
    ],
    environment: [
      { text: '病房', pinyin: 'bìng fáng', kind: 'environment' },
      { text: '红十字', pinyin: 'hóng shí zì', kind: 'environment' },
      { text: '门', pinyin: 'mén', kind: 'environment' },
      { text: '窗户', pinyin: 'chuāng hu', kind: 'environment' },
      { text: '指示牌', pinyin: 'zhǐ shì pái', kind: 'environment' }
    ]
  },
  公园: {
    aliases: ['公园', '花园', '游乐园'],
    core: [
      { text: '小朋友', pinyin: 'xiǎo péng yǒu', kind: 'person' },
      { text: '园丁', pinyin: 'yuán dīng', kind: 'person' },
      { text: '滑梯', pinyin: 'huá tī', kind: 'facility' },
      { text: '秋千', pinyin: 'qiū qiān', kind: 'facility' },
      { text: '长椅', pinyin: 'cháng yǐ', kind: 'facility' }
    ],
    items: [
      { text: '风筝', pinyin: 'fēng zheng', kind: 'item' },
      { text: '皮球', pinyin: 'pí qiú', kind: 'item' },
      { text: '水壶', pinyin: 'shuǐ hú', kind: 'item' },
      { text: '帽子', pinyin: 'mào zi', kind: 'item' },
      { text: '树叶', pinyin: 'shù yè', kind: 'item' },
      { text: '花朵', pinyin: 'huā duǒ', kind: 'item' }
    ],
    environment: [
      { text: '草地', pinyin: 'cǎo dì', kind: 'environment' },
      { text: '小路', pinyin: 'xiǎo lù', kind: 'environment' },
      { text: '池塘', pinyin: 'chí táng', kind: 'environment' },
      { text: '太阳', pinyin: 'tài yáng', kind: 'environment' },
      { text: '树', pinyin: 'shù', kind: 'environment' }
    ]
  },
  学校: {
    aliases: ['学校', '教室', '校园', '小学'],
    core: [
      { text: '老师', pinyin: 'lǎo shī', kind: 'person' },
      { text: '同学', pinyin: 'tóng xué', kind: 'person' },
      { text: '黑板', pinyin: 'hēi bǎn', kind: 'facility' },
      { text: '课桌', pinyin: 'kè zhuō', kind: 'facility' },
      { text: '讲台', pinyin: 'jiǎng tái', kind: 'facility' }
    ],
    items: [
      { text: '书包', pinyin: 'shū bāo', kind: 'item' },
      { text: '铅笔', pinyin: 'qiān bǐ', kind: 'item' },
      { text: '橡皮', pinyin: 'xiàng pí', kind: 'item' },
      { text: '尺子', pinyin: 'chǐ zi', kind: 'item' },
      { text: '课本', pinyin: 'kè běn', kind: 'item' },
      { text: '水杯', pinyin: 'shuǐ bēi', kind: 'item' }
    ],
    environment: [
      { text: '教室', pinyin: 'jiào shì', kind: 'environment' },
      { text: '国旗', pinyin: 'guó qí', kind: 'environment' },
      { text: '操场', pinyin: 'cāo chǎng', kind: 'environment' },
      { text: '窗户', pinyin: 'chuāng hu', kind: 'environment' },
      { text: '墙', pinyin: 'qiáng', kind: 'environment' }
    ]
  },
  动物园: {
    aliases: ['动物园', '动物世界', '野生动物园'],
    core: [
      { text: '管理员', pinyin: 'guǎn lǐ yuán', kind: 'person' },
      { text: '小朋友', pinyin: 'xiǎo péng yǒu', kind: 'person' },
      { text: '围栏', pinyin: 'wéi lán', kind: 'facility' },
      { text: '猴山', pinyin: 'hóu shān', kind: 'facility' },
      { text: '指示牌', pinyin: 'zhǐ shì pái', kind: 'facility' }
    ],
    items: [
      { text: '大象', pinyin: 'dà xiàng', kind: 'item' },
      { text: '长颈鹿', pinyin: 'cháng jǐng lù', kind: 'item' },
      { text: '猴子', pinyin: 'hóu zi', kind: 'item' },
      { text: '熊猫', pinyin: 'xióng māo', kind: 'item' },
      { text: '老虎', pinyin: 'lǎo hǔ', kind: 'item' },
      { text: '鸟', pinyin: 'niǎo', kind: 'item' }
    ],
    environment: [
      { text: '大门', pinyin: 'dà mén', kind: 'environment' },
      { text: '小路', pinyin: 'xiǎo lù', kind: 'environment' },
      { text: '树', pinyin: 'shù', kind: 'environment' },
      { text: '草地', pinyin: 'cǎo dì', kind: 'environment' },
      { text: '天空', pinyin: 'tiān kōng', kind: 'environment' }
    ]
  }
};

const GENERIC_FALLBACK = {
  core: [
    { text: '小朋友', pinyin: 'xiǎo péng yǒu', kind: 'person' },
    { text: '老师', pinyin: 'lǎo shī', kind: 'person' },
    { text: '招牌', pinyin: 'zhāo pái', kind: 'facility' },
    { text: '大门', pinyin: 'dà mén', kind: 'facility' },
    { text: '桌子', pinyin: 'zhuō zi', kind: 'facility' }
  ],
  items: [
    { text: '书包', pinyin: 'shū bāo', kind: 'item' },
    { text: '水杯', pinyin: 'shuǐ bēi', kind: 'item' },
    { text: '帽子', pinyin: 'mào zi', kind: 'item' },
    { text: '卡片', pinyin: 'kǎ piàn', kind: 'item' },
    { text: '盒子', pinyin: 'hé zi', kind: 'item' },
    { text: '图画', pinyin: 'tú huà', kind: 'item' }
  ],
  environment: [
    { text: '门', pinyin: 'mén', kind: 'environment' },
    { text: '窗户', pinyin: 'chuāng hu', kind: 'environment' },
    { text: '墙', pinyin: 'qiáng', kind: 'environment' },
    { text: '灯', pinyin: 'dēng', kind: 'environment' },
    { text: '地面', pinyin: 'dì miàn', kind: 'environment' }
  ]
};

function cloneEntries(entries) {
  return entries.map((entry) => ({ ...entry }));
}

function normalizeTheme(theme) {
  return String(theme || '').trim().replace(/\s+/g, '');
}

function findScene(theme) {
  const normalizedTheme = normalizeTheme(theme);
  for (const [sceneName, scene] of Object.entries(SCENE_VOCABULARY)) {
    if (scene.aliases.some((alias) => normalizedTheme.includes(alias))) {
      return { sceneName, scene };
    }
  }
  return null;
}

function getVocabularyForTheme(theme) {
  const matched = findScene(theme);
  if (!matched) {
    return {
      matchedScene: null,
      warning: '未命中预置词库，已使用通用识字词，请在页面里手动微调后再生成图片。',
      vocabulary: {
        core: cloneEntries(GENERIC_FALLBACK.core),
        items: cloneEntries(GENERIC_FALLBACK.items),
        environment: cloneEntries(GENERIC_FALLBACK.environment)
      }
    };
  }

  return {
    matchedScene: matched.sceneName,
    warning: '',
    vocabulary: {
      core: cloneEntries(matched.scene.core),
      items: cloneEntries(matched.scene.items),
      environment: cloneEntries(matched.scene.environment)
    }
  };
}

module.exports = {
  getVocabularyForTheme
};
