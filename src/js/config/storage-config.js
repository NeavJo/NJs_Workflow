import { normalizeTask } from './workflow-config.js'
import { normalizeRotationRuleList } from './rotation-rules.js'

export const WORKFLOWS_STORAGE_KEY = 'njs-workflow-config'

// 工作流预设（多套任务方案）的独立存储域。
// 注意：「预设」一词在轮换规则中已使用，代码里统一用 workflowPreset 前缀区分。
export const WORKFLOW_PRESETS_STORAGE_KEY = 'njs-workflow-presets'

export const WORKFLOW_PRESET_NAME_MAX = 32

export const COMPLETION_HISTORY_STORAGE_KEY = 'njs-workflow-completion-history'

export const SNOOZE_STORAGE_KEY = 'njs-workflow-snooze-records'

export const LAST_RESET_DATE_STORAGE_KEY = 'njs-workflow-last-reset-date'

export const GIST_SETTINGS_STORAGE_KEY = 'njs-workflow-gist-settings'

export const USER_SETTINGS_STORAGE_KEY = 'njs-workflow-user-settings'

export const ANKI_SETTINGS_STORAGE_KEY = 'njs-workflow-anki-settings'

export const ANKI_EXPORT_SETTINGS_STORAGE_KEY = 'njs-workflow-anki-export-settings'

export const ANKI_API_TYPES = ['gemini', 'openai']

export const DEFAULT_ANKI_PROFILE = Object.freeze({
  id: '',
  name: '',
  apiType: 'gemini',
  baseUrl: 'https://generativelanguage.googleapis.com',
  modelId: 'gemini-3.5-flash-lite',
  apiKey: '',
  apiKeyEncrypted: ''
})

export const DEFAULT_ANKI_SETTINGS = Object.freeze({
  profiles: [
    {
      id: '',
      name: '',
      apiType: 'gemini',
      baseUrl: 'https://generativelanguage.googleapis.com',
      modelId: 'gemini-3.5-flash-lite',
      apiKey: '',
      apiKeyEncrypted: ''
    }
  ],
  activeProfileId: '',
  prompt: ''
})

// 笔记类型默认字段名：与 Prompt 约定的 3 字段（F1 | F2 | F3）一一对应。
// 仅作为未填写时的兜底；实际字段数量由用户在设置里填写，允许目标笔记类型有更多字段
// （例如第 4 个字段由用户手动补充，导出时留空占位）。
export const DEFAULT_ANKI_EXPORT_FIELD_NAMES = Object.freeze(['Front', 'Back', 'Example'])

// 默认卡片模板名。Anki 在无数字 ID 时按「模板名」匹配模板，
// 名称不一致会追加一个新模板从而多生成一张卡，因此同样需要可配置。
export const DEFAULT_ANKI_EXPORT_TEMPLATE_NAME = 'Card 1'

export const DEFAULT_ANKI_EXPORT_SETTINGS = Object.freeze({
  tagConfigs: {},
  defaultConfig: {
    deckName: 'Import::Anki',
    modelName: 'Basic',
    // 手动指定的目标笔记类型 ID（字符串形式的纯数字）：留空则维持旧的自动新建行为。
    // Anki 导入 APKG 时按内部数字 ID 匹配笔记类型，只有给出同一 ID 才会复用已有类型。
    modelId: '',
    // 目标笔记类型的前 3 个字段名，需与 Anki 中已有笔记类型一致才能干净复用（不新增字段）。
    fieldNames: [...DEFAULT_ANKI_EXPORT_FIELD_NAMES],
    // 目标笔记类型的模板名，需与已有模板一致，避免 Anki 追加模板导致重复出卡。
    templateName: DEFAULT_ANKI_EXPORT_TEMPLATE_NAME
  }
})

/**
 * 归一化笔记类型 ID：只接受纯数字字符串，其余一律视为空（未指定）。
 * Anki 的 NotetypeId 是 i64，写入非数字会在 models JSON 里形成非法 id 导致导入失败。
 */
export function normalizeAnkiModelId(value) {
  const text = typeof value === 'string'
    ? value.trim()
    : typeof value === 'number' && Number.isFinite(value)
      ? String(Math.trunc(value))
      : ''
  return /^\d+$/.test(text) ? text.replace(/^0+(?=\d)/, '') : ''
}

