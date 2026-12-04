import { Component, type ReactNode, type ErrorInfo } from "react";
import { Button } from "antd";
import { PageStatus } from "./PageStatus";

interface RouteErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface RouteErrorBoundaryState {
  errorMessage: string | null;
  resetKey?: string;
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = {
    errorMessage: null,
    resetKey: this.props.resetKey,
  };

  static getDerivedStateFromProps(
    { resetKey }: RouteErrorBoundaryProps,
    state: RouteErrorBoundaryState,
  ): RouteErrorBoundaryState | null {
    return resetKey === state.resetKey ? null : { errorMessage: null, resetKey };
  }

  static getDerivedStateFromError(error: unknown) {
    const message = error instanceof Error ? error.message : error;
    return {
      errorMessage: typeof message === "string" && message
        ? message
        : "发生未知错误，请稍后再试",
    };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("[RouteErrorBoundary]", error, info.componentStack);
    }
  }

  private reset = () => {
    this.setState({ errorMessage: null });
  };

  render() {
    const { errorMessage } = this.state;
    if (errorMessage === null) return this.props.children;

    return (
      <PageStatus
        title="页面加载失败"
        description={errorMessage}
        actions={[
          <Button key="retry" type="primary" onClick={this.reset}>
            重试
          </Button>,
          <Button key="reload" onClick={() => window.location.reload()}>
            刷新页面
          </Button>,
        ]}
      />
    );
  }
}
