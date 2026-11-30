import { DBG } from '../core/debug.js'
import { I18N, t } from '../locales.js'
import { showToast } from '../ui.js'
import { createGuard } from '../utils/guard.js'
import { openModal, closeModal, openConfirmDialog, isModalOpen } from './modal.js'
import { renderWorkflow } from '../workflow/workflow-renderer.js'
import {
  loadPresets,
  getPresets,
  getActivePresetId,
  getActivePreset,
  onWorkflowPresetsChange,
  switchPreset,
  createWorkflowPresetAsNew,
  duplicateWorkflowPreset,
  renameWorkflowPreset,
  deleteWorkflowPreset
} from '../workflow/preset-store.js'
import { renderEditorList } from './workflow-editor.js'

/**
 * 工作流预设管理面板（UI 层）。
 *  - 渲染列表（radio 语义，激活行带「使用中」徽标）
 *  - 行点击切换；行内改名 + 复制 + 删除
 *  - 订阅 preset-store 变更，任何源（切换/导入/复制）都自动刷新
 *  - 失败提示走 toast；二次确认走 openConfirmDialog
 */

const UI_EVENT = 'workflow-presets'
const boundGuard = createGuard('workflowPresetsBound')
let subscribed = false
let renamingId = null
let selectedId = null   // 面板内选中（默认 = active）
// 新建草稿：点「新建」后先不落库，用户确认名称才真正创建；取消则什么都不留下。
let draftName = null

function root() { return document.getElementById('workflow-presets-modal') }
function listEl() { return document.getElementById('workflow-preset-list') }
function countEl() { return document.getElementById('workflow-preset-count') }
function tileSubEl() { return document.getElementById('workflow-preset-active-name') }

/**
 * 渲染任务子页 tile 副文案与「当前预设：{name}」信息。
 * 依赖 activePresetId，不在 modal 打开时也能刷新。
 */
export function renderActivePresetLabel() {
  const tile = tileSubEl()
  if (!tile) return
  const active = getActivePreset()
  const name = active ? active.name : I18N.workflow.workflowPresetUntitled
  // 副文案 = 预设摘要（任务数 + 轮换规则数）
  const taskCount = active ? active.workflows.length : 0
  const ruleCount = active ? active.rotationRules.length : 0
  tile.textContent = t(I18N.workflow.workflowPresetActiveLabel, { name })
  tile.title = `${name} · ${taskCount} 个任务 · ${ruleCount} 条轮换规则`
  tile.dataset.i18n = ''   // 清除 data-i18n 防止 applyI18nToDom 覆盖
}

function renderPresetList() {
  const list = listEl()
  if (!list) return
  const presets = getPresets()
  const activeId = getActivePresetId()
  if (selectedId === null || !presets.find((p) => p.id === selectedId)) {
    selectedId = activeId
  }

  // 数量提示
  const countNode = countEl()
  if (countNode) countNode.textContent = t(I18N.workflow.workflowPresetTaskCount, { count: presets.length })

  list.replaceChildren()
  if (presets.length === 0 && draftName === null) {
    const empty = document.createElement('div')
    empty.className = 'workflow-preset-list__empty'
    empty.textContent = I18N.workflow.workflowPresetEmpty
    list.appendChild(empty)
    return
  }

  for (const preset of presets) {
    const isActive = preset.id === activeId
    const isRenaming = renamingId === preset.id

    // 注意：行容器用 div 而非 button。行内还有 rename/copy/delete 三个按钮，
    // button 嵌套 button 是非法 HTML，会导致内层按钮点击被吞掉。
    const row = document.createElement('div')
    row.className = 'workflow-preset-row'
    row.dataset.presetId = preset.id
    row.setAttribute('role', 'radio')
    row.setAttribute('aria-checked', String(isActive))
    row.tabIndex = 0
    if (isActive) row.classList.add('is-active')

    const main = document.createElement('div')
    main.className = 'workflow-preset-row__main'
    main.innerHTML = `
      <span class="workflow-preset-row__radio" aria-hidden="true"><span class="workflow-preset-row__radio-dot"></span></span>
      <div class="workflow-preset-row__body">
        <strong class="workflow-preset-row__name"></strong>
        <div class="workflow-preset-row__meta"></div>
      </div>`
    main.querySelector('.workflow-preset-row__name').textContent = preset.name || I18N.workflow.workflowPresetUntitled
    const meta = main.querySelector('.workflow-preset-row__meta')
    meta.textContent = t(I18N.workflow.workflowPresetTaskCount, { count: preset.workflows.length })
    if (preset.rotationRules.length > 0) {
      meta.textContent += ` · ${preset.rotationRules.length} 条轮换`
    }
    if (isActive) {
      const badge = document.createElement('span')
      badge.className = 'workflow-preset-row__badge'
      badge.textContent = I18N.workflow.workflowPresetActiveBadge
      meta.appendChild(badge)
    }
    row.appendChild(main)

    // 行内改名时替换为输入框
    if (isRenaming) {
      renderRenameEditor(row, preset)
    } else {
      const actions = document.createElement('div')
      actions.className = 'workflow-preset-row__actions'
      const renameBtn = document.createElement('button')
      renameBtn.type = 'button'
      renameBtn.title = I18N.workflow.workflowPresetRenameBtn
      renameBtn.dataset.action = 'rename'
      renameBtn.dataset.presetId = preset.id
      renameBtn.innerHTML = `<span class="material-symbols" aria-hidden="true">edit</span>`
      const copyBtn = document.createElement('button')
      copyBtn.type = 'button'
      copyBtn.title = I18N.workflow.workflowPresetDuplicateBtn
      copyBtn.dataset.action = 'duplicate'
      copyBtn.dataset.presetId = preset.id
      copyBtn.innerHTML = `<span class="material-symbols" aria-hidden="true">content_copy</span>`
      const delBtn = document.createElement('button')
      delBtn.type = 'button'
      delBtn.title = I18N.workflow.workflowPresetDeleteBtn
      delBtn.dataset.action = 'delete'
      delBtn.dataset.presetId = preset.id
      delBtn.classList.add('is-danger')
      delBtn.disabled = isActive   // 激活预设不可删
      delBtn.setAttribute('aria-disabled', String(isActive))
      delBtn.innerHTML = `<span class="material-symbols" aria-hidden="true">delete</span>`
      actions.append(renameBtn, copyBtn, delBtn)
      row.appendChild(actions)
    }

    // 切换：整行可点；点到操作按钮时交给 handleAction（不能在行处理器里直接 return，
    // 否则 list 级委托收不到这次点击，表现为「三个按钮点击无反应」）。
    row.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]')
      if (btn) {
        e.stopPropagation()
        handleAction(btn.dataset.action, btn.dataset.presetId || preset.id)
        return
      }
      if (e.target.closest('input, .workflow-preset-row__rename-actions')) return
      handleRowClick(preset.id)
    })
    row.addEventListener('keydown', (e) => {
      if (e.target !== row) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleRowClick(preset.id)
      }
    })
    list.appendChild(row)
  }

  // 新建草稿行：只在确认后才写入 store。
  if (draftName !== null) {
    list.appendChild(createDraftRow())
  }
}

