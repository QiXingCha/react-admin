import { useState } from "react";
import { Alert, Avatar, Button, Empty, Input, Table, type TableColumnsType } from "antd";
import { RightOutlined, SearchOutlined, UserOutlined } from "@ant-design/icons";
import { useUserList, type UserDetailData } from "@/api/user";
import { useTabActions } from "@react-admin/tabs";
import page from "@/styles/page.module.css";
import styles from "./UserList.module.css";

function UserList() {
  const [searchText, setSearchText] = useState("");
  const { data = [], error, isLoading, mutate } = useUserList();
  const { openTab } = useTabActions();
  const keyword = searchText.trim().toLowerCase();
  const users = data.filter(({ username, nickname, email }) =>
    [username, nickname, email].some((value) => value?.toLowerCase().includes(keyword)),
  );

  const columns: TableColumnsType<UserDetailData> = [
    {
      title: "用户",
      key: "user",
      render: (_, { id, username, nickname, avatar }) => (
        <button
          type="button"
          className={styles.userLink}
          onClick={() => openTab(`/user/${encodeURIComponent(id)}`)}
        >
          <Avatar className={styles.avatar} size={34} src={avatar} icon={<UserOutlined />} aria-hidden="true" />
          <span className={styles.userLabel}>
            <strong>{nickname || username}</strong>
            {nickname && nickname !== username && <small>{username}</small>}
          </span>
          <RightOutlined className={styles.arrow} aria-hidden="true" />
        </button>
      ),
    },
    {
      title: "邮箱",
      dataIndex: "email",
      responsive: ["md"],
      render: (email?: string) => email || "—",
    },
    {
      title: "部门",
      dataIndex: "department",
      responsive: ["lg"],
      render: (department?: string) => department || "—",
    },
  ];

  return (
    <section className={page.page}>
      <header className={page.header}>
        <h1 className={page.title}>用户管理</h1>
        <p className={page.description}>查找用户并查看账号资料。</p>
      </header>
      {error && (
        <Alert
          className={page.notice}
          type="error"
          showIcon
          title="无法加载用户"
          action={<Button onClick={() => void mutate()}>重试</Button>}
        />
      )}
      <div className={page.panel}>
        <div className={styles.toolbar}>
          <Input
            className={styles.search}
            aria-label="搜索用户"
            placeholder="搜索用户名、姓名或邮箱"
            prefix={<SearchOutlined aria-hidden="true" />}
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            allowClear
          />
        </div>
        <Table
          columns={columns}
          rowKey="id"
          dataSource={users}
          loading={isLoading}
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }}
          locale={{
            emptyText: !error && (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={keyword ? "没有匹配的用户" : "暂无用户"} />
            ),
          }}
          className={page.table}
        />
      </div>
    </section>
  );
}

export default UserList;
