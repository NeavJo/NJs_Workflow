/**
 * NJsWorkflow · 启动入口（bootstrap）
 * -----------------------------------------------------------------------------
 * 职责：装载持久化状态 → 注入运行时依赖 → 渲染初始 UI → 绑定事件
 *      → 跨天校验 → 启动 Gist 自动同步 → 注册可见性 + Debug 钩子。
 *
 * 所有业务规则都已下沉到 src/js/{core,workflow,memo,settings,backup,config}，
 * 本文件只做"装配"，不写任何业务代码。
 */

import { showToast } from './ui.js'
import { DBG, registerDebugHook } from './core/debug.js'
import { errorHandler, ErrorTypes, ErrorSeverity } from './core/error-handler.js'
import { hasGistCredentials, getGistSettings, getUserSettings } from './core/settings-store.js'
import { I18N, t, applyI18nToDom } from './locales.js'

import { loadRotationRules, getRotationRules, onRotationRulesChange } from './workflow/rotation-store.js'
import { loadWorkflows, getWorkflows } from './workflow/workflow-store.js'
import { loadPresets } from './workflow/preset-store.js'
import { loadCompleted } from './workflow/completion-store.js'
import {
  loadCompletionHistory,
  loadLastResetDate,
  checkDailyReset,
  getCompletionHistory
} from './workflow/history-store.js'
import { setMemoCountCheckDependencies } from './workflow/workflow-runtime.js'
import { renderWorkflow } from './workflow/workflow-renderer.js'
import { bindWorkflowListEvents } from './workflow/workflow-events.js'
import { MonthlyView } from './workflow/monthly-view.js'
import { loadSnoozeRecords, onSnoozeChange } from './workflow/snooze-store.js'
import { bindQuickMenuEvents } from './workflow/quick-menu.js'

import {
  loadMemos,
  migrateSplitMemos,
  loadMemoTags,
  getMemos,
  getMemoTags,
  getSelectedMemoTag,
  onMemoFilterChange
} from './memo/memo-store.js'
import { parseMemoContentToMap } from './memo/memo-parser.js'
import { cleanExpiredMemos } from './memo/memo-retention.js'
import {
  renderMemos,
  renderTagSelector,
  renderMemoTagPickerTrigger,
  renderMemoFilterTabs,
  renderMemoFilterTrigger,
  renderMemoFilterList,
  subscribeMemoChanges,
  subscribeMemoTagChanges
} from './memo/memo-renderer.js'
import { bindMemoEvents } from './memo/memo-events.js'

import { bindNavigationEvents, switchView, registerViewHook } from './settings/navigation.js'
import {
  bindSettingsEvents,
  bindEditorEvents,
  bindTaskFormEvents,
  bindGlobalEscapeHandler,
  enterSettingsView
} from './settings/index.js'
import { bindWorkflowPresetEvents, renderActivePresetLabel } from './settings/workflow-presets.js'
import { bindGlobalModalEvents } from './settings/modal.js'
import { bindAdvancedVisualControls } from './settings/advanced-visual.js'

import {
  pullFromGist,
  renderGistSettingsInputs,
  scheduleAutoUpload,
  hasPendingGistUpload,
  isGistUploadRunning
} from './backup/gist-sync.js'
import './backup/events.js'
import { renderDailyResetStatus } from './backup/daily-reset.js'

import {
  loadAnkiSettings,
  getAnkiSettings,
  getActiveProfile,
  hasAnkiCredentials,
  renderAnkiSettingsInputs,
  bindAnkiSettingsEvents,
  bindAnkiProcessorEvents,
  autoHydrateOnStartup,
  loadAnkiExportSettings,
  bindAnkiExportSettingsEvents
} from './anki/index.js'
import {
  unlockFromRemembered,
  isPassphraseUnlocked,
  hasRememberedPassphrase
} from './anki/anki-passphrase.js'

import { bindGermanAssistantEvents } from './german/german-events.js'
import { onGermanStateChange } from './german/german-store.js'
import { renderGermanAssistant } from './german/german-renderer.js'
import { initGermanFontScale } from './german/german-font-size.js'
import { bindGermanSettingsEvents, subscribeGermanFontSizeForReflow, bindTtsKeyEvents, bindAnkiJumpButton } from './german/german-settings.js'
import { bindGermanArticleEvents, initGermanArticle } from './german/german-article-events.js'

