import {
  createWorkflowPreset,
  normalizeWorkflowPresetName,
  normalizeWorkflowPresetState,
  WORKFLOW_PRESETS_STORAGE_KEY,
  WORKFLOWS_STORAGE_KEY
} from '../config/storage-config.js'
import { ROTATION_RULES_STORAGE_KEY } from '../config/rotation-rules.js'
import { I18N, t } from '../locales.js'
import { safeStorageGet, safeStorageSet } from '../core/storage.js'
import { DBG } from '../core/debug.js'
import { requestAutoUpload, suspendAutoUpload, resumeAutoUpload } from '../core/sync-hooks.js'
import { createPubSub } from '../utils/pubsub.js'
import {
  getWorkflows,
  persistWorkflows,
  serializeWorkflowArray,
  setWorkflows,
  onWorkflowsChange
} from './workflow-store.js'
import {
  getRotationRules,
  persistRotationRules,
  setRotationRules,
  onRotationRulesChange
} from './rotation-store.js'
import { pruneCompleted } from './completion-store.js'

/**
 * 工作流预设（Workflow Preset）状态源。
 *
 * 设计要点：
 *  - 真源仍是 workflow-store / rotation-store；预设只是「命名快照集合 + activePresetId」。
 *  - 写透同步：任务或轮换规则变更后，自动把 live 状态写回激活预设，保证
 *    「编辑当前工作流 == 编辑当前预设」。
 *  - 切换预设必须严格一致（先持久化成功再提交内存/emit），失败整体回滚，
 *    否则会留下「激活 id 指向 A、磁盘却是 B」的损坏状态。
 *  - 本模块不操作 DOM：切换成功后由调用方（设置页 UI）负责重渲染。
 */

let presetState = { version: 1, activePresetId: '', presets: [] }
const pubsub = createPubSub()
// 切换中：抑制写透同步，避免把目标预设刚写入的 live 状态写回来源预设。
let applying = false
// 写透同步中：防止 sync 内部再次触发 sync。
let syncing = false
let subscribed = false

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value ?? null))
}

function emit(reason, extra = {}) {
  pubsub.emit({
    reason,
    activePresetId: presetState.activePresetId,
    presets: presetState.presets,
    ...extra
  })
}

function findPreset(id) {
  return presetState.presets.find((preset) => preset.id === id) || null
}

export function getPresetState() {
  return presetState
}

export function getPresets() {
  return presetState.presets
}

export function getActivePresetId() {
  return presetState.activePresetId
}

export function getActivePreset() {
  return findPreset(presetState.activePresetId)
}

export function onWorkflowPresetsChange(fn) {
  return pubsub.on(fn)
}

export function persistPresets({ autoUpload = true } = {}) {
  const ok = safeStorageSet(WORKFLOW_PRESETS_STORAGE_KEY, presetState)
  DBG('persist:workflowPresets', { ok, count: presetState.presets.length, active: presetState.activePresetId })
  if (ok && autoUpload) requestAutoUpload()
  return ok
}

/**
 * 用 live Store 刷新激活预设快照并持久化。
 * 失败时回滚内存快照（磁盘未被改动），返回 false 由调用方决定是否阻断操作。
 */
function flushActivePreset({ reason = 'sync', autoUpload = true } = {}) {
  const index = presetState.presets.findIndex((preset) => preset.id === presetState.activePresetId)
  if (index === -1) return false
  const prev = presetState
  const nextPresets = presetState.presets.slice()
  nextPresets[index] = {
    ...nextPresets[index],
    workflows: serializeWorkflowArray(getWorkflows()),
    rotationRules: deepCopy(getRotationRules()),
    updatedAt: Date.now()
  }
  presetState = { ...presetState, presets: nextPresets }
  if (!persistPresets({ autoUpload })) {
    presetState = prev
    DBG('workflowPresets:sync:persist-failed', { reason })
    return false
  }
  return true
}

/**
 * 对外写透入口：订阅 Store 变更后调用。
 */
export function syncActivePresetFromStores({ reason = 'sync' } = {}) {
  if (applying || syncing) return true
  if (presetState.presets.length === 0) return true
  syncing = true
  try {
    const ok = flushActivePreset({ reason })
    if (ok) emit('sync', { syncReason: reason })
    return ok
  } finally {
    syncing = false
  }
}

function subscribeWriteThrough() {
  if (subscribed) return
  subscribed = true
  // 任务与轮换规则是两套独立 Store；任意一侧变更都要刷新当前预设快照。
  onWorkflowsChange(() => { syncActivePresetFromStores({ reason: 'workflow-change' }) })
  onRotationRulesChange(() => { syncActivePresetFromStores({ reason: 'rotation-change' }) })
}

/**
 * 启动引导：无预设数据时，用当前任务 + 轮换规则生成「默认方案」，零数据丢失。
 */