function createDraftRow() {
  const row = document.createElement('div')
  row.className = 'workflow-preset-row is-renaming is-draft'
  row.setAttribute('role', 'presentation')

  const input = document.createElement('input')
  input.type = 'text'
  input.className = 'workflow-preset-row__rename-input'
  input.value = draftName
  input.placeholder = t(I18N.workflow.workflowPresetNewName, { count: getPresets().length + 1 })
  input.maxLength = 32
  input.setAttribute('aria-label', I18N.workflow.workflowPresetRenameAria)
  input.addEventListener('input', () => { draftName = input.value })

  const actionBar = document.createElement('div')
  actionBar.className = 'workflow-preset-row__rename-actions'
  const saveBtn = document.createElement('button')
  saveBtn.type = 'button'
  saveBtn.className = 'btn btn--filled'
  saveBtn.textContent = I18N.workflow.workflowPresetSaveRename
  const cancelBtn = document.createElement('button')
  cancelBtn.type = 'button'
  cancelBtn.className = 'btn btn--text'
  cancelBtn.textContent = I18N.workflow.workflowPresetCancelRename

  const discard = () => {
    draftName = null
    renderPresetList()
  }
  const commit = () => {
    // 名称留空时用默认名（新建不等于改名，空名不算错误）。
    const result = createWorkflowPresetAsNew((draftName || '').trim())
    if (!result.ok) {
      showToast(I18N.toast.workflow.workflowPresetSaveFailed)
      return
    }
    draftName = null
    renamingId = null
    selectedId = result.preset.id
    showToast(t(I18N.toast.workflow.workflowPresetCreated, { name: result.preset.name }))
    renderPresetList()
  }

  saveBtn.addEventListener('click', (e) => { e.stopPropagation(); commit() })
  cancelBtn.addEventListener('click', (e) => { e.stopPropagation(); discard() })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); commit() }
    else if (e.key === 'Escape') { e.stopPropagation(); discard() }
  })
  input.addEventListener('click', (e) => e.stopPropagation())

  actionBar.append(cancelBtn, saveBtn)
  row.append(input, actionBar)
  requestAnimationFrame(() => { input.focus(); input.select() })
  return row
}

