import { useState, type CSSProperties } from "react";
import { Button, Segmented } from "antd";
import {
  ArrowRightOutlined,
  BgColorsOutlined,
  CheckCircleOutlined,
  PictureOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import useAuth from "@/hooks/useAuth";
import { useRouteNavigate } from "@/hooks/useRouteNavigate";
import { accessPolicies, canAccess } from "@/routes/permission";
import { usePinOverview } from "@/features/pin/api";
import { ProjectDrawer } from "@/features/pin/ProjectDrawer";
import { ProjectTable } from "@/features/pin/ProjectTable";
import { PinLoadState } from "@/features/pin/PinLoadState";
import { pinDate, pinNumber, projectStatuses, type PinOverview, type PinProject, type ProjectStatus } from "@/features/pin/model";
import shared from "@/features/pin/pin.module.css";
import styles from "./Dashboard.module.css";

const periods = [
  { label: "近 7 天", value: 7 },
  { label: "近 14 天", value: 14 },
];

function ActivityChart({ activity }: { activity: PinOverview["activity"] }) {
  const [period, setPeriod] = useState(7);
  const [activeDate, setActiveDate] = useState<string>();
  const days = activity.slice(-period);
  const peak = Math.max(4, ...days.map(({ updated }) => updated));
  const step = Math.ceil(peak / 4);
  const max = step * 4;
  const ticks = [max, max - step, max - 2 * step, step, 0];
  const active = days.find(({ date }) => date === activeDate) ?? days.at(-1);

  return (
    <section className={shared.panel} aria-labelledby="pin-activity-title">
      <header className={shared.panelHeader}>
        <div>
          <h2 id="pin-activity-title">作品更新趋势</h2>
          <p>按最近更新日期统计作品数量</p>
        </div>
        <Segmented aria-label="作品更新趋势时间范围" value={period} options={periods} onChange={setPeriod} />
      </header>
      <div className={styles.activity}>
        <div className={styles.chartReading}>
          <span><i aria-hidden="true" /> 更新作品</span>
          {active && <span>{active.date.slice(5).replace("-", "/")} <strong>{active.updated} 件</strong></span>}
        </div>
        <div className={styles.chart}>
          <div className={styles.axis} aria-hidden="true">
            {ticks.map((tick) => <span key={tick}>{tick}</span>)}
          </div>
          <div className={styles.columns} data-wide={period === 14 || undefined}>
            <div className={styles.gridLines} aria-hidden="true">{ticks.map((tick) => <span key={tick} />)}</div>
            {days.map(({ date, updated }) => (
              <div className={styles.chartColumn} key={date}>
                <button
                  type="button"
                  className={styles.barHit}
                  aria-label={`${date} 更新 ${updated} 件作品`}
                  data-active={active?.date === date || undefined}
                  onFocus={() => setActiveDate(date)}
                  onPointerEnter={() => setActiveDate(date)}
                  onClick={() => setActiveDate(date)}
                >
                  <span className={styles.bar} style={{ "--bar-height": `${updated / max * 100}%` } as CSSProperties} />
                </button>
                <span className={styles.dateLabel} aria-hidden="true">{date.slice(5).replace("-", "/")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const statusOrder: ProjectStatus[] = ["complete", "active", "pending"];

function CompletionChart({ counts, total }: { counts: PinOverview["statusCounts"]; total: number }) {
  const navigate = useRouteNavigate();
  let offset = 0;
  const stops = statusOrder.map((status) => {
    const start = offset;
    offset += counts[status] / (total || 1) * 100;
    return `${projectStatuses[status].color} ${start}% ${offset}%`;
  }).join(", ");

  return (
    <section className={shared.panel} aria-labelledby="pin-progress-title">
      <header className={shared.panelHeader}>
        <div>
          <h2 id="pin-progress-title">跟拼状态</h2>
          <p>全部已同步作品</p>
        </div>
      </header>
      <div className={styles.completion}>
        <div className={styles.ring} style={{ background: total ? `conic-gradient(${stops})` : "var(--color-border-secondary)" }}>
          <div className={styles.ringCenter}>
            <strong>{pinNumber.format(total)}</strong>
            <span>全部作品</span>
          </div>
        </div>
        <ul className={styles.legend}>
          {statusOrder.map((status) => (
            <li key={status}>
              <button type="button" onClick={() => navigate(`/projects?status=${status}`)}>
                <i aria-hidden="true" style={{ backgroundColor: projectStatuses[status].color }} />
                {projectStatuses[status].label}
                <strong>{pinNumber.format(counts[status])}</strong>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OverviewData({ data }: { data: PinOverview }) {
  const { statusCounts, projectCount, memberCount, activity, recentProjects } = data;
  const [selected, setSelected] = useState<PinProject | null>(null);
  const navigate = useRouteNavigate();
  const completionRate = projectCount ? Math.round(statusCounts.complete / projectCount * 100) : 0;
  const cards = [
    { label: "豆伴用户", value: memberCount, note: "已注册账号", icon: <TeamOutlined />, style: "peach", path: "/members" },
    { label: "同步作品", value: projectCount, note: `${statusCounts.active} 件进行中`, icon: <PictureOutlined />, style: "gold", path: "/projects" },
    { label: "已完成跟拼", value: statusCounts.complete, note: `跟拼完成率 ${completionRate}%`, icon: <CheckCircleOutlined />, style: "green", path: "/projects?status=complete" },
  ];

  return (
    <>
      <div className={styles.metrics}>
        {cards.map(({ label, value, note, icon, style, path }) => (
          <button type="button" className={styles.metric} key={label} onClick={() => navigate(path)}>
            <span className={styles.metricTop}>
              <span className={styles.metricIcon} data-tone={style} aria-hidden="true">{icon}</span>
              {label}
              <ArrowRightOutlined className={styles.metricArrow} aria-hidden="true" />
            </span>
            <strong>{pinNumber.format(value)}</strong>
            <span className={styles.metricNote}>{note}</span>
          </button>
        ))}
      </div>
      <div className={styles.chartGrid}>
        <ActivityChart activity={activity} />
        <CompletionChart counts={statusCounts} total={projectCount} />
      </div>
      <section className={shared.panel} aria-labelledby="pin-recent-title">
        <header className={shared.panelHeader}>
          <div>
            <h2 id="pin-recent-title">最近更新的作品</h2>
            <p>按最近更新时间排序</p>
          </div>
          <Button type="link" icon={<ArrowRightOutlined />} iconPlacement="end" onClick={() => navigate("/projects")}>查看作品库</Button>
        </header>
        <ProjectTable projects={recentProjects} onOpen={setSelected} />
      </section>
      {selected && <ProjectDrawer project={selected} onClose={() => setSelected(null)} onUpdate={setSelected} />}
    </>
  );
}

function Dashboard() {
  const [today] = useState(() => pinDate.format(Date.now()));
  const { user } = useAuth();
  const canViewOverview = canAccess(user, accessPolicies.pinOverview);
  const canViewProjects = canAccess(user, accessPolicies.pinProjectView);
  const navigate = useRouteNavigate();
  const { data, error, mutate } = usePinOverview(canViewOverview);

  return (
    <section className={shared.page}>
      <header className={shared.pageHeader}>
        <div>
          <h1>运营概览</h1>
          <p>查看豆伴作品同步情况与跟拼进度。</p>
        </div>
        <time className={styles.today}>{today}</time>
      </header>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h2>豆伴运营工作台</h2>
          <p>{canViewOverview ? "在这里查看移动端作品与用户，快速查找拼豆参考色。" : "快速查找拼豆参考色。"}</p>
          <Button
            type="primary"
            size="large"
            icon={canViewProjects ? <ArrowRightOutlined /> : <BgColorsOutlined />}
            iconPlacement="end"
            onClick={() => navigate(canViewProjects ? "/projects" : "/colors")}
          >
            {canViewProjects ? "打开作品库" : "打开 MARD 色卡"}
          </Button>
        </div>
        <div className={styles.heroArt} aria-hidden="true">
          <div className={styles.heroBoard} />
          <img className={styles.heart} src="/pin/heart.png" alt="" />
          <img className={styles.cat} src="/pin/cat.png" alt="" />
          <img className={styles.strawberry} src="/pin/strawberry.png" alt="" />
        </div>
      </section>
      {canViewOverview && (data ? <OverviewData data={data} /> : <PinLoadState error={error} onRetry={() => void mutate()} />)}
    </section>
  );
}

export default Dashboard;
