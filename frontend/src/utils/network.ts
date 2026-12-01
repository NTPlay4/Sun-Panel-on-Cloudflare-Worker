import type { MessageReactive } from 'naive-ui'
import { usePanelState } from '@/store'
import { PanelStateNetworkModeEnum } from '@/enums'
import { t } from '@/locales'
import { message } from '@/utils/request/apiMessage'

/**
 * Pings a URL with HEAD requests (no-cors) and returns the average latency in ms.
 * A no-cors opaque response still resolves, so this measures reachability rather than HTTP status.
 *
 * 用 HEAD (no-cors) 探测地址并返回平均延迟。不透明响应也会 resolve, 所以测的是可达性而非 HTTP 状态。
 */
export function pingUrl(url: string, attempts = 2, timeout = 200): Promise<number> {
  let totalLatency = 0
  let successfulAttempts = 0

  function attemptPing(): Promise<number> {
    return new Promise((resolve, reject) => {
      const start = Date.now()
      let timer: ReturnType<typeof setTimeout>
      const fetchPromise = fetch(url, { method: 'HEAD', mode: 'no-cors' })
        .then(() => {
          clearTimeout(timer)
          resolve(Date.now() - start)
        })
        .catch((err) => {
          clearTimeout(timer)
          reject(err)
        })
      timer = setTimeout(() => reject(new Error('Timeout')), timeout)
      void fetchPromise
    })
  }

  return new Promise((resolve, reject) => {
    function pingAttempt(i: number) {
      if (i < attempts) {
        attemptPing()
          .then((latency) => {
            totalLatency += latency
            successfulAttempts++
            pingAttempt(i + 1)
          })
          .catch(() => pingAttempt(i + 1))
      }
      else if (successfulAttempts > 0) {
        resolve(totalLatency / successfulAttempts)
      }
      else {
        reject(new Error('All ping attempts failed'))
      }
    }
    pingAttempt(0)
  })
}

/**
 * Uses the LAN address when it responds within `timeout`, otherwise keeps the WAN address.
 *
 * 内网地址在超时时间内可达就用内网地址, 否则回退到外网地址。
 */
async function selectBestUrl(lanUrl: string, wanUrl: string, timeout: number): Promise<string> {
  let loading: MessageReactive | null = message.loading(t('common.loading'), { duration: 0 })
  try {
    await pingUrl(lanUrl, 2, timeout)
    return lanUrl
  }
  catch {
    return wanUrl
  }
  finally {
    loading?.destroy()
    loading = null
  }
}

/**
 * Resolves the URL an item should open, aligned with upstream v2.0.2:
 * - no LAN address -> WAN address
 * - auto selection on -> probe the LAN address, fall back to WAN on timeout
 * - otherwise follow the manual network mode.
 *
 * 解析项目最终访问地址 (对齐上游 v2.0.2):
 * - 没配内网地址 -> 直接用外网地址
 * - 开启自动选择 -> 探测内网地址, 超时回退外网地址
 * - 否则按手动网络模式选择。
 */
export async function getItemUrl(item: Panel.ItemInfo): Promise<string> {
  const panelState = usePanelState()
  const lanUrl = typeof item.lanUrl === 'string' ? item.lanUrl.trim() : ''
  if (!lanUrl)
    return item.url

  if (panelState.panelConfig.netModeChangeAuto)
    return await selectBestUrl(lanUrl, item.url, panelState.panelConfig.netModeChangeAutoMaxPingMs ?? 200)

  return (panelState.networkMode === PanelStateNetworkModeEnum.lan ? lanUrl : item.url) as string
}
