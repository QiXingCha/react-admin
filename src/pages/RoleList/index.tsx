import { Alert, Button, Card, Table, Tag, type TableColumnsType } from "antd";
import { useRoleList, type Role } from "@/api/role";
import styles from "./RoleList.module.css";

const columns: TableColumnsType<Role> = [
  { title: "角色名称", dataIndex: "name" },
  { title: "角色标识", dataIndex: "id", render: (id: string) => <Tag>{id}</Tag> },
  { title: "说明", dataIndex: "description", responsive: ["sm"] },
];

export default function RoleList() {
  const { data, error, isLoading, mutate } = useRoleList();

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>角色管理</h1>
      </header>
      {error && (
        <Alert
          type="error"
          showIcon
          title="无法加载角色"
          action={<Button onClick={() => void mutate()}>重试</Button>}
        />
      )}
      <Card className={styles.tableCard}>
        <Table rowKey="id" columns={columns} dataSource={data} loading={isLoading} pagination={false} />
      </Card>
    </section>
  );
}
