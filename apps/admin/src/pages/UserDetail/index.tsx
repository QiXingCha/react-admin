import { Avatar, Button, Tag } from "antd";
import { ArrowLeftOutlined, UserOutlined } from "@ant-design/icons";
import { useParams } from "react-router";
import { useUserDetail } from "@/api/user";
import { useTabActions } from "@react-admin/tabs";
import { PageLoading } from "@/components/PageLoading";
import { PageStatus } from "@/components/PageStatus";
import NotFound from "@/pages/NotFound";
import PermissionDenied from "@/pages/PermissionDenied";
import page from "@/styles/page.module.css";
import styles from "./UserDetail.module.css";

function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const { openTab } = useTabActions();
  const { data: profile, error, mutate } = useUserDetail(id);

  if (error?.status === 403) return <PermissionDenied />;
  if (!id || error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <PageStatus
        title="无法加载用户资料"
        description={error.message}
        actions={<Button type="primary" onClick={() => void mutate()}>重试</Button>}
      />
    );
  }
  if (!profile) return <PageLoading />;

  const fields = [
    { label: "用户名", value: profile.username },
    { label: "用户 ID", value: profile.id },
    { label: "邮箱", value: profile.email },
    { label: "手机号", value: profile.phone },
    { label: "部门", value: profile.department },
  ];

  return (
    <section className={page.page}>
      <header className={page.header}>
        <Button type="text" className={styles.back} icon={<ArrowLeftOutlined />} onClick={() => openTab("/users")}>
          返回用户列表
        </Button>
        <h1 className={page.title}>用户详情</h1>
      </header>
      <section className={`${page.panel} ${styles.profile}`} aria-labelledby="profile-name">
        <header className={styles.identity}>
          <Avatar size={58} src={profile.avatar} icon={<UserOutlined />} aria-hidden="true" />
          <h2 id="profile-name">{profile.nickname || profile.username}</h2>
        </header>
        <dl className={styles.fields}>
          {fields.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "—"}</dd>
            </div>
          ))}
          <div>
            <dt>角色</dt>
            <dd className={styles.roles}>
              {profile.roles.length
                ? profile.roles.map((role) => <Tag key={role} variant="filled">{role}</Tag>)
                : "—"}
            </dd>
          </div>
        </dl>
      </section>
    </section>
  );
}

export default UserDetail;
