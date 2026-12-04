import { Alert, Button, Empty, Table, Tag, type TableColumnsType } from "antd";
import { SafetyOutlined } from "@ant-design/icons";
import { useRoleList, type Role } from "@/api/role";
import page from "@/styles/page.module.css";
import styles from "./RoleList.module.css";

const columns: TableColumnsType<Role> = [
  {
    title: "角色名称",
    key: "name",
    render: (_, { name, description }) => (
      <div className={styles.identity}>
        <SafetyOutlined className={styles.icon} aria-hidden="true" />
        <div>
          <strong>{name}</strong>
          {description && <small>{description}</small>}
        </div>
      </div>
    ),
  },
  {
    title: "角色标识",
    dataIndex: "id",
    render: (id: string) => <Tag variant="filled" className={styles.roleId}>{id}</Tag>,
  },
  {
    title: "说明",
    dataIndex: "description",
    responsive: ["md"],
    render: (description?: string) => description || "—",
  },
];

export default function RoleList() {
  const { data, error, isLoading, mutate } = useRoleList();

  return (
    <section className={page.page}>
      <header className={page.header}>
        <h1 className={page.title}>角色管理</h1>
        <p className={page.description}>查看系统角色的标识和职责说明。</p>
      </header>
      {error && (
        <Alert
          className={page.notice}
          type="error"
          showIcon
          title="无法加载角色"
          action={<Button onClick={() => void mutate()}>重试</Button>}
        />
      )}
      <div className={`${page.panel} ${styles.panel}`}>
        <Table
          className={page.table}
          rowKey="id"
          columns={columns}
          dataSource={data}
          loading={isLoading}
          pagination={false}
          locale={{ emptyText: !error && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无角色" /> }}
        />
      </div>
    </section>
  );
}
