declare module 'vue-virtual-scroller' {
  import { DefineComponent } from 'vue'

  export interface RecycleScrollerProps {
    items: unknown[]
    itemSize: number | null
    minItemSize?: number | string | null
    direction?: 'vertical' | 'horizontal'
    keyField?: string
    listTag?: string
    itemTag?: string
    listClass?: string | string[] | Record<string, boolean>
    itemClass?: string | string[] | Record<string, boolean>
    buffer?: number
    pageMode?: boolean
    prerender?: number
    emitUpdate?: boolean
  }

  export const RecycleScroller: DefineComponent<RecycleScrollerProps>

  export interface DynamicScrollerProps {
    items: unknown[]
    minItemSize: number | string
    direction?: 'vertical' | 'horizontal'
    keyField?: string
    listTag?: string
    itemTag?: string
    listClass?: string | string[] | Record<string, boolean>
    itemClass?: string | string[] | Record<string, boolean>
    buffer?: number
    pageMode?: boolean
    prerender?: number
    emitUpdate?: boolean
  }

  export const DynamicScroller: DefineComponent<DynamicScrollerProps>
  export const DynamicScrollerItem: DefineComponent<{
    item: unknown
    watchData?: boolean
    active?: boolean
    index?: number
    sizeDependencies?: unknown[]
    emitResize?: boolean
    tag?: string
  }>
}
