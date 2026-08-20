import $ from 'jquery';
import { bitable } from '@lark-base-open/js-sdk';
import './index.scss';

/**
 * 批量记录工具（Batch Record Tool）
 * 飞书多维表格边栏插件
 * 功能：
 *  1. 批量添加记录（指定数量）
 *  2. 批量删除选中的记录
 *  3. 清空数据表中的所有记录
 * 适用场景：批量生成测试数据、清空旧数据、快速初始化数据表
 */

interface TableMeta {
  id: string;
  name: string;
}

function setBtnDisabled(selector: string, disabled: boolean) {
  $(selector).prop('disabled', disabled);
}

$(async function () {
  // 获取当前表格选择
  const [tableList, selection] = await Promise.all([
    bitable.base.getTableMetaList(),
    bitable.base.getSelection(),
  ]);

  // 渲染数据表选择器
  const optionsHtml = tableList
    .map((table: TableMeta) => `<option value="${table.id}">${table.name}</option>`)
    .join('');
  $('#tableSelect').append(optionsHtml).val(selection.tableId!);

  let currentTable: any = null;
  let currentViewId: string | null = selection.viewId;

  async function loadTable() {
    const tableId = $('#tableSelect').val() as string;
    if (!tableId) return;
    currentTable = await bitable.base.getTableById(tableId);
    const sel = await bitable.base.getSelection();
    currentViewId = sel.viewId;
    // 获取记录数
    try {
      const recordList = await currentTable.getRecordList({ pageSize: 1 });
      const count = recordList.total || 0;
      $('#recordCount').text(`当前数据表共 ${count} 条记录`);
    } catch (e) {
      $('#recordCount').text('当前数据表记录数未知');
    }
  }

  $('#tableSelect').on('change', loadTable);
  await loadTable();

  // 功能 1：批量添加记录
  $('#btnAddRecords').on('click', async function () {
    const countStr = $('#addCount').val() as string;
    const count = parseInt(countStr || '1', 10);
    if (!currentTable || isNaN(count) || count < 1 || count > 1000) {
      alert('请输入 1-1000 之间的数字');
      return;
    }
    if (!confirm(`确定要添加 ${count} 条空记录吗？`)) return;
    setBtnDisabled('#btnAddRecords', true);
    try {
      const tasks: Promise<any>[] = [];
      for (let i = 0; i < count; i++) {
        tasks.push(currentTable.addRecord({ fields: {} }));
        // 每50条暂停一下避免限流
        if (tasks.length === 50) {
          await Promise.all(tasks);
          tasks.length = 0;
          await new Promise((r) => setTimeout(r, 200));
        }
      }
      await Promise.all(tasks);
      alert(`✅ 成功添加 ${count} 条记录`);
      await loadTable();
    } catch (e: any) {
      alert(`添加失败：${e?.message || e}`);
    } finally {
      setBtnDisabled('#btnAddRecords', false);
    }
  });

  // 功能 2：删除选中记录
  $('#btnDeleteSelected').on('click', async function () {
    if (!currentTable) return;
    const tableId = $('#tableSelect').val() as string;
    const sel = await bitable.base.getSelection();
    const viewId = sel.viewId || currentViewId;
    let ids: string[] = [];
    try {
      if (viewId) {
        // 通过 SDK 获取当前视图选中的记录列表（bitable.ui 模块）
        const selected = await bitable.ui.selectRecordIdList(tableId, viewId);
        if (selected && selected.length > 0) {
          ids = selected;
        }
      }
    } catch (e) {
      // 忽略获取选中失败
    }
    if (ids.length === 0 && sel.recordId) {
      ids = [sel.recordId];
    }
    if (ids.length === 0) {
      alert('请先在表格中选中要删除的记录（可多选）');
      return;
    }
    if (!confirm(`确定要删除选中的 ${ids.length} 条记录吗？此操作不可恢复！`)) return;
    setBtnDisabled('#btnDeleteSelected', true);
    try {
      await currentTable.deleteRecord(ids);
      alert(`✅ 已删除 ${ids.length} 条记录`);
      await loadTable();
    } catch (e: any) {
      alert(`删除失败：${e?.message || e}`);
    } finally {
      setBtnDisabled('#btnDeleteSelected', false);
    }
  });

  // 功能 3：清空全部记录
  $('#btnClearAll').on('click', async function () {
    if (!currentTable) return;
    const recordList = await currentTable.getRecordList({ pageSize: 1 });
    const total = recordList.total || 0;
    if (total === 0) {
      alert('数据表已经是空的');
      return;
    }
    if (!confirm(`确定要清空数据表中的全部 ${total} 条记录吗？此操作不可恢复！\n建议先备份数据。`)) return;
    setBtnDisabled('#btnClearAll', true);
    try {
      // 分批删除（每批 500 条）
      let deleted = 0;
      let offset = 0;
      while (offset < total) {
        const batch = await currentTable.getRecordList({
          pageSize: 500,
        });
        const records = batch.items || batch.records || [];
        if (records.length === 0) break;
        const ids = records.map((r: any) => r.recordId || r.id).filter(Boolean);
        if (ids.length === 0) break;
        await currentTable.deleteRecord(ids);
        deleted += ids.length;
        offset += ids.length;
        await new Promise((r) => setTimeout(r, 200));
      }
      alert(`✅ 已清空 ${deleted} 条记录`);
      await loadTable();
    } catch (e: any) {
      alert(`清空失败：${e?.message || e}\n请尝试分批删除或检查权限`);
    } finally {
      setBtnDisabled('#btnClearAll', false);
    }
  });
});