/* ============================================================================
 * 1. 装载持久化状态
 *    注意：loadWorkflows() 必须在 loadCompleted() 之前，
 *    因为后者会用前者校验已勾选 ID 是否仍然有效。
 * ========================================================================= */
try {
  loadRotationRules()
  loadWorkflows()
  loadPresets()   // 预设 Store：必须在 loadWorkflows 之后、loadCompleted 之前
  loadCompleted()
  loadCompletionHistory()
  loadLastResetDate()
  loadSnoozeRecords()
  loadMemos()
  migrateSplitMemos()
  loadMemoTags()
  loadAnkiSettings()
  loadAnkiExportSettings()
  unlockFromRemembered()
  
  DBG('init:storage', 'All persistent state loaded successfully')
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.CRITICAL,
    context: { stage: 'storage_loading' }
  })
}

/* ============================================================================
 * 2. 注入运行时依赖（生词本校验 → 自动打卡的回调）
 *    workflow-runtime.js 通过 setMemoCountCheckDependencies 解耦，
 *    让"校验通过后弹什么 toast"由 bootstrap 决定。
 * ========================================================================= */
setMemoCountCheckDependencies({
  getMemos,
  parseMemoContentToMap,
  onAfterComplete: ({ passed, wordCount, targetCount, displayCategory, remaining }) => {
    if (passed) {
      showToast(
        t(I18N.toast.workflow.checkSuccess, { category: displayCategory, count: wordCount })
      )
    } else {
      showToast(
        t(I18N.toast.workflow.checkFail, { category: displayCategory, count: wordCount, remaining })
      )
    }
    renderWorkflow()
  }
})

/* ============================================================================
 * 3. 渲染初始 UI
 *    先应用 locales.js 中的静态文案（data-i18n），再由各渲染器填充动态内容。
 * ========================================================================= */
try {
  applyI18nToDom()
  renderWorkflow()
  renderActivePresetLabel()
  renderTagSelector()
  renderMemoTagPickerTrigger()
  renderMemoFilterTabs()
  renderMemoFilterTrigger()
  cleanExpiredMemos(getMemos())
  renderMemos()
  renderAnkiSettingsInputs()

  const monthlyViewContainer = document.getElementById('monthly-view-container')
  if (monthlyViewContainer) {
    registerViewHook('monthly', ({ isFirstEntry }) => {
      if (!monthlyViewContainer.querySelector('.monthly-view')) {
        const monthlyView = new MonthlyView(monthlyViewContainer)
        monthlyView.render()
      }
    })
  }

  DBG('init:ui', 'Initial UI rendered successfully')
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.HIGH,
    context: { stage: 'ui_rendering' }
  })
}

/* ============================================================================
 * 4. 绑定事件
 *    - backup/events.js 在 import 时已通过 registerBackupEvents(bindBackupEvents)
 *      把事件绑定函数挂到 settings/index.js 的备份区，所以 bindSettingsEvents()
 *      会自动把导出 / Gist / Drop Zone / 每日重置 等按钮一并绑定。
 *    - 设置页钩子由 settings/index.js 在模块加载时通过 registerViewHook('settings', enterSettingsView)
 *      注册；首次进入或重新进入设置页时会重置子页面 + 刷新动态内容。
 *
 *    【绑定顺序契约 - 回归防线】
 *      本块采用"逐语句 try/catch 隔离"：每个 bindXxx / 订阅单独包一层。
 *      设计动机：历史上曾出现"某处幂等守卫读 document.dataset 抛 TypeError，
 *      中断整个 try 块，导致其后所有绑定（Anki、生词订阅）全部未执行"的回归。
 *      隔离后，任一绑定失败只降级该模块（控制台可见、有 toast），
 *      不会把同块其它绑定一起拖死。
 *      约束：将来新增绑定函数，必须沿用同一模式（单独 try/catch +
 *      stage 标识），禁止把多个绑定合并进同一 try。
 * ========================================================================= */
