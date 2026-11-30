/**
 * locales.js · 全局文案配置文件（i18n 单一数据源）
 * -----------------------------------------------------------------------------
 * 项目中所有写死的界面文字统一集中在这里，按功能模块组织：
 *   common    通用按钮 / 导航 / 常用词
 *   workflow  每日工作流：卡片、任务编辑器、任务表单、轮换规则
 *   memo      生词记事本：输入区、卡片流、标签选择
 *   anki      Anki 处理机：处理区、按钮、设置标签
 *   settings  设置与数据：备份 / Gist / 每日重置 / 标签管理 / Anki API 表单
 *   defaults  出厂种子数据（默认任务 / 默认轮换规则 / 周几）
 *   toast     所有系统提示与错误消息（按业务域再分一层）
 *
 * 用法：
 *   import { I18N, t, applyI18nToDom } from './locales.js'
 *   showToast(t(I18N.toast.workflow.completed))                  // 无占位
 *   showToast(t(I18N.toast.memo.appendedToToday, { tag, category }))  // 带占位 {xxx}
 *   applyI18nToDom()                                              // 初始化时应用 HTML data-i18n
 */

export const I18N = {
  /* ========================================================================
   * common · 通用
   * ====================================================================== */
  common: {
    brandTitle: "NJ's Workflow",
    metaDescription: "NJ's Workflow 个人工作流聚合站",
    tagline: 'Daily flow, clearly done.',
    loading: '正在加载工作流',

    save: '保存',
    cancel: '取消',
    close: '关闭',
    confirm: '确认',
    back: '返回',
    delete: '删除',
    edit: '编辑',
    done: '完成',
    add: '新增',
    copy: '复制',

    today: '今天',
    tomorrow: '明天',
    restDay: '休息日',
    untitled: '未命名',
    systemDefault: '系统默认',

    confirmTitle: '确认操作',
    confirmMessage: '是否继续？',
    restoreDefault: '恢复默认',

    weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],

    navRailAria: '侧边导航',
    nav: {
      flow: '每日工作流',
      memo: '生词记事本',
      anki: 'Anki 处理机',
      monthly: '月览 beta',
      german: '德语助手',
      settings: '设置与数据'
    },

    backHomeAria: '返回首页',
    globalProgressAria: '全局进度',
    carouselAria: '切换任务卡片',
    selectTagAria: '选择标签',
    tagSelectorAria: '标签选择器',
    tagListAria: '标签列表',

    backToSettingsAria: '返回设置主菜单',
    backToWorkflowAria: '返回工作流管理',
    backToEditorAria: '返回编辑器',
    backToTaskFormAria: '返回任务表单',
    closeEditorAria: '关闭编辑器',
    closeFormAria: '关闭表单'
  },

  /* ========================================================================
   * workflow · 每日工作流（含任务编辑器 / 任务表单 / 轮换规则）
   * ====================================================================== */
  workflow: {
    eyebrow: 'YOUR PERSONAL FLOW',
    title: '把今天的节奏，<span>交给流程。</span>',
    heroCopy: '沿着你的每日流水线前进，专注完成眼前的一步。',
    timelineEyebrow: "TODAY'S TIMELINE",
    sectionTitle: '每日工作流',

    checkBtn: '检查',
    comingSoon: 'Coming Soon',
    jumpAria: '跳转：{title}',
    checkAria: '检查并打卡：{title}',
    descFallback: '校验今日 {category} 分类生词数 (≥{count} 自动打卡)',
    defaultCategory: '常规',

    jump: '跳转',
    rotation: '轮换',
    pureCheck: '纯打卡',
    checkMeta: '检查 {cat}≥{count}',
    noDesc: '（无描述）',
    untitledTask: '未命名任务',
    prerequisiteBadgeLocked: '需先完成 {list}',
    prerequisiteBadgeUnlocked: '前置已完成',
    prerequisiteEditorLabel: '前置任务（完成这些任务后才能打卡此任务）',
    prerequisiteEditorEmpty: '暂无其他任务可选',
    prerequisiteSectionTitle: '前置任务',
    prerequisiteHelper: '可勾选多个，所有勾选的任务完成后此任务才可打卡。',

    // 今日临时搁置
    snoozedBadge: '今日已搁置',

    // 任务编辑器
    editorEyebrow: 'WORKFLOW LIST',
    editorTitle: '编辑工作流',
    editorSubtitle: '点击任务右侧菜单调整顺序、编辑或删除。',
    taskCount: '共 {count} 条任务',
    addTask: '添加任务',
    addTaskSub: '创建一条新的工作流卡片。',
    editWorkflowTile: '编辑当前工作流',
    editWorkflowTileSub: '调整顺序、编辑字段或删除任务。',
    workflowPageHeroTitle: '管理每日任务的顺序与轮换。',
    workflowPageHeroSub: '编辑工作流会实时反映到主页面卡片。',
    editorEmpty: '任务列表为空，点击下方按钮创建第一条。',
    createFirstTask: '创建第一个任务',
    taskOpsTitle: '任务操作',
    taskOpsSubtitle: '选择下方动作以调整任务。',
    editTask: '编辑任务',
    moveUp: '上移',
    moveDown: '下移',
    deleteTask: '删除任务',
    taskOpAria: '任务操作',
    moveUpAria: '上移',
    moveDownAria: '下移',
    editAria: '编辑',
    deleteAria: '删除',
    deleteConfirmTitle: '删除任务？',
    deleteConfirmMsg: '「{title}」将从工作流中移除，此操作无法撤销。',

    // 任务表单
    taskFormAddTitle: '添加新任务',
    taskFormEditTitle: '编辑任务',
    taskFormAddSubtitle: '填写下方字段以创建一条新的工作流卡片。',
    taskFormEditSubtitle: '修改当前任务的字段与属性，点击保存即可生效。',
    titleRequired: '任务名称不能为空。',
    urlInvalid: 'URL 格式不合法，请检查开头是否为 http:// 或 https://。',
    titleHelper: '必填，最多 64 字。',
    basicSection: '基本信息',
    taskNameLabel: '任务名称',
    taskNamePlaceholder: '例如：Tageschau in einfacher Sprache',
    descLabel: '描述',
    descPlaceholder: '描述会显示在卡片标题下方。',
    descHelper: '简短说明，显示在卡片标题下方。',
    behaviorSection: '任务行为',
    jumpUrlLabel: '跳转 URL',
    jumpUrlHelper: '填写后卡片会显示“跳转”按钮，新标签页打开。',
    placeholderTask: '占位任务',
    placeholderTaskHelper: 'Coming Soon：勾选后卡片灰化，不参与进度统计。',
    rotationSection: '轮换规则',
    enableRotation: '启用轮换',
    enableRotationHelper: '关闭后该任务回到静态标题。开启后可选择预设。',
    rotationNotEnabled: '未启用轮换',
    rotationNotEnabledDesc: '开启上方开关后，从预设中选择一项。',
    rotationNoPreset: '未选择预设',
    rotationNoPresetDesc: '点按下方按钮，从预设中选择一项。',
    rotationPresetDeleted: '所选预设已被删除',
    rotationPresetDeletedDesc: '点按下方按钮，重新选择。',
    rotationUntitled: '未命名轮换规则',
    rotationSummary: '共 7 天配置 · 点按可编辑标题、图标与休息日。',
    checkSection: '自动检查',
    memoLinkCheck: '生词本联动检查',
    memoLinkCheckHelper: '开启后卡片右侧显示「检查」按钮，点击自动校验今日指定分类生词数并打卡。',
    checkCategory: '检查分类',
    checkCategoryPlaceholder: '留空默认为常规',
    targetCount: '达标数量',

    // 轮换规则编辑器
    rotationPageTitle: '轮换规则',
    rotationPageSubtitle: '为每一天设置标题、图标与休息日。',
    presetSection: '预设',
    newPreset: '新建预设',
    newPresetAria: '新建预设',
    presetListAria: '轮换预设',
    ruleName: '规则名称',
    ruleNamePlaceholder: '例如：CET-6 每日专项',
    ruleNameHelper: '预设名用于在任务中显示。',
    dailyConfig: '每日配置',
    dailyConfigAria: '每日配置',
    notConfigured: '未配置',
    emptyRule: '空规则',
    noPresetYet: '还没有任何预设，点击右上角「新建预设」开始。',
    newRotationRule: '新的轮换规则',
    newPresetCount: '新预设 {count}',
    deletePresetTitle: '删除轮换预设？',
    deletePresetMsg: '「{name}」将从预设库移除，使用此预设的任务将回到静态标题。',
    deletePresetBtn: '删除预设',

    // 工作流预设（与上面的「轮换预设」不是同一概念：这里指整套任务方案）
    workflowPresetTile: '工作流预设',
    workflowPresetTileSub: '切换、复制或管理多套任务方案。',
    workflowPresetActiveLabel: '当前预设：{name}',
    workflowPresetPanelTitle: '工作流预设',
    workflowPresetPanelSubtitle: '切换预设会整体替换任务与轮换规则；编辑工作流即编辑当前预设。',
    workflowPresetListAria: '工作流预设列表',
    workflowPresetActiveBadge: '使用中',
    workflowPresetTaskCount: '{count} 个任务',
    workflowPresetEmpty: '还没有任何预设。',
    workflowPresetNewBtn: '新建',
    workflowPresetDuplicateBtn: '复制',
    workflowPresetRenameBtn: '重命名',
    workflowPresetDeleteBtn: '删除',
    workflowPresetRenameAria: '预设名称',
    workflowPresetSaveRename: '保存',
    workflowPresetCancelRename: '取消',
    workflowPresetDeleteTitle: '删除工作流预设？',
    workflowPresetDeleteMsg: '「{name}」的任务与轮换规则将从预设库中移除，此操作无法撤销。',
    workflowPresetDefaultName: '默认方案',
    workflowPresetNewName: '预设 {count}',
    workflowPresetUntitled: '未命名方案'
  },

  /* ========================================================================
   * monthly · 月览
   * ====================================================================== */
  monthly: {
    eyebrow: 'RETROSPECT · PAST 30 DAYS',
    title: '月览<span>·热力图</span>',
    heroCopy: '查看过去30天的任务完成情况，保持连续打卡习惯。',
    snoozeTitle: '已搁置',
    snoozeDetailTitle: '搁置详情',
    snoozeDetailTasks: '被搁置的任务',
    snoozeDetailReason: '搁置理由',
    snoozeDetailNoReason: '当日未填写搁置理由。'
  },

  /* ========================================================================
   * german · 德语助手（词典查询）
   * ====================================================================== */
  german: {
    eyebrow: 'GERMAN · DICTIONARY',
    title: '德语助手<span>·查词即记</span>',
    heroCopy: '输入德语表达，查询释义、音标、例句，并快速加入生词本。支持中文反查。',
    searchAria: '德语单词搜索',
    searchPlaceholder: '例: "Apfel", "香蕉", "fröhlich的反义词是什么"',
    clearAria: '清空搜索',
    suggestionsAria: '搜索候选词',
    loadingSuggestions: '正在匹配候选词…',
    noSuggestions: '没有匹配到候选词',
    resultsTitle: '词典结果',
    loadingResult: '正在查询单词…',
    noResult: '未找到该词或公开词典源暂无数据。',
    retry: '重试',
    missingData: '暂无公开数据',
    partOfSpeechLabel: '词性',
    inflectionLabel: '变格',
    examplesLabel: '双语例句',
    addMemo: '添加到生词本',
    refetchAria: '重新获取该词的最新释义（忽略本地缓存）',
    speakAria: '朗读德语单词',
    sourceLabel: '数据源',
    collocationsLabel: '搭配：',
    collocationAddAria: '把搭配「{collocation}」加入生词本',
    godicLabel: '德语助手',
    sourceLabels: {
      godic: 'godic 代理',
      freeDictionary: 'Free Dictionary API',
      wiktionary: 'Wiktionary API',
      input: '当前输入'
    },
    article: {
      modeSwitchAria: '德语助手模式',
      modeDictionary: '查词',
      modeArticle: '文章阅读',
      inputTitle: '载入文章',
      inputHint: '粘贴德语文章，按段落阅读并逐段翻译。',
      inputPlaceholder: '在此粘贴德语文章…',
      load: '载入文章',
      clear: '清空文章',
      clearAria: '清空当前文章及其译文',
      replaceConfirmTitle: '替换当前文章',
      replaceConfirmMessage: '载入新文章将清除当前文章及其全部译文，是否继续？',
      replaceConfirmOk: '替换',
      inputEmpty: '请先粘贴文章内容。',
      tooLong: '文章过长（超过 {limit} 字符），请精简后再载入。',
      loadFailed: '文章保存失败，请检查浏览器存储后重试。',
      loadSuccess: '文章已载入，共 {count} 段。',
      clearSuccess: '文章已清空。',
      clearFailed: '清空文章失败，请检查浏览器存储。',
      emptyState: '尚无文章，请在上方粘贴后载入。',
      readingTitle: '阅读正文',
      translateAll: '翻译全文',
      translateRemaining: '继续翻译',
      hideTranslation: '隐藏译文',
      showTranslation: '显示译文',
      translating: '正在翻译…',
      translationFailed: '翻译失败',
      retryTranslation: '重试',
      paragraphTooLong: '第 {index} 段过长（超过 {limit} 字符），请手动拆分后再翻译。',
      noCredentials: '请先在「设置」中配置 AI API Key 与模型。',
      translateDone: '已完成 {done} / {total} 段翻译。',
      translatePartial: '部分段落翻译失败（成功 {done} / {total}）。',
      saveFailed: '译文保存失败，请检查浏览器存储。',
      wordAria: '查询「{word}」',
      closeLookupAria: '关闭查词',
      lookupTitle: '查词结果'
    },
    toasts: {
      searchEmpty: '请先输入一个德语单词。',
      searchFailed: '词典查询失败，请稍后重试。',
      noData: '公开数据源未返回该词信息。',
      memoAdded: '「{word}」已加入生词本（{tag} / {category}）。',
      memoFailed: '添加生词本失败，请检查本地存储。',
      memoDuplicate: '「{word}」已存在于{date}的生词本中，未重复添加。',
      collocationAdded: '「{word} — {collocation}」已加入生词本（{tag} / {category}）。',
      collocationDuplicate: '「{word} — {collocation}」已存在于{date}的生词本中，未重复添加。',
      collocationFailed: '添加搭配到生词本失败，请检查本地存储。',
      speakNetworkFailed: '网络发音加载失败',
      refetchDone: '「{word}」已重新获取最新释义。'
    }
  },

  /* ========================================================================
   * memo · 生词记事本
   * ====================================================================== */
  memo: {
    eyebrow: 'WORDS · CAPTURE LIGHT',
    title: '生词，<span>随手一记。</span>',
    heroCopy: '把今天遇到的新词扔进卡片流。',
    inputAria: '新建生词笔记',
    quickAppendTitle: '新笔记 · 快速追加模式',
    categoryPlaceholder: '常规',
    categoryAria: '分类（留空即常规）',
    appendTomorrow: '追加到明日',
    appendTomorrowHint: '新词将写入明日卡片',
    wordPlaceholder: '输入生词（回车即追加到目标日期卡片）',
    append: '追加',
    appendAria: '追加',
    recordsCount: '{count} 条记录',
    selectMemo: '选择此笔记加入批量 Anki 处理',
    ankiAria: '复制到 Anki 处理机（有选中笔记时批量处理）',
    batchRunCount: '开始批量处理（{count}）',
    batchCancel: '取消批次',
    batchDownload: '下载合并 APKG',
    batchClear: '清除选择',
    batchMore: '更多操作',
    batchHeadlineIdle: '已选 {count} 条',
    batchHeadlineRunning: '正在处理 · {current}',
    batchHeadlineDone: '处理完成',
    batchHeadlineCancelled: '批次已取消',
    batchCountsAria: '批次统计',
    batchCounts: { success: '成功', failed: '失败', cancelled: '取消' },
    batchFailureToggle: '查看 {count} 条失败',
    batchJumpAria: '定位到 {time} 的笔记',
    batchJumpMissing: '这条笔记已被删除，或不在当前筛选中。',
    batchReasonUnknown: '未知错误',
    batchStatuses: { waiting: '等待', processing: '处理中', success: '成功', failed: '失败', cancelled: '已取消' },
    streamEyebrow: 'MEMORY STREAM',
    streamTitle: '笔记卡片流',
    empty: '还没有笔记。把今天的生词丢进这里吧。',
    wordSuffix: '词',
    wordCount: '{count} 词',
    editAria: '编辑笔记',
    saveAria: '保存修改',
    cancelAria: '取消编辑',
    deleteAria: '删除笔记',
    copyAria: '复制笔记内容',
    copyBtn: '复制',
    defaultCategory: '常规',
    pickerTitle: '选择标签',
    pickerSubtitle: '点选下方标签快速切换；当前选中会高亮。',
    pickerListAria: '可用标签',
    filterAll: '全部',
    filterAria: '筛选标签',
    filterTitle: '筛选笔记',
    filterSubtitle: '按标签筛选笔记卡片流。',
    filterListAria: '筛选标签列表',
    filterEmpty: '没有「{tag}」标签的笔记。',
    expandAria: '展开全部内容',
    collapseAria: '收起全部内容',
    expandBtn: '展开全部',
    collapseBtn: '收起'
  },

  /* ========================================================================
   * anki · Anki 处理机
   * ====================================================================== */
  anki: {
    eyebrow: 'ANKI · WORD PROCESSOR',
    title: '生词，<span>批量造卡。</span>',
    heroCopy: '一键调用 AI 生成 Anki 导入格式，复制或下载即可入库。',
    inputTitle: '输入区',
    inputHint: '每行一个生词，或用逗号 / 空格分隔',
    inputPlaceholder: 'Apfel\nSchule\nlernen\n...',
    startProcess: '开始 AI 处理',
    processing: '处理中…',
    outputTitle: '输出区',
    outputHint: 'AI 结果按分类分卡展示，可直接编辑后复制 / 导出',
    cardsEmpty: '处理完成后，分类结果会显示在这里。',
    uncategorized: '未分类',
    copyAll: '复制全部',
    exportAllTxt: '导出 TXT',
    exportApkg: '导出 APKG',
    apkgGenerating: '正在生成 APKG…',
    copyCategory: '复制此分类',
    exportCategory: '导出此分类 .txt',
    exportCategoryApkg: '导出此分类 .apkg',
    categoryTextareaLabel: '「{name}」分类文本',
    processInAnki: 'Anki处理',
    languageErrorCategory: '语言错误',
    languageErrorReasonFallback: '模型未提供判定理由。',
    abnormalTitle: '⚠️ 发现拼写/语法异常词汇',
    abnormalTip: '以下词汇未通过校验，请在上方【原始单词】输入框中修正后重新生成',
    geminiLabel: 'Google Gemini 原生 API',
    openaiLabel: '通用 OpenAI 兼容接口',
    profileSelectLabel: '选择模型',
    profileSelectPlaceholder: '暂无模型档案',
    profileSelectAriaLabel: '选择 Anki 处理机使用的模型档案',
    sourceTagFollowsMemo: '将跟随生词本当前筛选标签',
    sourceUsesDefault: 'APKG 导出将使用默认卡组 {deck}',
    sourceUsesTagConfig: 'APKG 导出按「{name}」配置，卡组 {deck}',
    sourceEdited: '内容已手动编辑'
  },

  /* ========================================================================
   * quickMenu · 主页圆盘菜单（任务 flow 页右下角悬浮钮）
   * ====================================================================== */
  quickMenu: {
    hubOpen: '展开快捷面板',
    hubClose: '收起快捷面板',
    fanAria: '快捷面板',
    advancedVisual: '高级视觉效果',
    advancedVisualHintOff: '未开启 · 开启需要密码',
    advancedVisualHintOn: '已开启 · 点按关闭',
    snooze: '今日临时搁置',
    snoozeHintIdle: '今天还没有搁置任务',
    snoozeHintActive: '已搁置 {count} 项任务'
  },

  /* ========================================================================
   * settings · 设置与数据
   * ====================================================================== */
  settings: {
    eyebrow: 'SETTINGS · DATA',
    title: '设置与数据',
    heroCopy: '任务、生词与标签、Anki 处理机、德语助手、数据与同步，五个分组统一管理。',

    // 方案 C 五分组主菜单（顺序：任务 / 生词与标签 / Anki 处理机 / 德语助手 / 数据与同步）
    tasksMenu: '任务',
    tasksMenuSub: '编辑工作流、添加任务、每日重置。',
    ankiMenu: 'Anki 处理机',
    ankiMenuSub: '模型档案、自定义提示词与 APKG 导出配置。',
    dataMenu: '数据与同步',
    dataMenuSub: '导出 / 还原备份、Gist 云同步与 API Key 加密口令。',
    // 高级视觉的参数入口已随圆盘菜单迁移，参数弹窗文案继续复用这里的键
    workflowBorderParticleSpeed: '任务边框粒子速率',
    workflowBorderParticleSpeedHint: '1.00 为基础速度，可输入 0.01 至 10.00。',
    workflowFairyDriftSpeed: '悬停粒子独立漂游速率',
    workflowFairyDriftSpeedHint: '1.00 为基础速率，可输入 0.01 至 10.00。',
    workflowFairyChaseSpeed: '悬停粒子追逐鼠标速率',
    workflowFairyChaseSpeedHint: '1.00 为基础速度，可输入 0.01 至 10.00。',
    visualParamsTitle: '参数调整',
    visualParamsOpen: '调整参数',
    visualParamsWorkflowGroup: '任务动画',
    advancedVisualLockTitle: '开启高级视觉需要密码',
    advancedVisualLockLabel: '访问密码',
    advancedVisualLockPlaceholder: '请输入密码',
    advancedVisualLockHint: '高级视觉效果已封存，输入正确密码后才能重新开启。',
    advancedVisualLockError: '密码错误，高级视觉保持关闭。',
    advancedVisualLockConfirm: '确认开启',
    ankiExportSub: '按笔记标签配置目标卡组与笔记类型；未配置的标签使用默认值。',
    ankiExportDefaultTitle: '默认配置',
    ankiExportDefaultSub: '未配置标签的兜底卡组与笔记类型。',
    ankiExportTagsTitle: '按标签配置',
    ankiExportTagsSub: '为每个笔记标签独立设置卡组名和笔记类型。',
    ankiExportDeckLabel: '卡组名',
    ankiExportDeckHint: '支持 :: 分层，如 德语::词汇',
    ankiExportModelLabel: '笔记类型名',
    ankiExportModelHint: '仅用于显示与新建时的命名；',
    ankiExportModelIdLabel: '笔记类型 ID',
    ankiExportModelIdHint: '必须与导入目标模板的内部ID匹配',
    ankiExportFieldNamesLabel: '字段名',
    ankiExportFieldNamesHint: '按顺序填写目标笔记类型的全部字段名（半角逗号+空格分隔）',
    ankiExportTemplateNameLabel: '模板名',
    ankiExportTemplateNameHint: '保持默认即可',
    ankiExportTagNone: '未配置',
    ankiExportTagConfigured: '已配置',
    ankiExportTagNotConfigured: '未配置，使用默认',
    ankiExportTagNoneHint: '此标签未单独配置，导出时将使用默认配置',
    ankiExportSaveBtn: '保存配置',
    ankiExportTutorial: 'APKG 导出教程',
    ankiExportTutorialWhat: '1. 获取笔记类型 ID',
    ankiExportTutorialWhatBody: '在 Anki 主界面按 Ctrl+Shift+;（macOS 为 ⌘+Shift+;）打开控制台，逐行输入以下内容后按 Ctrl+Enter（macOS 为 ⌘+Enter）执行。执行后会列出所有笔记类型的 ID 和名称。',
    ankiExportTutorialWhatCode: "for m in mw.col.models.all():\n    print(f\"ID: {m['id']}  |  模板名称: {m['name']}\")",
    ankiExportTutorialConfig: '2. 填写信息',
    ankiExportTutorialConfigBody: '根据控制台输出，在上方表单填写：卡组名、笔记类型 ID、字段名（按顺序全部列出，逗号分隔）、模板名，然后点击「保存配置」。',
    ankiExportTutorialFields: '3. 导出',
    ankiExportTutorialFieldsBody: '回到 Anki 处理机页面，点击「导出 APKG」，下载 .apkg 文件后在 Anki 中导入即可。',
    snoozeTitle: '今日临时搁置',
    snoozeSubtitle: '勾选今天暂时不做的任务，它们将不计入今日进度。',
    snoozeReasonLabel: '搁置理由（可选）',
    snoozeReasonPlaceholder: '例如：作业多的要死',
    snoozeEmpty: '今天没有可搁置的任务（全部已完成或处于休息日）。',
    tagsMenu: '生词与标签',
    tagsMenuSub: '管理生词本的分类标签。',
    germanMenu: '德语助手',
    germanMenuSub: '结果页字号与 TTS 发音 Key。',

    germanSub: '调节德语助手查词结果的字号。',
    germanFontSizeLabel: '结果页字号',
    germanFontSizeHint: '拖动滑块切换 5 档字号，第 3 档为默认基准；实时作用于结果页所有文本。',
    germanFontSizeLevel: '第 {level} 档（{label}）',
    germanFontLabels: '最小,较小,正常,较大,最大',
    ankiLlmReminderTitle: '使用 Anki 处理机的 LLM 配置',
    ankiLlmReminderSub: '德语助手的词典生成复用 Anki 处理机的 LLM 配置（Base URL / 模型 / API Key）',
    ankiLlmReminderGo: '去配置',

    ttsKeyTitle: '德语发音（TTS）',
    ttsKeyLabel: 'TTS API Key',
    ttsKeyHint: '填写 tts.ai 的 Key 启用 Kokoro 高音质德语；留空则用匿名 Piper 免费引擎兜底。仅存本地，不写入日志、不随 Gist 同步。',
    ttsKeyPlaceholder: 'sk-tts-***',
    ttsKeyClear: '清空',
    ttsKeySaveSuccess: 'TTS API Key 已保存',
    ttsKeySaveFailed: 'TTS API Key 保存失败，请重试',
    ttsKeyCleared: 'TTS API Key 已清空',

    exportTitle: '导出备份',
    exportSub: '打包当前的配置数据，下载为 JSON 文件。',
    exportBtn: '导出 JSON',
    workflowsChip: 'Workflows 任务配置',
    memosChip: 'Memos 生词笔记',

    restoreTitle: '从备份还原',
    restoreSub: '选择之前导出的 JSON 文件，解析成功后将覆盖当前的配置数据。',
    clickSelectJson: '点击选择 JSON 文件',
    dropHint: '或拖到此处 · 识别 NJW v1.0~1.3',
    restoreDefaultTasks: '恢复默认任务',

    gistTitle: 'GitHub Gist 云端数据同步',
    gistSub: '把当前数据上传到 GitHub Gist 实现跨设备同步；支持启动时自动拉取 / 改动后自动推送。',
    tokenLabel: 'GitHub Token',
    tokenHint: 'Personal Access Token · 仅存于本机浏览器（localStorage 明文）· 请使用最小 gist 权限',
    tokenPlaceholder: 'ghp_*** 或 github_pat_***',
    gistIdLabel: 'Gist ID',
    gistIdHint: 'URL 中 /gist/{id} 那段 32 位哈希',
    gistIdPlaceholder: '例如：a1b2c3d4e5f6789...',
    gistStatusConfigured: '已配置：启动时自动拉取，数据变更后自动推送。',
    gistStatusNotConfigured: '未配置：请填写 GitHub Token 与 Gist ID。',
    lastUpload: '最近上传',
    lastPull: '最近拉取',
    lastSync: '最近同步',
    noSyncRecord: '暂无同步记录',
    saveConfig: '保存配置',
    clearConfig: '清除凭据',
    uploadToGist: '上传到 Gist',
    pullFromGist: '从 Gist 拉取',

    dailyResetTitle: '每日任务重置',
    dailyResetSub: '每天 00:00 自动初始化今日任务打卡状态，并归档昨日已完成的任务到历史记录。',
    triggerTiming: '触发时机',
    triggerTimingValue: '打开应用 · 切回前台 · Gist 同步后',
    lastReset: '最近一次',
    historyLabel: '跨天历史',
    neverReset: '尚未执行过自动重置',
    resetHint: '每天 00:00 自动初始化今日任务打卡状态。',
    resetToday: '重置今日打卡状态',

    ankiApiTitle: 'Anki 处理机 API 配置',
    ankiApiSub: '配置 LLM 接口用于生成 Anki 卡片文本；配置随系统数据一并同步至 Gist。',
    profileListEmpty: '暂无模型档案',
    profileActiveBadge: '使用中',
    profileDefaultName: '默认模型',
    profileAdd: '添加档案',
    profileDuplicate: '复制档案',
    profileDelete: '删除档案',
    profileName: '档案名称',
    profileNameHint: '用于区分多个模型配置',
    profileNamePlaceholder: '例如：Gemini 主力',
    apiType: 'API 类型',
    apiTypeHint: '选择 Gemini 原生或通用 OpenAI 兼容接口',
    baseUrl: 'Base URL',
    baseUrlHint: 'API 根地址，可填代理或兼容服务地址',
    baseUrlPlaceholder: 'https://...',
    modelId: '模型 ID',
    modelIdHint: '如 gemini-3.5-flash-lite / gpt-4o-mini',
    modelIdPlaceholder: 'model-id',
    apiKey: 'API Key',
    apiKeyHint: '仅保存在本机浏览器；设置加密口令后，上传 Gist / 导出备份时以密文同步',
    apiKeyPlaceholder: 'sk-*** 或 AIza***',
    apiKeyStoredPlaceholder: '已保存，留空则不修改',

    passphraseTitle: 'Anki API Key 加密（可选）',
    passphraseSub: '可选：设置加密口令后，API Key 将以密文形式上传 Gist / 导出备份，拉取或导入时用口令解密还原。未设置口令时 API Key 仅保存在本机，不会上传或写入备份。',
    passphraseLabel: '加密口令',
    passphraseHint: '仅保存在本设备；口令不会上传 Gist 或写入备份',
    passphrasePlaceholder: '输入口令，用于加密 / 解密 API Key',
    passphraseRemember: '在本设备记住口令（每次打开自动解锁）',
    savePassphrase: '保存口令',
    clearPassphrase: '清除口令',
    passphraseStatusNone: '未设置口令（API Key 仅保存在本机）',
    passphraseSyncHintNoPassphrase: 'API Key 将不会上传到 Gist / 写入备份（其他数据正常同步）',
    passphraseStatusSession: '当前会话已解锁：可加密上传 / 解密拉取（未在本设备记住）',
    passphraseStatusRemembered: '口令已保存并记住：每次打开自动解锁',
    passphraseStatusLockedRemembered: '口令已记住但当前会话未解锁',

    // API 配置卡上的加密状态行（只读；口令本体在「数据与同步」组管理）
    apiEncryptionStatusEncrypted: 'API Key 已加密（口令保护，随 Gist / 备份为密文）',
    apiEncryptionStatusPlain: 'API Key 未加密（仅保存在本机）',
    apiEncryptionStatusEmpty: '未保存 API Key',

    promptTitle: 'Anki 处理机提示词',
    promptSub: '内置默认提示词；可修改并保存自定义提示词，随 Gist 一并上传与拉取。',
    systemPrompt: 'System Prompt',
    systemPromptHint: '留空则使用默认提示词',
    promptPlaceholder: '在此输入自定义提示词，留空则使用内置默认提示词。',
    promptStatusDefault: '当前使用：内置默认提示词',
    promptStatusCustom: '当前使用：自定义提示词（随 Gist 一并同步）',
    savePrompt: '保存提示词',

    tagsTitle: '生词本标签管理',
    tagsSub: '自定义生词本顶部的分类标签。Deutsch/Anki 为系统默认，不可删除或改名。',
    tagsApkgNote: 'APKG 导出可按标签分组，目标卡组与笔记类型在「Anki 处理机」组配置。',
    tagsApkgJump: '去配置',
    addTagBtn: '添加标签',
    newTagPlaceholder: '新标签名称',
    renameAria: '重命名',
    deleteAria: '删除',
    renameTagAria: '重命名 {name}',
    deleteTagAria: '删除 {name}'
  },

  /* ========================================================================
   * defaults · 出厂种子数据
   * ====================================================================== */
  defaults: {
    untitledTask: '未命名任务',
    untitledRule: '未命名轮换规则',
    defaultCategory: '常规',

    cet6RuleName: 'CET-6 每日专项',
    cet6Days: [
      '今日专项：听力',
      '今日专项：写作',
      '今日专项：翻译',
      '今日专项：选词填空',
      '今日专项：长篇阅读',
      '今日专项：仔细阅读',
      '周六：休息日（不计入今日进度）'
    ],

    workflow1Title: 'Tageschau in einfacher Sprache',
    workflow1Desc: '观看最新一期',
    workflow2Title: '输入视频中的生词（至少7个）',
    workflow2Desc: '校验今日 tgs 分类生词数（≥7 自动打卡）',
    workflow3Title: '复习 CET-6',
    workflow4Title: 'Anki - Deutsch',
    workflow5Title: 'Anki - English',
    workflow6Title: 'Anki - 导入',
    workflow6Desc: '确认将今天生成的德语生词与英语生词批量导入 Anki',
    workflow7Title: 'Anki - 清理旗标'
  },

  /* ========================================================================
   * toast · 系统提示与错误消息（按业务域分组）
   * ====================================================================== */
  toast: {
    workflow: {
      checkSuccess: '校验成功！今日 {category} 分类已记录 {count} 个生词，已为你完成打卡！',
      checkFail: '检查未通过：今天 {category} 分类下仅有 {count} 个生词（还需要 {remaining} 个才达标哦）',
      systemCheckOnly: '此任务由系统自动校验，不可手动打卡，请点击「检查」按钮。',
      updateStorageFail: '任务已更新，但本地存储写入失败。',
      completed: '任务已完成，继续保持节奏。',
      reopened: '任务已重新开放。',
      taskDeleted: '任务已删除。',
      taskUpdated: '任务已更新。',
      taskNotFound: '找不到该任务，可能已被删除。',
      editFailed: '编辑失败：任务已不存在。',
      taskAdded: '已添加新任务。',
      presetCreated: '已新建预设：{name}',
      presetSaved: '已保存预设：{name}',
      presetDeleted: '已删除预设。',
      workflowPresetCreated: '已新建工作流预设：{name}',
      workflowPresetDuplicated: '已复制工作流预设：{name}',
      workflowPresetRenamed: '预设已重命名为「{name}」。',
      workflowPresetDeleted: '已删除工作流预设。',
      workflowPresetSwitched: '已切换到「{name}」。',
      workflowPresetSaveFailed: '预设保存失败，请稍后重试。',
      workflowPresetNameEmpty: '预设名称不能为空。',
      workflowPresetDeleteActive: '使用中的预设不可删除，请先切换到其他预设。',
      workflowPresetSwitchFlushFailed: '当前预设保存失败，未执行切换。',
      workflowPresetSwitchFailed: '切换预设失败，已保留原预设。',
      prerequisitesLocked: '需先完成前置任务：{list}',
      taskSnoozed: '该任务今日已搁置，不可完成。',
      snoozeSaved: '已搁置 {count} 项今日任务。',
      snoozeCleared: '已取消今日所有搁置。',
      snoozeSaveFailed: '搁置保存失败，请重试。',
      snoozeOpenFailed: '搁置弹窗打开失败，请稍后重试。'
    },

    memo: {
      contentEmpty: '内容不能为空，如需删除请用删除按钮。',
      updated: '笔记已更新。',
      deleted: '笔记已删除。',
      copied: '已复制笔记内容。',
      copyFailed: '复制失败，请手动选中内容后复制。',
      inputEmpty: '先在输入框里写下一个单词吧～',
      appendedToToday: '已追加到今日 {tag} · {category}。',
      appendedToTomorrow: '已追加到明日 {tag} · {category}。',
      createdToday: '已新建今日 {tag} · {category} 卡片。',
      createdTomorrow: '已新建明日 {tag} · {category} 卡片。',
      duplicateWord: '「{word}」已存在于{date} {tag} 的笔记中，未重复添加。',
      deleteNoteConfirm: '确认删除这条笔记？',
      tagNameEmpty: '标签名称不能为空。',
      tagExists: '该标签已存在，请勿重复添加。',
      tagAdded: '已添加标签「{name}」。',
      tagRenamed: '标签已重命名为「{name}」。',
      tagDeleted: '已删除标签「{name}」。',
      deleteTagConfirm: '确认删除标签「{name}」？已有笔记不受影响，但标签栏将不再显示该分类。'
    },

    anki: {
      noWordsInput: '请先输入需要处理的单词。',
      noApiConfig: '请先在设置中配置 API Key 与模型。',
      ankiInputNotFound: '未找到 Anki 处理机输入框。',
      ankiCopied: '已复制到 Anki 处理机。',
      ankiCopyFailed: '复制到 Anki 处理机失败。',
      promptLoadFailed: 'Prompt 模板加载失败，已中止处理。',
      aiFailed: 'AI 处理失败，请稍后重试。',
      aiDone: 'AI 处理完成。',
      aiError: 'AI 处理异常，请稍后重试。',
      batchParseFailed: 'AI 输出解析失败，没有可用的卡片内容。',
      languageUndetermined: '这篇笔记语言无法判定，未生成卡片。模型理由：{reason}',
      outputEmptyCopy: '输出区为空，无可复制内容。',
      copied: '已复制到剪贴板。',
      copyFailed: '复制失败，请手动选中输出区文本复制。',
      outputEmptyDownload: '输出区为空，无可下载内容。',
      downloadStarted: '已开始下载 Anki 导入文件。',
      categoryCopied: '已复制「{name}」分类。',
      categoryDownloadStarted: '已开始下载「{name}」.txt。',
      promptSaveFailed: '提示词保存失败，请检查浏览器存储权限。',
      promptSaved: '提示词已保存，后续处理将使用自定义提示词。',
      promptRestored: '已恢复默认提示词。',
      promptRestoreFailed: '恢复默认提示词失败，请检查浏览器存储权限。',
      promptRestoredDefault: '已恢复默认提示词，后续处理将使用内置默认提示词。',
      cannotDeleteLastProfile: '至少需要保留一个模型档案。',
      deleteProfileConfirm: '确认删除当前模型档案？删除后配置不可恢复。',
      configSaveFailed: 'Anki API 配置保存失败，请检查浏览器存储权限。',
      configSaved: 'Anki API 配置已保存。',
      defaultPromptEmpty: '默认提示词为空，请检查项目配置。',
      defaultPromptLoadFailed: '无法加载默认提示词，请稍后重试。',
      passphraseEmpty: '口令不能为空。',
      passphraseSaved: '加密口令已保存（仅当前会话有效）。',
      passphraseSavedRemembered: '加密口令已保存，并已记住在本设备。',
      passphraseSaveFailed: '加密口令保存失败，请检查浏览器存储权限。',
      passphraseCleared: '已清除加密口令。',
      passphraseClearConfirm: '确认清除加密口令？\n\n清除后无法再加密上传，也无法解密已加密的 Gist / 备份数据（本地明文 API Key 仍可继续使用）。',
      decryptFailed: '解密失败：口令错误或备份数据已损坏。',
      plainApiKeyWarning: '备份包含明文 API Key（旧版本格式）。为安全起见，建议设置加密口令后重新上传。',
      cryptoUnavailable: '当前环境不支持加密（Web Crypto API 不可用）。加密需在安全上下文下运行，请通过 https:// 或 http://localhost 访问本应用（直接用 file:// 打开、或经局域网 IP 的 http:// 访问均不支持）。',
      keyOmittedUpload: '已上传 Gist：API Key 未包含（{reason}），其他数据已同步。',
      keyOmittedExport: '已导出备份：API Key 未包含（{reason}），其他数据已写入文件。',
      keyOmittedPull: '已拉取 Gist：API Key 未还原（{reason}），已保留本地 API Key，其他数据已同步。',
      ankiSyncBlocked: '已保护本地 Anki 配置：远端 API Key 无法解密，未应用 Anki 配置，也未覆盖云端数据。请先解锁加密口令后重试。',
      keyOmitReasonNoPass: '未设置加密口令',
      keyOmitReasonCrypto: '当前环境不支持加密',
      keyOmitReasonError: '加密 / 解密失败',
      importPassphrasePrompt: '该备份中的 API Key 已加密，请输入加密口令以解密：',
      apkgConfigRequired: '请先在设置中配置此标签的 APKG 导出目标。',
      apkgGenerated: 'APKG 已生成（{count} 条词条），双击文件导入 Anki。',
      apkgFailed: 'APKG 生成失败，请稍后重试。',
      apkgEmpty: '输出区为空，无可导出内容。',
      apkgEmptyExport: '没有可导出的有效词条，请检查内容格式（每行至少两列，用 | 分隔）。',
      apkgBusy: '正在生成 APKG，请等待当前导出完成。',
      apkgInputTooLarge: '待导出文本过大（超过约 2 MB），请减少词条后重试。',
      apkgNoteLimitExceeded: '有效词条超过 2000 条上限，请分批导出。',
      apkgInvalidModelId: '笔记类型 ID 超出安全范围或格式无效，请在设置中检查。',
      apkgDuplicateModelId: '多个标签配置使用了相同的笔记类型 ID，但字段或模板定义不同，请调整配置后重试。',
      apkgEngineLoadFailed: 'APKG 引擎加载失败，请检查网络后重试。',
      apkgSettingsSaved: 'APKG 导出配置已保存。',
      apkgSettingsSaveFailed: 'APKG 导出配置保存失败，请检查浏览器存储权限。',
      apkgFieldNamesEmpty: '字段名不能为空，请检查「字段名」输入（逗号分隔，按顺序对应）。',
      apkgFieldNamesDuplicate: '字段名不能重复：「{name}」出现了多次，请修改后再保存。',
      categoryApkgEmpty: '该分类内容为空，无法导出 APKG。',
      categoryApkgGenerated: '「{name}」分类 APKG 已生成（{count} 条词条），双击文件导入 Anki。'
    },

    backup: {
      importCancelled: '已取消导入。',
      storageWriteFailed: '写入 LocalStorage 失败，请检查浏览器存储权限。',
      importPartialPersistFailed: '导入已完成，但部分数据未能写入本地存储，刷新后可能不完整，请检查浏览器存储权限。',
      importSuccess: '导入成功：{tasks} 任务 / {rules} 规则 / {notes} 笔记。',
      fileRecognized: '已识别：{name}',
      fileSelected: '已选择：{name}',
      jsonOnly: '请选择 .json 格式的备份文件。',
      jsonParseFailed: 'JSON 解析失败，文件可能损坏。',
      exportDone: '已生成备份文件（{tasks} 条任务 / {rules} 条轮换规则 / {notes} 条笔记）并开始下载。',
      exportFailed: '导出失败，请稍后重试。',
      resetToDefaultConfirm: '确认把任务列表恢复为出厂默认？\n\n* 仅重置 workflows 配置；\n* 轮换规则、打卡勾选与生词笔记不会被改动。',
      resetToDefaultDone: '已恢复默认任务列表。',
      importConfirmMsg: '导入将覆盖当前设备的：\n  · 任务配置列表（{tasks} 条）\n  · 轮换规则（{rules} 条）\n  · 生词笔记（{notes} 条）\n{historyLine}{ankiLine}\n注意：今日打卡勾选状态将从备份中恢复（如存在）。\n\n导出时间：{time}\n版本：{version}\n\n确定继续吗？',
      historyLine: '  · 跨天打卡历史（{days} 天）\n',
      ankiLine: '  · Anki API 配置（API Key 以密文形式存储）\n',
      unknown: '未知',
      validateEmpty: '备份文件结构为空或格式不合法。',
      validateVersion: '不兼容的备份版本：{version}，需要 1.0 / 1.1 / 1.2 / 1.3 系列。',
      validateMissingData: '备份文件缺少 data 字段。',
      validateWorkflows: 'data.workflows 应为任务数组。',
      validateMemos: 'data.memos 应为笔记数组。',
      validateHistory: 'data.completionHistory 应为对象。',
      validateUserSettings: 'data.userSettings 应为对象。',
      validateAnkiSettings: 'data.ankiSettings 应为对象。'
    },

    gist: {
      needCredentials: '请先填写 GitHub Token 与 Gist ID。',
      uploading: '正在上传到 Gist…',
      uploaded: '已上传到 Gist。',
      pulling: '正在从 Gist 拉取备份…',
      pullingBusy: '正在从 Gist 拉取…',
      noBackup: 'Gist 中找不到备份文件。',
      invalidJson: 'Gist 文件不是合法的 JSON。',
      pulled: '已从 Gist 拉取并覆盖本地数据。',
      configSaveFailed: 'Gist 配置保存失败，请检查浏览器存储权限。',
      configSaved: 'Gist 同步配置已保存。',
      configCleared: '已清除本机保存的 GitHub Token 与 Gist ID。',
      clearConfirm: '确认清除本机保存的 GitHub Token 与 Gist ID？\n\n清除后将停止自动同步，云端 Gist 数据不会被删除。',
      uploadFailed: 'Gist 上传失败：{msg}',
      pullFailed: 'Gist 拉取失败：{msg}',
      /* 异常兜底：不把异常原文拼进界面 */
      uploadException: '上传失败，请稍后重试。',
      pullException: '拉取失败，请稍后重试。',
      unknownError: '发生未知错误',
      authFailed: '认证失败：Token 无效或已过期。',
      notFound: '找不到该 Gist，请检查 Gist ID。',
      networkUploadFailed: '网络异常，上传失败。',
      networkPullFailed: '网络异常，拉取失败。',
      uploadHttp: '上传失败（HTTP {status}）',
      pullHttp: '拉取失败（HTTP {status}）',
      conflictResolved: '检测到云端有新数据，已自动拉取并刷新。',
      conflictMerged: '检测到云端有新数据，已自动合并（保留本机改动）并上传。',
      conflictCheckFailed: '无法确认云端状态（网络异常），已取消本次上传以避免覆盖云端数据，请稍后重试。',
      conflictPullFailed: '检测到云端有新数据，但自动合并失败，本次上传已取消。请稍后重试。',
      uploadVerifyFailed: '上传后校验未通过：云端在此期间被其它设备修改，已停止以避免覆盖。请稍后重试。',
      uploadVerifyUnknown: '上传请求已发送，但无法确认云端最终内容（回读失败）。本地修改仍标记为未同步，请检查网络后手动重试。',
      pullOverwriteTitle: '云端与本地不一致',
      pullOverwriteMessage: '云端备份与本地数据存在差异。继续将从云端覆盖本地数据，本地尚未同步的修改会丢失。是否继续？',
      pullOverwriteConfirm: '从云端覆盖本地',
      pullCanceled: '已取消拉取，本地数据保持不变。',
      applyFailed: '已从 Gist 读取备份，但写入本地失败，已回滚为原数据。请检查浏览器存储权限。'
    },

    reset: {
      confirmReset: '确认要立即清空今日所有已打卡任务？\n\n清空前会自动把当前已完成状态归档到昨日的历史记录里。',
      manualResetDone: '已手动重置今日打卡状态。',
      resetAt: '上次自动重置于 {date} · 今天 {today}',
      neverReset: '尚未执行过自动重置 · 今天 {today}',
      historyDays: '{count} 天历史已留存'
    },

    system: {
      networkError: '网络异常，请求失败。',
      badConfig: 'API 配置不完整（Base URL 或模型 ID 缺失），请检查设置。',
      apiEmpty: 'API 返回为空，请检查模型或重试。',
      timeout: '请求超时，请稍后重试。',
      gemini400: '请求参数有误（400），请检查模型 ID 与 Base URL。',
      gemini401: 'API Key 无效或无权限（{status}）。',
      gemini404: '找不到该模型（404），请检查 Base URL 与模型 ID。',
      gemini429: '请求过于频繁或额度不足（429），请稍后重试。',
      geminiHttp: 'Gemini 请求失败（HTTP {status}）。',
      openai401: 'API Key 无效（401）。',
      openai404: '接口或模型不存在（404），请检查 Base URL 与模型 ID。',
      openai429: '请求过于频繁或额度不足（429），请稍后重试。',
      openaiHttp: 'OpenAI 请求失败（HTTP {status}）。',

      /* ---- 统一通知（notify）与全局错误兜底 ----
       * 原则：界面只出现"人话 + 下一步该做什么"，
       * 异常原文（例如 Failed to fetch / TypeError）只进控制台，不进界面。 */
      userNetwork: '网络连接失败，请检查网络后重试。',
      userStorage: '本地保存失败，请检查浏览器存储权限后重试。',
      userValidation: '输入内容不符合要求，请检查后重试。',
      userAuth: '认证失败，请检查密钥或重新登录后重试。',
      userBusiness: '操作未能完成，请稍后重试。',
      userSystem: '页面出现异常，若功能不可用请刷新页面重试。',
      userUnknown: '操作失败，请重试；若反复出现请刷新页面。',
      renderRefreshFailed: '部分界面未能刷新，请刷新页面重试。',
      bindInitFailed: '部分交互未能初始化，请刷新页面重试。',
      dailyResetFailed: '今日状态重置失败，请刷新页面或手动重置。',
      /* 通知模块 UI 文案 */
      moreCount: '还有 {count} 条',
      repeatCount: '{message}（{count} 次）',
      closeToastAria: '关闭提示',
      /* 启动同步失败：不再拼接原始原因（可能是英文异常），改为固定人话 */
      startupSyncFailed: '启动时同步云端数据失败，可稍后在「设置与数据」中手动拉取。'
    }
  }
}