/**
 * 归一化导出字段名：保留用户填写的字段数量（不再固定 3 个）。
 *  - 目标笔记类型的字段数必须与之完全一致（Anki 的 equal_schema 逐位按名+数量比对），
 *    因此这里不能截断或补齐到固定长度，否则字段数不符会触发 Anki 克隆出新类型。
 *  - 空缺位置（空串）回落到同名位置的默认名；尾部连续空缺直接丢弃，避免生成无名字段。
 *  - 无有效输入时返回默认三字段的副本。
 */
export function normalizeAnkiExportFieldNames(value) {
  const list = Array.isArray(value) ? value : []
  const names = []
  for (let i = 0; i < list.length; i += 1) {
    const name = typeof list[i] === 'string' ? list[i].trim() : ''
    names.push(name || DEFAULT_ANKI_EXPORT_FIELD_NAMES[i] || '')
  }
  // 仅裁掉尾部空白字段名，保留中间位置以维持与 Prompt 字段顺序的一一对应。
  while (names.length > 0 && !names[names.length - 1]) names.pop()
  if (names.length === 0) return [...DEFAULT_ANKI_EXPORT_FIELD_NAMES]
  return names
}

/**
 * 归一化模板名：空串回落到默认模板名，避免出现无名模板导致 Anki 追加模板。
 */
export function normalizeAnkiExportTemplateName(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  return text || DEFAULT_ANKI_EXPORT_TEMPLATE_NAME
}

/**
 * 校验导出字段名列表是否可用于生成目标笔记类型。
 * Anki 的笔记类型要求字段名唯一且非空：重复名会让模板 `{{字段名}}` 指向多个字段、
 * 并使 equal_schema 比对失败；空名会写出无名字段，导入后表现为异常卡片。
 * 返回 null 表示合法，否则返回 { reason, ... } 供调用方提示。
 */
export function validateAnkiExportFieldNames(fieldNames) {
  const list = Array.isArray(fieldNames) ? fieldNames : []
  if (list.length === 0) return { reason: 'empty-list' }
  const seen = new Set()
  for (let i = 0; i < list.length; i += 1) {
    const name = typeof list[i] === 'string' ? list[i].trim() : ''
    if (!name) return { reason: 'empty', index: i }
    if (seen.has(name)) return { reason: 'duplicate', name }
    seen.add(name)
  }
  return null
}

export const DEFAULT_GIST_SETTINGS = Object.freeze({
  token: '',
  gistId: '',
  lastSyncAction: '',
  lastSyncTime: '',
  // 最近一次已同步的 Gist 服务端版本号（GitHub 返回的 updated_at）。
  // 冲突检测用它做「服务端版本 vs 服务端版本」比较，避免依赖设备时钟 / 时区。
  lastGistUpdatedAt: ''
})

export const DEFAULT_USER_SETTINGS = Object.freeze({
  // 高级视觉效果：开启后启用 MHW 风格的厚重感与灵动光效动效。
  advancedVisual: false,
  workflowBorderParticleSpeed: 1,
  workflowFairyDriftSpeed: 1,
  workflowFairyChaseSpeed: 1
})

function generateAnkiProfileId() {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `anki-profile-${random}`
}

function normalizeAnkiApiType(value) {
  return ANKI_API_TYPES.includes(value) ? value : 'gemini'
}

function normalizeAnkiBaseUrl(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!text) return text
  try {
    return new URL(text).toString()
  } catch {
    return text
  }
}

export function normalizeAnkiProfile(raw, index = 0, fallbackName = '') {
  const safe = raw && typeof raw === 'object' ? raw : {}
  const name = typeof safe.name === 'string' ? safe.name.trim() : ''
  return {
    id: typeof safe.id === 'string' && safe.id.trim() ? safe.id.trim() : generateAnkiProfileId(),
    name: name || fallbackName || `模型 ${index + 1}`,
    apiType: normalizeAnkiApiType(safe.apiType),
    baseUrl: normalizeAnkiBaseUrl(safe.baseUrl),
    modelId: typeof safe.modelId === 'string' ? safe.modelId.trim() : '',
    apiKey: typeof safe.apiKey === 'string' ? safe.apiKey : '',
    apiKeyEncrypted: typeof safe.apiKeyEncrypted === 'string' ? safe.apiKeyEncrypted : ''
  }
}

