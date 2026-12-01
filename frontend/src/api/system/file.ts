import { post } from '@/utils/request'

export function getList<T>() {
  return post<T>({
    url: '/file/getList',
  })
}

export function deletes<T>(ids: number[]) {
  return post<T>({
    url: '/file/deletes',
    data: { ids },
  })
}

/**
 * Cleans up unreferenced files (R2 objects + file records)
 *
 * 清理未被引用的文件 (R2 对象 + file 记录)
 */
export function cleanUnused<T>() {
  return post<T>({
    url: '/file/cleanUnused',
  })
}

/**
 * Registers R2 objects that are missing from the D1 file table (e.g. restored backups)
 *
 * 补录 R2 中已有但 D1 没有记录的对象 (例如从备份恢复的图片)
 */
export function scanR2<T>(cursor?: string) {
  return post<T>({
    url: '/file/scanR2',
    data: { cursor },
  })
}
