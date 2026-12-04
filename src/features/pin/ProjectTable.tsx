import { ArrowRightOutlined, PictureOutlined } from "@ant-design/icons";
import { Button, Table, Tag, type TableProps } from "antd";
import { getProjectStatus, pinDate, projectStatuses, type PinProject } from "./model";
import styles from "./pin.module.css";

export function ProjectStatusTag({ project }: { project: PinProject }) {
  const status = getProjectStatus(project);
  return <Tag className={styles.statusTag} data-status={status}>{projectStatuses[status].label}</Tag>;
}

interface ProjectTableProps {
  projects: PinProject[];
  onOpen: (project: PinProject) => void;
  pagination?: TableProps<PinProject>["pagination"];
  showSource?: boolean;
}

export function ProjectTable({ projects, onOpen, pagination = false, showSource }: ProjectTableProps) {
  const columns: NonNullable<TableProps<PinProject>["columns"]> = [
    {
      title: "作品",
      key: "project",
      minWidth: 172,
      render: (_, project) => (
        <button type="button" className={styles.projectButton} onClick={() => onOpen(project)}>
          <span className={styles.thumbnail} aria-hidden="true">
            {project.previewUrl ? <img src={project.previewUrl} alt="" loading="lazy" /> : <PictureOutlined />}
          </span>
          <span className={styles.projectLabel}>
            <strong>{project.name || "未命名作品"}</strong>
            <small>{project.width} × {project.height} 格 · {project.size} mm</small>
          </span>
        </button>
      ),
    },
    { title: "创建者", dataIndex: "ownerName", key: "owner" },
    { title: "品牌", dataIndex: "brand", key: "brand" },
    ...(showSource ? [{ title: "来源", dataIndex: "source", key: "source", render: (source?: string) => source || "—" }] : []),
    { title: "跟拼状态", key: "status", render: (_, project) => <ProjectStatusTag project={project} /> },
    { title: "最近更新", dataIndex: "updatedAt", key: "updatedAt", render: (value: number) => pinDate.format(value) },
    {
      title: "操作",
      key: "open",
      render: (_, project) => (
        <Button
          type="link"
          icon={<ArrowRightOutlined />}
          aria-label={`查看${project.name || "未命名作品"}`}
          onClick={() => onOpen(project)}
        />
      ),
    },
  ];

  return (
    <Table
      className={styles.dataTable}
      columns={columns}
      dataSource={projects}
      rowKey={(project) => JSON.stringify([project.ownerId, project.id])}
      pagination={pagination}
      locale={{ emptyText: "没有符合条件的作品" }}
      scroll={{ x: "max-content" }}
    />
  );
}