export function normalizeAnkiSettings(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  // 旧版 localStorage / 备份可能保存单对象：
  // { apiType, baseUrl, modelId, apiKey, apiKeyEncrypted, prompt }
  // 先检测"单配置"形态，再迁移为一个档案，避免旧用户升级后配置丢失。
  const looksLikeLegacySingleProfile =
    Object.prototype.hasOwnProperty.call(source, 'apiType') ||
    Object.prototype.hasOwnProperty.call(source, 'baseUrl') ||
    Object.prototype.hasOwnProperty.call(source, 'modelId') ||
    Object.prototype.hasOwnProperty.call(source, 'apiKey') ||
    Object.prototype.hasOwnProperty.call(source, 'apiKeyEncrypted')

  let rawProfiles
  if (Array.isArray(source.profiles)) {
    rawProfiles = source.profiles
  } else if (looksLikeLegacySingleProfile) {
    rawProfiles = [source]
  } else {
    rawProfiles = []
  }

  let profiles = rawProfiles
    .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    .map((item, index) => normalizeAnkiProfile(item, index))

  if (profiles.length === 0) {
    profiles = [
      {
        ...normalizeAnkiProfile(DEFAULT_ANKI_PROFILE, 0),
        id: generateAnkiProfileId()
      }
    ]
  }

  const idSet = new Set(profiles.map((profile) => profile.id))
  // 保持"至少一个档案"不变量：UI 可临时删到 0 个再新增；
  // 写入存储前 normalizeAnkiSettings 会兜底一个默认档案。
  let activeProfileId = typeof source.activeProfileId === 'string' ? source.activeProfileId.trim() : ''
  if (!idSet.has(activeProfileId)) {
    // 旧版没有 activeProfileId；优先沿用旧单配置迁移出的档案。
    activeProfileId =
      looksLikeLegacySingleProfile && profiles.length > 0 ? profiles[0].id : profiles[0].id
  }

  return {
    profiles,
    activeProfileId,
    prompt: typeof source.prompt === 'string' ? source.prompt.trim() : ''
  }
}

export function createAnkiProfile(partial = {}, index = 0) {
  const profile = normalizeAnkiProfile({
    ...DEFAULT_ANKI_PROFILE,
    ...partial,
    id: partial?.id || generateAnkiProfileId(),
    name: partial?.name || `模型 ${index + 1}`
  }, index)
  return profile
}

export function normalizeAnkiExportSettings(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const tagConfigs = {}
  const rawTagConfigs = source.tagConfigs && typeof source.tagConfigs === 'object' && !Array.isArray(source.tagConfigs)
    ? source.tagConfigs
    : {}
  for (const key of Object.keys(rawTagConfigs)) {
    const value = rawTagConfigs[key]
    if (!value || typeof value !== 'object') continue
    const deckName = typeof value.deckName === 'string' ? value.deckName.trim() : ''
    const modelName = typeof value.modelName === 'string' ? value.modelName.trim() : ''
    if (!deckName || !modelName) continue
    tagConfigs[key] = {
      deckName,
      modelName,
      modelId: normalizeAnkiModelId(value.modelId),
      fieldNames: normalizeAnkiExportFieldNames(value.fieldNames),
      templateName: normalizeAnkiExportTemplateName(value.templateName)
    }
  }
  const rawDefault = source.defaultConfig && typeof source.defaultConfig === 'object' && !Array.isArray(source.defaultConfig)
    ? source.defaultConfig
    : {}
  const defaultDeckName = typeof rawDefault.deckName === 'string' ? rawDefault.deckName.trim() : ''
  const defaultModelName = typeof rawDefault.modelName === 'string' ? rawDefault.modelName.trim() : ''
  return {
    tagConfigs,
    defaultConfig: {
      deckName: defaultDeckName || DEFAULT_ANKI_EXPORT_SETTINGS.defaultConfig.deckName,
      modelName: defaultModelName || DEFAULT_ANKI_EXPORT_SETTINGS.defaultConfig.modelName,
      modelId: normalizeAnkiModelId(rawDefault.modelId),
      fieldNames: normalizeAnkiExportFieldNames(rawDefault.fieldNames),
      templateName: normalizeAnkiExportTemplateName(rawDefault.templateName)
    }
  }
}

