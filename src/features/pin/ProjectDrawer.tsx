import { useState } from "react";
import { App, Button, Descriptions, Drawer, Input, Modal, Progress } from "antd";
import { EditOutlined, PictureOutlined } from "@ant-design/icons";
import { useSWRConfig } from "swr";
import useAuth from "@/hooks/useAuth";
import { accessPolicies, canAccess } from "@/routes/permission";
import { renamePinProject, usePinProjectDetail } from "./api";
import { pinEndpoints } from "./runtime";
import { PinGridPreview } from "./PinGridPreview";
import { PinLoadState } from "./PinLoadState";
import { pinDate, pinNumber, type PinProject } from "./model";
import { ProjectStatusTag } from "./ProjectTable";
import styles from "./pin.module.css";

interface ProjectDrawerProps {
  project: PinProject;
  onClose: () => void;
  onUpdate: (project: PinProject) => void;
}

export function ProjectDrawer({ project, onClose, onUpdate }: ProjectDrawerProps) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const { mutate } = useSWRConfig();
  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const detail = usePinProjectDetail(project, !project.previewUrl);

  const { beadCount, completedCount } = project;
  const percent = !beadCount
    ? 0
    : completedCount >= beadCount
      ? 100
      : Math.min(99, Math.round(completedCount / beadCount * 100));
  const title = project.name || "未命名作品";

  async function handleRename() {
    const updatedName = name?.trim();
    if (!updatedName || updatedName === project.name || saving) return;
    setSaving(true);
    try {
      const updated = await renamePinProject(project, updatedName);
      void mutate((key) => typeof key === "string" && (
        key === pinEndpoints.overview || key.startsWith(`${pinEndpoints.projects}?`)
      ));
      onUpdate(updated);
      setName(null);
      message.success("作品名称已更新");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "修改作品名称失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={title}
      size={480}
      extra={canAccess(user, accessPolicies.pinProjectEdit) && (
        <Button icon={<EditOutlined aria-hidden="true" />} onClick={() => setName(project.name)}>重命名</Button>
      )}
    >
      <div className={styles.projectPreview}>
        {project.previewUrl ? (
          <img src={project.previewUrl} alt={`${title}的拼豆图纸`} />
        ) : detail.data?.grid ? (
          <PinGridPreview grid={detail.data.grid} name={title} />
        ) : detail.error || detail.isLoading ? (
          <PinLoadState error={detail.error} onRetry={() => void detail.mutate()} />
        ) : (
          <span><PictureOutlined /> 暂无预览</span>
        )}
      </div>
      <Descriptions column={1} className={styles.projectDescription} items={[
        { key: "owner", label: "创建者", children: project.ownerName },
        { key: "brand", label: "拼豆品牌", children: project.brand },
        { key: "size", label: "图纸尺寸", children: `${project.width} × ${project.height} 格 · ${project.size} mm` },
        { key: "source", label: "作品来源", children: project.source || "—" },
        { key: "date", label: "最近更新", children: pinDate.format(project.updatedAt) },
        { key: "status", label: "跟拼状态", children: <ProjectStatusTag project={project} /> },
      ]} />
      <div className={styles.progressHeading}>
        <strong>跟拼进度</strong>
        <span>{pinNumber.format(project.completedCount)} / {pinNumber.format(project.beadCount)} 颗</span>
      </div>
      <Progress percent={percent} />
      <Modal
        open={name !== null}
        title="重命名作品"
        onOk={handleRename}
        onCancel={() => setName(null)}
        cancelText="取消"
        okText="保存"
        closable={!saving}
        mask={{ closable: !saving }}
        keyboard={!saving}
        confirmLoading={saving}
        okButtonProps={{ disabled: !name?.trim() || name.trim() === project.name }}
        cancelButtonProps={{ disabled: saving }}
      >
        <label className={styles.fieldLabel} htmlFor="pin-project-name">作品名称</label>
        <Input
          id="pin-project-name"
          value={name ?? ""}
          onChange={(event) => setName(event.target.value)}
          onPressEnter={handleRename}
          disabled={saving}
          maxLength={100}
          showCount
        />
      </Modal>
    </Drawer>
  );
}
