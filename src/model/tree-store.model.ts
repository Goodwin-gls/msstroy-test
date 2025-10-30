import type { ITreeItem } from '../type'

export {
  type ITreeItem
} from '../type'

export class TreeStore {
  #items: ITreeItem[]
  constructor(items: ITreeItem[]) {
    this.#items = items
  }
}