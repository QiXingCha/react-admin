import { useState } from "react";
import { App, Alert, Button, Form, Input, Spin, Tag } from "antd";
import { SaveOutlined, SettingOutlined } from "@ant-design/icons";
import { useSettings, useUpdateSettings, type Settings } from "@/api/settings";
import { accessPolicies } from "@/config/access";
import useAuth from "@/hooks/useAuth";
import { canAccess } from "@/routes/permission";
import page from "@/styles/page.module.css";
import styles from "./SystemSettings.module.css";

function SystemSettings() {
  const { user } = useAuth();
  const { data, error, mutate } = useSettings();
  const updateSettings = useUpdateSettings();
  const { message } = App.useApp();
  const [saving, setSaving] = useState(false);
  const canEdit = canAccess(user, accessPolicies.systemBasic);

  async function handleSave(values: Settings) {
    if (!canEdit || saving) return;
    setSaving(true);
    try {
      await updateSettings({
        siteName: values.siteName.trim(),
        contactEmail: values.contactEmail.trim(),
      });
      void message.success("设置已保存");
    } catch (cause) {
      void message.error(cause instanceof Error ? cause.message : "保存设置失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className={page.page}>
      <header className={page.header}>
        <h1 className={page.title}>系统设置</h1>
        <p className={page.description}>管理系统的名称和联系信息。</p>
      </header>
      {error && (
        <Alert
          className={page.notice}
          type="error"
          showIcon
          title="无法加载设置"
          action={<Button onClick={() => void mutate()}>重试</Button>}
        />
      )}
      <section className={`${page.panel} ${styles.panel}`} aria-labelledby="basic-settings-title">
        <header className={styles.heading}>
          <SettingOutlined className={styles.icon} aria-hidden="true" />
          <h2 id="basic-settings-title">基本设置</h2>
          {!canEdit && <Tag variant="filled">只读</Tag>}
        </header>
        {data ? (
          <Form<Settings>
            className={styles.form}
            layout="vertical"
            initialValues={data}
            disabled={!canEdit || saving}
            onFinish={handleSave}
          >
            <Form.Item
              label="系统名称"
              name="siteName"
              rules={[{ required: true, whitespace: true, message: "请输入系统名称" }]}
            >
              <Input maxLength={60} />
            </Form.Item>
            <Form.Item
              label="联系邮箱"
              name="contactEmail"
              rules={[{ required: true, type: "email", message: "请输入有效邮箱" }]}
            >
              <Input type="email" />
            </Form.Item>
            {canEdit && (
              <div className={styles.actions}>
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
                  保存设置
                </Button>
              </div>
            )}
          </Form>
        ) : !error && (
          <div className={styles.loading} role="status">
            <Spin size="small" />
            <span>正在加载设置</span>
          </div>
        )}
      </section>
    </section>
  );
}

export default SystemSettings;
