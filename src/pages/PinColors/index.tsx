import { useDeferredValue, useState } from "react";
import { App, Empty, Input, Pagination, Select } from "antd";
import { CopyOutlined, SearchOutlined } from "@ant-design/icons";
import { getColorGroupLabel, mardColors, mardGroups } from "@/features/pin/catalog";
import styles from "@/features/pin/pin.module.css";
import colorStyles from "./PinColors.module.css";

const pageSize = 36;
const groups = [
  { value: "all", label: "全部色系" },
  ...mardGroups.map((group) => ({ value: group, label: `${group} · ${getColorGroupLabel(group)}` })),
];

function PinColors() {
  const { message } = App.useApp();
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [page, setPage] = useState(1);
  const query = useDeferredValue(search.trim().toLowerCase());
  const matches = mardColors.filter((color) =>
    (group === "all" || color.group === group) &&
    (!query || color.code.toLowerCase().includes(query) ||
      color.hex.toLowerCase().includes(query) || getColorGroupLabel(color.group).includes(query)),
  );

  async function copyColor(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      message.success(`已复制 ${hex}`);
    } catch {
      message.error("复制失败，请手动选取色值");
    }
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1>MARD 色卡</h1>
          <p>与豆伴一致的 {mardColors.length} 个屏幕参考色。实物颜色以实际拼豆为准。</p>
        </div>
      </header>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <Input
            aria-label="搜索色号、色系或 HEX"
            className={styles.searchField}
            placeholder="搜索色号、色系或 HEX"
            prefix={<SearchOutlined />}
            value={search}
            allowClear
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          />
          <Select
            aria-label="按色系筛选"
            className={colorStyles.groupFilter}
            value={group}
            options={groups}
            onChange={(value) => { setGroup(value); setPage(1); }}
          />
          <span className={styles.toolbarCount}>共 {matches.length} 色</span>
        </div>
        {matches.length ? (
          <ul className={colorStyles.swatchGrid}>
            {matches.slice((page - 1) * pageSize, page * pageSize).map((color) => (
              <li key={color.code} className={colorStyles.swatch}>
                <div className={colorStyles.sample} style={{ backgroundColor: color.hex }} aria-hidden="true" />
                <button className={colorStyles.copy} type="button" aria-label={`复制 ${color.code} 的色值 ${color.hex}`} onClick={() => void copyColor(color.hex)}>
                  <strong>{color.code}</strong>
                  <span>{color.hex}</span>
                  <CopyOutlined />
                </button>
              </li>
            ))}
          </ul>
        ) : <Empty className={colorStyles.empty} description="没有符合条件的颜色" />}
        {matches.length > pageSize && (
          <Pagination className={colorStyles.pagination} current={page} pageSize={pageSize} total={matches.length} showSizeChanger={false} onChange={setPage} />
        )}
      </div>
    </section>
  );
}

export default PinColors;