function bootstrapFromStores() {
  const preset = createWorkflowPreset({
    name: I18N.workflow.workflowPresetDefaultName,
    workflows: serializeWorkflowArray(getWorkflows()),
    rotationRules: deepCopy(getRotationRules())
  }, 0)
  presetState = { version: 1, activePresetId: preset.id, presets: [preset] }
  // 启动期写盘失败不阻断启动：内存仍可用，后续任意编辑会重试写透。
  if (!persistPresets({ autoUpload: false })) {
    DBG('workflowPresets:bootstrap:persist-failed')
  }
  DBG('workflowPresets:bootstrap', { id: preset.id, count: preset.workflows.length })
}

/**
 * 启动补写（防御性）：预设集合存在，但工作流 key 被外部清空时，
 * 直接用激活预设恢复 live 状态，避免 loadWorkflows 回落默认任务后又被写透覆盖。
 */
function restoreLiveStateIfStorageMissing() {
  const active = getActivePreset()
  if (!active) return
  let workflowRaw = null
  let rotationRaw = null
  try {
    workflowRaw = localStorage.getItem(WORKFLOWS_STORAGE_KEY)
    rotationRaw = localStorage.getItem(ROTATION_RULES_STORAGE_KEY)
  } catch (err) {
    DBG('workflowPresets:restore-check:error', String(err))
    return
  }
  if (workflowRaw === null && active.workflows.length > 0) {
    setWorkflows(active.workflows)
    persistWorkflows()
    DBG('workflowPresets:restore-workflows', { count: active.workflows.length })
  }
  if (rotationRaw === null && active.rotationRules.length > 0) {
    setRotationRules(active.rotationRules)
    persistRotationRules()
    DBG('workflowPresets:restore-rotation', { count: active.rotationRules.length })
  }
}

/**
 * 装载预设状态。必须在 loadRotationRules / loadWorkflows 之后调用。
 */
export function loadPresets() {
  const raw = safeStorageGet(WORKFLOW_PRESETS_STORAGE_KEY, null)
  presetState = normalizeWorkflowPresetState(raw)
  if (presetState.presets.length === 0) {
    bootstrapFromStores()
  } else {
    DBG('init:workflowPresets', {
      count: presetState.presets.length,
      active: presetState.activePresetId
    })
    restoreLiveStateIfStorageMissing()
  }
  subscribeWriteThrough()
  return presetState
}

/**
 * 纯内存 setter：仅供备份 / Gist 导入与回滚使用（自带持久化与回滚流程）。
 * 不写透、不触发 Gist 上传。
 */
export function applyPresetState(next, { emitChange = true, source = 'external' } = {}) {
  presetState = normalizeWorkflowPresetState(next)
  DBG('workflowPresets:apply', { source, count: presetState.presets.length })
  if (emitChange) emit(source)
  return presetState
}

/**
 * 把 live 工作流/轮换回滚到指定快照，并重新落盘。
 * applying 在此期间为 true，写透订阅不会把回滚值再写进预设。
 */
function rollbackLiveState(prevWorkflows, prevRotationRules) {
  try { setWorkflows(prevWorkflows) } catch (err) { DBG('workflowPresets:rollback:workflows', String(err)) }
  try { setRotationRules(prevRotationRules) } catch (err) { DBG('workflowPresets:rollback:rotation', String(err)) }
  try { persistWorkflows() } catch (err) { DBG('workflowPresets:rollback:persist-workflows', String(err)) }
  try { persistRotationRules() } catch (err) { DBG('workflowPresets:rollback:persist-rotation', String(err)) }
}

/**
 * 切换激活预设。
 * 时序：flush 当前 → 备份基线 → 应用内存 → 落盘 → 提交 activePresetId → 过滤打卡。
 * 返回 { ok, reason? }；成功时调用方负责重渲染。
 */
export function switchPreset(id) {
  if (applying) return { ok: false, reason: 'busy' }
  const target = findPreset(id)
  if (!target) return { ok: false, reason: 'not-found' }
  if (id === presetState.activePresetId) return { ok: true, noop: true }

  applying = true
  suspendAutoUpload()
  const prevWorkflows = deepCopy(getWorkflows())
  const prevRotationRules = deepCopy(getRotationRules())
  const prevState = presetState
  try {
    // 1. 切走前必须确认当前预设已落盘，否则会丢失未同步的编辑。
    if (!flushActivePreset({ reason: 'before-switch', autoUpload: false })) {
      return { ok: false, reason: 'flush-failed' }
    }
    // flush 成功会替换 presetState 引用，需重新取目标快照。
    const nextTarget = findPreset(id)
    if (!nextTarget) return { ok: false, reason: 'not-found' }

    // 2. 应用目标预设到 live Store（写透被 applying 抑制）。
    setWorkflows(deepCopy(nextTarget.workflows))
    setRotationRules(deepCopy(nextTarget.rotationRules))

    // 3. 落盘；任一侧失败都回滚到切换前状态。
    const workflowsOk = persistWorkflows()
    const rotationOk = persistRotationRules()
    if (!workflowsOk || !rotationOk) {
      rollbackLiveState(prevWorkflows, prevRotationRules)
      return { ok: false, reason: 'persist-failed' }
    }

    // 4. 提交激活 id；失败则连同 live 状态一起回滚。
    presetState = { ...presetState, activePresetId: id }
    if (!persistPresets({ autoUpload: false })) {
      // 磁盘上仍是「已 flush 的预设集合 + 旧 activeId」，内存同步回该形态，
      // 不能退回 flush 前的 prevState，否则预设快照会比磁盘更旧。
      presetState = { ...presetState, activePresetId: prevState.activePresetId }
      rollbackLiveState(prevWorkflows, prevRotationRules)
      return { ok: false, reason: 'persist-failed' }
    }

    // 5. 今日打卡按新任务 id 过滤（失败不阻断切换，下次加载会再次过滤）。
    try {
      pruneCompleted(new Set(nextTarget.workflows.map((task) => task.id)))
    } catch (err) {
      DBG('workflowPresets:prune-completed:error', String(err))
    }
  } finally {
    resumeAutoUpload()
    applying = false
  }

  emit('switch', { switchTo: id })
  // 切换期间 suspendAutoUpload，成功后再统一请求一次上传。
  requestAutoUpload()
  return { ok: true }
}