const EVENT_BINDS = [
  { name: 'navigation', fn: bindNavigationEvents },
  { name: 'workflow-list', fn: bindWorkflowListEvents },
  { name: 'quick-menu', fn: bindQuickMenuEvents },
  { name: 'advanced-visual', fn: bindAdvancedVisualControls },
  { name: 'memo', fn: bindMemoEvents },
  { name: 'settings', fn: bindSettingsEvents },
  { name: 'workflow-presets', fn: bindWorkflowPresetEvents },
  { name: 'editor', fn: bindEditorEvents },
  { name: 'task-form', fn: bindTaskFormEvents },
  { name: 'escape', fn: bindGlobalEscapeHandler },
  { name: 'modal', fn: bindGlobalModalEvents },
  { name: 'anki-settings', fn: bindAnkiSettingsEvents },
  { name: 'anki-processor', fn: bindAnkiProcessorEvents },
  { name: 'anki-export', fn: bindAnkiExportSettingsEvents },
  { name: 'memo-subscribe', fn: subscribeMemoChanges },
  { name: 'memo-tag-subscribe', fn: subscribeMemoTagChanges },
  {
    name: 'memo-filter-subscribe',
    fn: () => {
      onMemoFilterChange(() => {
        renderMemos()
      })
    }
  },
  {
    name: 'german',
    fn: bindGermanAssistantEvents
  },
  {
    name: 'german-article',
    fn: bindGermanArticleEvents
  },
  {
    name: 'german-subscribe',
    fn: () => {
      onGermanStateChange((state) => {
        renderGermanAssistant(state)
      })
    }
  },
  {
    name: 'german-font-settings',
    fn: bindGermanSettingsEvents
  },
  {
    name: 'german-tts-key-settings',
    fn: bindTtsKeyEvents
  },
  {
    name: 'german-anki-jump',
    fn: bindAnkiJumpButton
  },
  {
    name: 'german-font-subscribe',
    fn: subscribeGermanFontSizeForReflow
  },
  {
    name: 'rotation-subscribe',
    fn: () => {
      onRotationRulesChange(() => {
        renderWorkflow()
      })
    }
  },
  {
    name: 'snooze-subscribe',
    fn: () => {
      // 搁置记录变更时实时重渲染任务列表与进度；
      // 月览由 MonthlyView 内部订阅 onSnoozeChange 自行刷新。
      onSnoozeChange(() => {
        renderWorkflow()
      })
    }
  }
]

for (const { name, fn } of EVENT_BINDS) {
  try {
    fn()
    DBG('init:bind:' + name, 'ok')
  } catch (error) {
    // 逐语句隔离：失败只降级该绑定，不中断后续绑定。
    errorHandler.handleError(error, {
      type: ErrorTypes.SYSTEM,
      severity: ErrorSeverity.HIGH,
      source: 'event_binding',
      context: { stage: 'bind_' + name },
      userMessage: I18N.toast.system.bindInitFailed
    })
  }
}
DBG('init:events', 'All event listeners processed (per-binding isolated)')

// 进入首页，确保状态与视图一致（不强制重置设置子页）
enterSettingsView({ resetSubpage: false })
switchView('flow')

// 应用已保存的德语助手字号档位（刷新后字号档位仍生效）
try {
  initGermanFontScale()
  DBG('init:german-font-scale', 'ok')
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.LOW,
    source: 'init',
    context: { stage: 'init_german_font_scale' }
  })
}

// 启动德语文章阅读模块：恢复持久化文章 + 订阅状态驱动渲染（失败只降级该模块）
try {
  initGermanArticle()
  DBG('init:german-article', 'ok')
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.LOW,
    source: 'init',
    context: { stage: 'init_german_article' }
  })
}

/* ============================================================================
 * 5. 启动时跨天检查
 *    若今天 > lastResetDate，会自动把昨日打卡归档并清空今日。
 *    必须先于"自动上传 Gist"，避免把刚刚清空的状态写回云端。
 * ========================================================================= */
try {
  checkDailyReset({ reason: 'init' })
  DBG('init:daily-reset', 'Daily reset check completed')
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.MEDIUM,
    context: { stage: 'daily_reset' },
    userMessage: I18N.toast.system.dailyResetFailed
  })
}

/* ============================================================================
 * 6. 启动时自动拉取 Gist（凭证有效时）
 *    - silent 模式屏蔽中间提示；成功静默，仅在失败时弹通知提醒
 * ========================================================================= */