export function getActiveAnkiProfile(settings) {
  const normalized = normalizeAnkiSettings(settings)
  const active = normalized.profiles.find((profile) => profile.id === normalized.activeProfileId)
  return active || normalized.profiles[0]
}

export function hasAnkiProfileCredentials(profile) {
  if (!profile || typeof profile !== 'object') return false
  const hasModel = Boolean(profile.modelId)
  const hasKey = Boolean(profile.apiKey)
  // baseUrl 必须能解析为合法 URL（§6.5）：避免把坏 URL 拼进请求体；
  // 仅当三者齐备时判定"可运行"。
  const hasUrl = Boolean(profile.baseUrl) && isValidAnkiBaseUrl(profile.baseUrl)
  return hasModel && hasKey && hasUrl
}

/**
 * 校验 baseUrl 是否可解析为合法 URL（http/https），供 hasAnkiProfileCredentials 使用。
 * 仅做格式校验，不校验域名；失败返回 false 由调用方决定是否发起请求。
 */
export function isValidAnkiBaseUrl(value) {
  if (typeof value !== 'string') return false
  const text = value.trim()
  if (!text) return false
  try {
    const url = new URL(text)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function normalizeGistSettings(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {}
  const validActions = new Set(['', 'upload', 'pull'])
  const action = validActions.has(safe.lastSyncAction) ? safe.lastSyncAction : ''
  const time = typeof safe.lastSyncTime === 'string' ? safe.lastSyncTime : ''
  const gistUpdatedAt = typeof safe.lastGistUpdatedAt === 'string' ? safe.lastGistUpdatedAt : ''
  return {
    token: typeof safe.token === 'string' ? safe.token : '',
    gistId: typeof safe.gistId === 'string' ? safe.gistId : '',
    lastSyncAction: action,
    lastSyncTime: time,
    lastGistUpdatedAt: gistUpdatedAt
  }
}

export function normalizeCompletionHistory(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const result = {}
  for (const key of Object.keys(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue
    const value = raw[key]
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue
    // 新规范要求 daily record 是对象；旧数组等不符合规范的记录直接清空
    const ids = Array.isArray(value.completedIds)
      ? [...new Set(value.completedIds.filter((x) => typeof x === 'string' && x))]
      : []
    const totalTasks = Number.isInteger(value.totalTasks) && value.totalTasks >= 0 ? value.totalTasks : null
    if (ids.length === 0 && totalTasks === null) continue
    result[key] = { completedIds: ids, totalTasks }
  }
  return result
}

export function normalizeSnoozeRecords(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { version: 1, records: {} }
  const source = raw.records && typeof raw.records === 'object' && !Array.isArray(raw.records)
    ? raw.records
    : {}
  const records = {}
  for (const [date, value] of Object.entries(source)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !value || typeof value !== 'object' || Array.isArray(value)) continue
    const taskIds = [...new Set((Array.isArray(value.taskIds) ? value.taskIds : [])
      .filter((id) => typeof id === 'string' && id.trim()))]
    const snapshots = new Map((Array.isArray(value.taskSnapshots) ? value.taskSnapshots : [])
      .filter((item) => item && typeof item.id === 'string' && item.id.trim() && typeof item.title === 'string' && item.title.trim())
      .map((item) => [item.id, { id: item.id, title: item.title.trim() }]))
    const taskSnapshots = taskIds
      .filter((id) => snapshots.has(id))
      .map((id) => snapshots.get(id))
    const validIds = taskIds.filter((id) => snapshots.has(id))
    const reason = typeof value.reason === 'string' ? value.reason.trim().slice(0, 240) : ''
    const updatedAt = Number.isFinite(value.updatedAt) && value.updatedAt >= 0 ? Math.trunc(value.updatedAt) : 0
    if (validIds.length === 0 || taskSnapshots.length === 0) continue
    records[date] = { taskIds: validIds, taskSnapshots, reason, updatedAt }
  }
  return { version: 1, records }
}

export function normalizeUserSettings(raw, options = {}) {
  // 以 DEFAULT_USER_SETTINGS 为基底合并，确保缺失字段拿到默认值（尤其 boolean false），
  // 避免存储中缺字段时回显/逻辑把 false 误判为未设置。
  const base = { ...DEFAULT_USER_SETTINGS }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base
  // 高级视觉已重新启用并允许长期生效：持久化与备份中的 advancedVisual 按普通布尔字段接受。
  for (const key of Object.keys(raw)) {
    const v = raw[key]
    // 「追加到明日」已改为纯内存状态（刷新即取消），不再持久化。
    // 丢弃旧存储与旧备份中的残留键，避免它被继续写回快照造成跨设备残留。
    if (key === 'memoAppendTomorrow' || key === 'memoAppendTomorrowDate') continue
    if (key === 'workflowBorderParticleSpeed' || key === 'workflowFairyDriftSpeed' || key === 'workflowFairyChaseSpeed') {
      const speed = Number(v)
      if (Number.isFinite(speed)) base[key] = Math.min(10, Math.max(0.01, speed))
      continue
    }
    if (typeof v === 'boolean' || typeof v === 'string' || typeof v === 'number') {
      base[key] = v
    }
  }
  return base
}

/* ========================================================================
 * 工作流预设（Workflow Preset）
 *  一套预设 = 命名快照，自包含「任务数组 + 轮换规则」。
 *  真源仍是 workflow-store / rotation-store，预设只负责保存与切换。
 * ====================================================================== */

export function generateWorkflowPresetId() {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  return `wp-${random}`
}

/**
 * 归一化预设名：trim + 截断。返回空串表示无效（调用方保留旧名）。
 */
export function normalizeWorkflowPresetName(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  return text.slice(0, WORKFLOW_PRESET_NAME_MAX)
}

/**
 * 归一化单个预设。
 *  - workflows 允许为空数组（空预设是合法状态），只过滤非法任务，不回填默认任务。
 *  - rotationRules 深拷贝后再归一化，避免与 rotation-store 内存共享引用。
 */
export function normalizeWorkflowPreset(raw, index = 0) {
  const safe = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const workflows = Array.isArray(safe.workflows)
    ? safe.workflows.map(normalizeTask).filter(Boolean)
    : []
  const rotationRules = normalizeRotationRuleList(
    JSON.parse(JSON.stringify(Array.isArray(safe.rotationRules) ? safe.rotationRules : []))
  )
  const createdAt = Number.isFinite(safe.createdAt) && safe.createdAt > 0 ? Math.trunc(safe.createdAt) : Date.now()
  const updatedAt = Number.isFinite(safe.updatedAt) && safe.updatedAt > 0 ? Math.trunc(safe.updatedAt) : createdAt
  return {
    id: typeof safe.id === 'string' && safe.id.trim() ? safe.id.trim() : generateWorkflowPresetId(),
    name: normalizeWorkflowPresetName(safe.name) || `预设 ${index + 1}`,
    createdAt,
    updatedAt,
    workflows,
    rotationRules
  }
}

/**
 * 归一化预设信封：保证「至少一个预设」+「activePresetId 命中」两个不变量。
 * 全空/损坏时返回空集合，由调用方用当前 Store 数据引导生成。
 */
export function normalizeWorkflowPresetState(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const rawList = Array.isArray(source.presets) ? source.presets : []
  const presets = rawList
    .filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    .map((item, index) => normalizeWorkflowPreset(item, index))
  if (presets.length === 0) return { version: 1, activePresetId: '', presets: [] }
  const idSet = new Set(presets.map((preset) => preset.id))
  let activePresetId = typeof source.activePresetId === 'string' ? source.activePresetId.trim() : ''
  if (!idSet.has(activePresetId)) activePresetId = presets[0].id
  return { version: 1, activePresetId, presets }
}

export function createWorkflowPreset(partial = {}, index = 0) {
  const now = Date.now()
  return normalizeWorkflowPreset({
    ...partial,
    id: partial?.id || generateWorkflowPresetId(),
    createdAt: partial?.createdAt || now,
    updatedAt: partial?.updatedAt || now,
    name: partial?.name || `预设 ${index + 1}`
  }, index)
}
