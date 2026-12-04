import { useState } from "react";
import { Avatar, Button, Input, Table, type TableProps } from "antd";
import { ArrowRightOutlined, ReloadOutlined, SearchOutlined } from "@ant-design/icons";
import useAuth from "@/hooks/useAuth";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import { accessPolicies, canAccess } from "@/routes/permission";
import { usePinMembers, type MemberFilters } from "@/features/pin/api";
import { PinLoadState } from "@/features/pin/PinLoadState";
import { pinDate, pinNumber, pinPageSize, type PinMember } from "@/features/pin/model";
import { usePinSearch } from "@/features/pin/usePinSearch";
import styles from "@/features/pin/pin.module.css";

type MemberSort = Pick<MemberFilters, "sort" | "direction">;

function PinMembers() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [ordering, setOrdering] = useState<MemberSort>({});
  const keyword = usePinSearch(search);
  const { data, error, isValidating, mutate } = usePinMembers({ q: keyword, page, ...ordering });
  const { user } = useAuth();
  const canViewProjects = canAccess(user, accessPolicies.pinProjectView);
  const navigate = useRouteNavigate();
  const sortOrder = ordering.direction === "asc" ? "ascend" : "descend";

  const columns: TableProps<PinMember>["columns"] = [
    {
      title: "用户",
      dataIndex: "username",
      render: (username: string, member) => (
        <div className={styles.memberLabel}>
          <Avatar style={{ background: "#fce7de", color: "#a54230" }}>{Array.from(username)[0]}</Avatar>
          <span className={styles.projectLabel}><strong>{username}</strong><small>{member.id}</small></span>
        </div>
      ),
    },
    { title: "注册日期", dataIndex: "createdAt", render: (value: number) => pinDate.format(value) },
    { title: "同步作品", key: "projects", dataIndex: "projectCount", sorter: true, sortOrder: ordering.sort === "projects" ? sortOrder : null, render: (value: number) => pinNumber.format(value) },
    { title: "已有色", key: "colors", dataIndex: "ownedColorCount", sorter: true, sortOrder: ordering.sort === "colors" ? sortOrder : null, render: (value: number) => pinNumber.format(value) },
    {
      title: "操作",
      key: "open",
      render: (_, member) => (
        <Button
          type="link"
          icon={<ArrowRightOutlined aria-hidden="true" />}
          onClick={() => navigate(`/projects?owner=${encodeURIComponent(member.id)}`)}
        >
          查看作品
        </Button>
      ),
    },
  ];

  const handleTableChange: NonNullable<TableProps<PinMember>["onChange"]> = (pagination, _, sorter, { action }) => {
    if (action === "paginate") {
      setPage(pagination.current ?? 1);
      return;
    }
    if (action !== "sort" || Array.isArray(sorter)) return;
    const { columnKey, order } = sorter;
    setOrdering(order && (columnKey === "projects" || columnKey === "colors")
      ? { sort: columnKey, direction: order === "ascend" ? "asc" : "desc" }
      : {});
    setPage(1);
  };

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1>豆伴用户</h1>
          <p>查看移动端账号、同步作品和已有色数量。</p>
        </div>
        <Button loading={isValidating} icon={<ReloadOutlined />} onClick={() => void mutate()}>刷新数据</Button>
      </header>
      <div className={styles.panel}>
        <div className={styles.toolbar}>
          <Input
            aria-label="搜索用户名或用户 ID"
            className={styles.searchField}
            placeholder="搜索用户名或用户 ID"
            prefix={<SearchOutlined />}
            allowClear
            maxLength={128}
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          />
          {data && <span className={styles.toolbarCount}>共 {pinNumber.format(data.total)} 位用户</span>}
        </div>
        {data && !error ? (
          <Table
            rowKey="id"
            columns={columns.filter(({ key }) => key !== "open" || canViewProjects)}
            dataSource={data.items}
            className={styles.dataTable}
            pagination={{ current: page, pageSize: pinPageSize, total: data.total, hideOnSinglePage: true, showSizeChanger: false }}
            onChange={handleTableChange}
            locale={{ emptyText: "没有符合条件的用户" }}
            scroll={{ x: "max-content" }}
          />
        ) : <PinLoadState error={error} onRetry={() => void mutate()} />}
      </div>
    </section>
  );
}

export default PinMembers;
