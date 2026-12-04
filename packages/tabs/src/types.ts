export interface Tab {
  key: string;
  title: string;
  path: string;
  closable?: boolean;
  cacheable?: boolean;
}

export interface TabRouteMeta<Params> {
  title?: string;
  tabTitle?: (params: Params) => string;
  closable?: boolean;
  hideInTabs?: boolean;
  /** 页面离开后是否保留组件状态，默认 true。 */
  cacheable?: boolean;
  /** 是否按查询参数区分同一路径的标签，默认 false。 */
  tabBySearch?: boolean;
}
