import { lazy } from 'react';
import BlogLayout from './BlogLayout';

const Layout = lazy(() => import('./Layout'));

export default function ResponsiveLayout({ children, blog = false }) {
  if (blog) return <BlogLayout>{children}</BlogLayout>;
  return <Layout>{children}</Layout>;
}