async function autoPullOnStartup() {
  try {
    // 启动时密钥水合（D4）：有"记住的口令"则解锁并解密 apiKeyEncrypted → 内存明文，
    // 使"已存密钥"在自动拉取前即可运行；无口令时静默返回，不影响后续流程。
    await autoHydrateOnStartup().catch((e) =>
      errorHandler.handleError(e, {
        type: ErrorTypes.SYSTEM,
        severity: ErrorSeverity.LOW,
        context: { stage: 'anki_key_hydrate' }
      })
    )

    if (!hasGistCredentials()) return
    
    const settings = getGistSettings()
    DBG('init:auto-pull', { gistId: settings.gistId })
    
    const res = await pullFromGist({ silent: true })
    if (!res.ok && res.notify) {
      // res.notify 已是本地化人话，可直接展示
      showToast(res.notify, { status: 'warning', event: 'gist.startup-sync' })
    } else if (!res.ok && res.reason && res.reason !== 'user-cancel') {
      // res.reason 是内部原因码，不能直接展示给用户
      showToast(I18N.toast.system.startupSyncFailed, { status: 'warning', event: 'gist.startup-sync' })
    }
    
    renderGistSettingsInputs()
    renderDailyResetStatus()
    renderAnkiSettingsInputs()
    
    DBG('init:auto-pull', 'Gist sync completed successfully')
  } catch (error) {
    errorHandler.handleError(error, {
      type: ErrorTypes.NETWORK,
      severity: ErrorSeverity.MEDIUM,
      context: { stage: 'gist_sync' }
    })
  }
}

autoPullOnStartup().catch(error => {
  errorHandler.handleError(error, {
    type: ErrorTypes.NETWORK,
    severity: ErrorSeverity.MEDIUM,
    context: { stage: 'gist_sync_fallback' }
  })
})

/* ============================================================================
 * 7. 切回前台时再次校验
 *    visibilitychange 比 setInterval 更省电。
 * ========================================================================= */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return
  
  try {
    DBG('event:visibilitychange', 'visible')
    checkDailyReset({ reason: 'visibility' })
    if (hasGistCredentials() && hasPendingGistUpload() && !isGistUploadRunning()) {
      scheduleAutoUpload()
      DBG('gist:visibility:upload-rescheduled')
    }
  } catch (error) {
    errorHandler.handleError(error, {
      type: ErrorTypes.SYSTEM,
      severity: ErrorSeverity.MEDIUM,
      context: { stage: 'visibility_check' }
    })
  }
})

/* ============================================================================
 * 8. Debug 探针：浏览器控制台执行 `window.debugNJ()` 即可拿到内存快照。
 * ========================================================================= */
try {
  registerDebugHook(() => {
    try {
      const anki = getAnkiSettings()
      const activeProfile = getActiveProfile()
      return {
        workflows: getWorkflows(),
        rotationRules: getRotationRules(),
        memos: getMemos(),
        memoTags: getMemoTags(),
        selectedTag: getSelectedMemoTag(),
        history: getCompletionHistory(),
        anki: {
          hasKey: hasAnkiCredentials(),
          activeProfileId: activeProfile?.id || '',
          apiType: activeProfile?.apiType,
          baseUrl: activeProfile?.baseUrl,
          modelId: activeProfile?.modelId,
          hasCustomPrompt: Boolean(anki.prompt),
          passphraseState: isPassphraseUnlocked()
            ? 'unlocked'
            : hasRememberedPassphrase()
              ? 'remembered-locked'
              : 'none',
          hasEncryptedKey: Boolean(activeProfile?.apiKeyEncrypted)
        }
      }
    } catch (error) {
      errorHandler.handleError(error, {
        type: ErrorTypes.SYSTEM,
        severity: ErrorSeverity.LOW,
        context: { stage: 'debug_hook' }
      })
      return null
    }
  })

  DBG('init:ready', {
    workflowsCount: getWorkflows().length,
    rotationRulesCount: getRotationRules().length,
    memosLength: getMemos().length,
    memoTagsCount: getMemoTags().length,
    selectedTag: getSelectedMemoTag(),
    historyDays: Object.keys(getCompletionHistory()).length,
    ankiHasKey: hasAnkiCredentials(),
    ankiHasCustomPrompt: Boolean(getAnkiSettings().prompt),
    ankiPassphraseUnlocked: isPassphraseUnlocked(),
    cryptoAvailable: Boolean(typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.importKey === 'function'),
    isSecureContext: typeof isSecureContext === 'boolean' ? isSecureContext : null
  })
} catch (error) {
  errorHandler.handleError(error, {
    type: ErrorTypes.SYSTEM,
    severity: ErrorSeverity.LOW,
    context: { stage: 'debug_registration' }
  })
}

document.body.classList.toggle('is-advanced-visual', Boolean(getUserSettings().advancedVisual))
document.body.classList.remove('app-loading')