/**
 * 模板渲染：把 {key} 占位符替换为传入变量的值。
 * @param {string} template 含 {key} 占位符的文案
 * @param {object} vars     占位符取值，如 { name: 'CET-6' }
 * @returns {string}
 */
export function t(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? String(vars[key]) : match
  )
}

/**
 * 把 index.html 中静态文案一次性应用到 DOM。
 * 支持以下 data-* 指令：
 *   data-i18n            → 文本内容（textContent）
 *   data-i18n-html       → HTML 内容（innerHTML，用于含 <span> 的标题）
 *   data-i18n-placeholder→ placeholder 属性
 *   data-i18n-aria       → aria-label 属性
 *   data-i18n-title      → <title> 标签（document.title）
 *   data-i18n-meta-content → <meta name="description"> 的 content
 * 页面初始化时调用一次即可，动态渲染的文案由各模块直接引用 I18N。
 */
function resolveI18nPath(key) {
  // 支持两种写法：'common.nav.flow' 点路径；或裸键（自动归入 common 模块）
  if (key.includes('.')) {
    return key.split('.').reduce((acc, k) => (acc ? acc[k] : undefined), I18N)
  }
  return I18N.common[key]
}

export function applyI18nToDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = resolveI18nPath(el.dataset.i18n)
    if (typeof value === 'string') el.textContent = value
  })

  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const value = resolveI18nPath(el.dataset.i18nHtml)
    if (typeof value === 'string') el.innerHTML = value
  })

  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const value = resolveI18nPath(el.dataset.i18nPlaceholder)
    if (typeof value === 'string') el.setAttribute('placeholder', value)
  })

  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const value = resolveI18nPath(el.dataset.i18nAria)
    if (typeof value === 'string') el.setAttribute('aria-label', value)
  })

  const titleEl = root.querySelector('title[data-i18n-title]')
  if (titleEl && I18N.common.brandTitle !== undefined) {
    document.title = I18N.common.brandTitle
  }

  const metaEl = root.querySelector('meta[name="description"][data-i18n-meta-content]')
  if (metaEl && I18N.common.metaDescription !== undefined) {
    metaEl.setAttribute('content', I18N.common.metaDescription)
  }
}