/**
 * 新建空预设（不切换）。任务为空，轮换规则继承当前激活预设，
 * 保证空预设之后添加任务时动态轮换标签仍可选。
 */
export function createWorkflowPresetAsNew(name) {
  const active = getActivePreset()
  // 名称由 UI 的新建草稿传入；未传时退回「预设 N」默认名。
  const normalizedName = normalizeWorkflowPresetName(name)
  const preset = createWorkflowPreset({
    name: normalizedName || t(I18N.workflow.workflowPresetNewName, { count: presetState.presets.length + 1 }),
    workflows: [],
    rotationRules: active ? deepCopy(active.rotationRules) : deepCopy(getRotationRules())
  }, presetState.presets.length)
  const prev = presetState
  presetState = { ...presetState, presets: [...presetState.presets, preset] }
  if (!persistPresets()) {
    presetState = prev
    return { ok: false, reason: 'persist-failed' }
  }
  emit('create', { presetId: preset.id })
  // 返回深拷贝，避免调用方直接改写 store 内部对象。
  return { ok: true, preset: deepCopy(preset) }
}

/**
 * 复制指定预设为副本（不切换）。名称自动去重（副本 / 副本 2 / 副本 3）。
 */
export function duplicateWorkflowPreset(id) {
  const source = findPreset(id)
  if (!source) return { ok: false, reason: 'not-found' }
  const existingNames = new Set(presetState.presets.map((preset) => preset.name))
  let candidateName = `${source.name} 副本`
  if (existingNames.has(candidateName)) {
    let seq = 2
    while (existingNames.has(`${source.name} 副本 ${seq}`)) seq += 1
    candidateName = `${source.name} 副本 ${seq}`
  }
  const preset = createWorkflowPreset({
    name: normalizeWorkflowPresetName(candidateName),
    workflows: deepCopy(source.workflows),
    rotationRules: deepCopy(source.rotationRules)
  }, presetState.presets.length)
  const prev = presetState
  presetState = { ...presetState, presets: [...presetState.presets, preset] }
  if (!persistPresets()) {
    presetState = prev
    return { ok: false, reason: 'persist-failed' }
  }
  emit('duplicate', { presetId: preset.id, sourceId: id })
  return { ok: true, preset: deepCopy(preset) }
}

/**
 * 改名：空名/纯空白拒绝（保留旧名），超长由归一化截断。
 */
export function renameWorkflowPreset(id, name) {
  const index = presetState.presets.findIndex((preset) => preset.id === id)
  if (index === -1) return { ok: false, reason: 'not-found' }
  const nextName = normalizeWorkflowPresetName(name)
  if (!nextName) return { ok: false, reason: 'empty-name' }
  const prev = presetState
  const nextPresets = presetState.presets.slice()
  nextPresets[index] = { ...nextPresets[index], name: nextName, updatedAt: Date.now() }
  presetState = { ...presetState, presets: nextPresets }
  if (!persistPresets()) {
    presetState = prev
    return { ok: false, reason: 'persist-failed' }
  }
  emit('rename', { presetId: id })
  return { ok: true, name: nextName }
}

/**
 * 删除预设。激活预设不可删除（UI 置灰 + 此处二次校验）。
 */
export function deleteWorkflowPreset(id) {
  if (id === presetState.activePresetId) return { ok: false, reason: 'active' }
  const index = presetState.presets.findIndex((preset) => preset.id === id)
  if (index === -1) return { ok: false, reason: 'not-found' }
  const prev = presetState
  presetState = {
    ...presetState,
    presets: presetState.presets.filter((preset) => preset.id !== id)
  }
  if (!persistPresets()) {
    presetState = prev
    return { ok: false, reason: 'persist-failed' }
  }
  emit('delete', { presetId: id })
  return { ok: true }
}