function renderRenameEditor(row, preset) {
  row.replaceChildren()
  row.classList.add('is-renaming')
  row.tabIndex = -1   // 改名时行本身不再响应键盘切换

  const input = document.createElement('input')
  input.type = 'text'
  input.className = 'workflow-preset-row__rename-input'
  input.value = preset.name || ''
  input.maxLength = 32
  input.setAttribute('aria-label', I18N.workflow.workflowPresetRenameAria)
  input.addEventListener('click', (e) => e.stopPropagation())
  input.addEventListener('pointerdown', (e) => e.stopPropagation())
  const finish = () => {
    renamingId = null
    renderPresetList()
  }
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); commitRename(preset.id, input.value, finish) }
    else if (e.key === 'Escape') { e.stopPropagation(); finish() }
  })
  const actionBar = document.createElement('div')
  actionBar.className = 'workflow-preset-row__rename-actions'
  const saveBtn = document.createElement('button')
  saveBtn.type = 'button'
  saveBtn.className = 'btn btn--filled'
  saveBtn.textContent = I18N.workflow.workflowPresetSaveRename
  saveBtn.addEventListener('click', (e) => { e.stopPropagation(); commitRename(preset.id, input.value, finish) })
  const cancelBtn = document.createElement('button')
  cancelBtn.type = 'button'
  cancelBtn.className = 'btn btn--text'
  cancelBtn.textContent = I18N.workflow.workflowPresetCancelRename
  cancelBtn.addEventListener('click', (e) => { e.stopPropagation(); finish() })
  actionBar.append(cancelBtn, saveBtn)
  row.append(input, actionBar)
  requestAnimationFrame(() => { input.focus(); input.select() })
}

function commitRename(id, value, onDone) {
  const result = renameWorkflowPreset(id, value)
  if (!result.ok) {
    if (result.reason === 'empty-name') showToast(I18N.toast.workflow.workflowPresetNameEmpty)
    else showToast(I18N.toast.workflow.workflowPresetSaveFailed)
  } else {
    showToast(t(I18N.toast.workflow.workflowPresetRenamed, { name: result.name }))
  }
  if (typeof onDone === 'function') onDone()
}

async function handleRowClick(id) {
  const activeId = getActivePresetId()
  if (id === activeId) return
  const result = switchPreset(id)
  if (result.noop) return
  if (!result.ok) {
    if (result.reason === 'flush-failed') showToast(I18N.toast.workflow.workflowPresetSwitchFlushFailed)
    else showToast(I18N.toast.workflow.workflowPresetSwitchFailed)
    DBG('workflowPresets:switch:failed', result)
    return
  }
  const preset = getActivePreset()
  if (preset) showToast(t(I18N.toast.workflow.workflowPresetSwitched, { name: preset.name }))
  // 重渲染依赖 preset-store PubSub，那里会自动刷新列表 + tile + renderWorkflow()
}

function handleAction(action, id) {
  if (action === 'rename') {
    renamingId = id
    renderPresetList()
    return
  }
  if (action === 'duplicate') {
    const result = duplicateWorkflowPreset(id)
    if (!result.ok) { showToast(I18N.toast.workflow.workflowPresetSaveFailed); return }
    showToast(t(I18N.toast.workflow.workflowPresetDuplicated, { name: result.preset.name }))
    return
  }
  if (action === 'delete') {
    const activeId = getActivePresetId()
    if (id === activeId) {
      showToast(I18N.toast.workflow.workflowPresetDeleteActive)
      return
    }
    const preset = getPresets().find((p) => p.id === id)
    const name = preset ? preset.name : ''
    openConfirmDialog({
      title: I18N.workflow.workflowPresetDeleteTitle,
      message: t(I18N.workflow.workflowPresetDeleteMsg, { name }),
      danger: true
    }).then((confirmed) => {
      if (!confirmed) return
      const result = deleteWorkflowPreset(id)
      if (!result.ok) {
        if (result.reason === 'active') showToast(I18N.toast.workflow.workflowPresetDeleteActive)
        else showToast(I18N.toast.workflow.workflowPresetSaveFailed)
        return
      }
      showToast(I18N.toast.workflow.workflowPresetDeleted)
    })
  }
}

function onPresetStoreEvent(payload) {
  // UI 重渲染：列表 + tile + 主工作流 + 编辑器
  if (payload && (payload.reason === 'switch' || payload.reason === 'sync')) {
    renderWorkflow()
    renderEditorList()
  }
  renderPresetList()
  renderActivePresetLabel()
}

export function bindWorkflowPresetEvents() {
  if (boundGuard.is(document)) return
  boundGuard.set(document)

  // 顶部新建按钮：只开启草稿编辑，确认后才真正创建（取消不留下空预设）
  const newBtn = document.getElementById('workflow-preset-new')
  if (newBtn && !newBtn.dataset.bound) {
    newBtn.dataset.bound = '1'
    newBtn.addEventListener('click', () => {
      if (draftName !== null) {
        // 已在编辑草稿：聚焦已有输入框，避免叠加多个草稿。
        const input = listEl()?.querySelector('.workflow-preset-row.is-draft input')
        if (input) { input.focus(); input.select() }
        return
      }
      renamingId = null
      draftName = ''
      renderPresetList()
    })
  }

  // Store 订阅（任何源变更都刷新）
  if (!subscribed) {
    subscribed = true
    onWorkflowPresetsChange(onPresetStoreEvent)
  }
}

export function openWorkflowPresetPanel() {
  if (typeof loadPresets === 'function') {
    // app.js 启动期已调用；此处再保险一次，保证 store 已就绪
    try { loadPresets() } catch (err) { DBG('workflowPresets:open:load', String(err)) }
  }
  renamingId = null
  draftName = null
  selectedId = getActivePresetId()
  renderPresetList()
  openModal('workflow-presets')
}

export function isWorkflowPresetPanelOpen() { return isModalOpen('workflow-presets') }