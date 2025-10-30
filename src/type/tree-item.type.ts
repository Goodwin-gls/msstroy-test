export type TTreeItemId = number | string

export interface ITreeItem {
  id: TTreeItemId
  label: string
  parent: TTreeItemId | null
}