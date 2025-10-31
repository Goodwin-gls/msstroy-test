<script setup lang="ts">
import { onMounted, ref, shallowRef } from "vue";
import { AgGridVue } from "ag-grid-vue3";
import {
  ClientSideRowModelModule,
  type ColDef,
  type GetDataPath,
  type GridApi,
  type GridReadyEvent,
  ModuleRegistry,
  ValidationModule,
} from "ag-grid-community";
import { TreeDataModule } from "ag-grid-enterprise";
ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  TreeDataModule,
  ValidationModule,
]);

import { TreeStore } from "./model";
import { type TTreeItemId } from "./model";

function getData() {
  return [
    { id: 1, parent: null, label: 'Корень' },
    { id: 2, parent: 1, label: 'Группа 1' },
    { id: 3, parent: 1, label: 'Группа 2' },
    { id: 4, parent: 2, label: 'Элемент 1.1' },
    { id: 5, parent: 2, label: 'Элемент 1.2' },
    { id: 6, parent: 3, label: 'Элемент 2.1' }
  ]
}

interface IRowDataItem {
  path: TTreeItemId[]
  label: string
  id: TTreeItemId
}

const treeInstance = new TreeStore(getData())

const gridApi = shallowRef<GridApi | null>(null);
const columnDefs = ref<ColDef[]>([
  { field: "№ п\п" },
  { field: "Категория" },
  { field: "Наименование" },
]);
const defaultColDef = ref<ColDef>({
  flex: 1,
});

const rowData = ref<IRowDataItem[] | null>([]);

function updateRowData() {
  const items = treeInstance.getAll()

  rowData.value = items.map((item) => ({
    ...item,
    path: [item.id, ...treeInstance.getAllParents(item.id).reverse().map((parent) => parent.id)]
  }))
}

const groupDefaultExpanded = ref(1);
const getDataPath = ref<GetDataPath>((data) => data.path);

const onGridReady = (params: GridReadyEvent) => {
  gridApi.value = params.api;
};

onMounted(updateRowData)

</script>

<template>
  <div class="app">
    <ag-grid-vue
      style="width: 100%; height: 100%;"
      @grid-ready="onGridReady"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :rowData="rowData"
      :treeData="true"
      :groupDefaultExpanded="groupDefaultExpanded"
      :getDataPath="getDataPath"></ag-grid-vue>
  </div>
</template>

<style scoped>

</style>
