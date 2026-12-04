import { useState } from "react";
import { Button, Input, Select } from "antd";
import { ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import { useSearchParams } from "react-router";
import { usePinProjects } from "@/features/pin/api";
import { PinLoadState } from "@/features/pin/PinLoadState";
import { ProjectDrawer } from "@/features/pin/ProjectDrawer";
import { ProjectTable } from "@/features/pin/ProjectTable";
import { pinNumber, pinPageSize, projectBrands, projectStatuses, type PinProject } from "@/features/pin/model";
import { usePinSearch } from "@/features/pin/usePinSearch";
import styles from "@/features/pin/pin.module.css";

const statusOptions = [
  { value: "all", label: "全部状态" },
  ...Object.entries(projectStatuses).map(([value, { label }]) => ({ value, label })),
];
const brandOptions = [
  { value: "all", label: "全部品牌" },
  ...projectBrands.map((value) => ({ value, label: value })),
];

function PinProjects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState<PinProject | null>(null);
  const search = (searchParams.get("q") ?? "").slice(0, 128);
  const keyword = usePinSearch(search);
  const statusParam = searchParams.get("status");
  const status = statusOptions.find(({ value }) => value === statusParam)?.value;
  const brandParam = searchParams.get("brand");
  const brand = brandOptions.find(({ value }) => value === brandParam)?.value;
  const owner = searchParams.get("owner") ?? undefined;
  const page = Math.min(100_000, Math.max(1, Number.parseInt(searchParams.get("page") ?? "", 10) || 1));
  const { data, error, isValidating, mutate } = usePinProjects({
    q: keyword,
    status: status === "all" ? undefined : status,
    brand: brand === "all" ? undefined : brand,
    owner,
    page,
  });
  const ownerName = owner && data?.items[0]?.ownerName;

  function updateFilter(key: string, value?: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: true });
  }

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1>作品库</h1>
          <p>查看已同步作品、图纸预览和跟拼进度。</p>
        </div>
        <Button loading={isValidating} icon={<ReloadOutlined />} onClick={() => void mutate()}>刷新数据</Button>
      </header>

      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <Input
            aria-label="搜索作品或创建者"
            className={styles.searchField}
            placeholder="搜索作品或创建者"
            prefix={<SearchOutlined />}
            allowClear
            maxLength={128}
            value={search}
            onChange={(event) => updateFilter("q", event.target.value)}
          />
          <Select aria-label="按跟拼状态筛选" className={styles.filterField} options={statusOptions} value={status ?? "all"} onChange={(value) => updateFilter("status", value === "all" ? undefined : value)} />
          <Select aria-label="按品牌筛选" className={styles.filterField} options={brandOptions} value={brand ?? "all"} onChange={(value) => updateFilter("brand", value === "all" ? undefined : value)} />
          {owner && <Button onClick={() => updateFilter("owner")}>清除创建者筛选{ownerName && ` · ${ownerName}`}</Button>}
          {data && <span className={styles.toolbarCount}>共 {pinNumber.format(data.total)} 件作品</span>}
        </div>
        {data && !error ? (
          <ProjectTable
            projects={data.items}
            onOpen={setSelected}
            showSource
            pagination={{
              current: page,
              pageSize: pinPageSize,
              total: data.total,
              showSizeChanger: false,
              onChange: (value) => updateFilter("page", value > 1 ? String(value) : undefined),
              hideOnSinglePage: true,
            }}
          />
        ) : <PinLoadState error={error} onRetry={() => void mutate()} />}
      </div>

      {selected && <ProjectDrawer project={selected} onClose={() => setSelected(null)} onUpdate={setSelected} />}
    </section>
  );
}

export default PinProjects;
