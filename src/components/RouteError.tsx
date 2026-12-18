import { Component, type ReactNode } from 'react';

export default class RouteError extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="content-page route-error" role="alert">
      <h1>页面加载失败</h1>
      <button type="button" className="blog-action" onClick={() => window.location.reload()}>重新加载</button>
    </div>;
  }
}
