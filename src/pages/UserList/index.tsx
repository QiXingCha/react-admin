import { useState } from "react";
import { Alert, Button, Input, Table, type TableColumnsType } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { useUserList, type UserDetailData } from "@/api/user";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import styles from "./UserList.module.css";

function UserList() {
  const [searchText, setSearchText] = useState("");
  const { data = [], error, isLoading, mutate } = useUserList();
  const navigate = useRouteNavigate();
  const keyword = searchText.trim().toLowerCase();
  const users = data.filter(({ username, nickname, email }) =>
    [username, nickname, email].some((value) => value?.toLowerCase().includes(keyword)),
  );

  const columns: TableColumnsType<UserDetailData> = [
    {
      title: "用户名",
      dataIndex: "username",
      render: (username: string, { id }) => (
        <Button type="link" onClick={() => navigate(`/user/${encodeURIComponent(id)}`)}>
          {username}
        </Button>
      ),
    },
    { title: "姓名", dataIndex: "nickname" },
    { title: "邮箱", dataIndex: "email", responsive: ["md"] },
  ];

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>用户管理</h1>
      </header>
      {error && (
        <Alert
          type="error"
          showIcon
          title="无法加载用户"
          action={<Button onClick={() => void mutate()}>重试</Button>}
        />
      )}
      <div className={styles.toolbar}>
        <Input
          aria-label="搜索用户"
          placeholder="搜索用户名、姓名或邮箱"
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          style={{ maxWidth: 320 }}
          allowClear
        />
      </div>
      <Table
        columns={columns}
        rowKey="id"
        dataSource={users}
        loading={isLoading}
        pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
        className={styles.table}
      />
    </section>
  );
}

export default UserList;
