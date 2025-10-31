import type { ITreeItem, TTreeItemId } from '../type'

export {
  type ITreeItem,
  type TTreeItemId
} from '../type'

export class TreeStore {
  #items: ITreeItem[]
  #itemsMap: Map<TTreeItemId, ITreeItem>
  #childrenMap: WeakMap<ITreeItem, ITreeItem[]>
  constructor(items: ITreeItem[]) {
    this.#items = items
    this.#itemsMap = new Map
    this.#childrenMap = new Map

    items.forEach((item) => {
      this.#itemsMap.set(item.id, item)

      this.#addChildInMap(item)

    })
  }

  #addChildInMap(item: ITreeItem) {
    if (item.parent === null) return

    if (!this.#childrenMap.has(item)) {
      this.#childrenMap.set(item, [])
    }
    this.#childrenMap.get(item)?.push(item)
  }

  getAll() {
    return [...this.#items]
  }

  getItem(id: TTreeItemId) {
    return this.#itemsMap.get(id)
  }

  getChildren(id: TTreeItemId) {
    const item = this.getItem(id)
    if (!item) return []
    const children = this.#childrenMap.get(item) ?? []
    return [...children]
  }

  #collectAllChildren(parentId: TTreeItemId, allChildren: ITreeItem[]) {
    const currentChildren = this.getChildren(parentId)
    allChildren.push(...currentChildren)
    currentChildren.forEach((item) => this.#collectAllChildren(item.id, allChildren))
  }

  getAllChildren(id: TTreeItemId) {
    const result: ITreeItem[] = []
    this.#collectAllChildren(id, result)
    return result
  }

  getAllParents(id: TTreeItemId) {
    let currentItem = this.getItem(id) || null

    const result: ITreeItem[] = []

    while (currentItem) {
      result.push(currentItem)
      let currentParent = currentItem.parent !== null ? this.getItem(currentItem.parent) : null
      currentItem = currentParent || null
    }
    
    return result

  }

  addItem(newItem: ITreeItem) {
    this.#items.push(newItem)
    this.#itemsMap.set(newItem.id, newItem)
    this.#addChildInMap(newItem)
  }

  #removeChildren(item: ITreeItem) {
    const children = this.getAllChildren(item.id)
    const childrenIds = new Set(children.map((item) => item.id))
  
    children.forEach((item) => {
      this.#itemsMap.delete(item.id)
    })
  
    this.#items = this.#items.filter((item) => !childrenIds.has(item.id))

  }

  removeItem(removedItem: ITreeItem) {
    this.#items = this.#items.filter((item) => item.id !== removedItem.id)
    this.#itemsMap.delete(removedItem.id)

    this.#removeChildren(removedItem)

  }

  #updateParent(itemId: TTreeItemId, newParentId: TTreeItemId | null) {

    const item = this.getItem(itemId)
    if (!item || item.parent === newParentId) return

    const newParent = newParentId ? this.getItem(newParentId) : null
    const oldParent = item.parent ? this.getItem(item.parent) : null

    if (oldParent) {
      const children = this.getChildren(oldParent.id)
      this.#childrenMap.set(oldParent, children.filter((child) => child.id !== itemId))
    }

    if (newParent) {
      const children = this.getChildren(newParent.id)
      children.push(item)
    }

    item.parent = newParentId
  }

  updateItem(updateItemData: ITreeItem) {
    const updatedItem = this.getItem(updateItemData.id)
    if (!updatedItem) return

    this.#updateParent(updateItemData.id, updateItemData.parent)

    Object.assign(updatedItem, updateItemData)

  }
}