import { Link } from 'react-router-dom';
import ResponsiveLayout from '../components/ResponsiveLayout';
import '../styles/pages/content-pages.css';
import '../styles/pages/about.css';

export default function About() {
  return <ResponsiveLayout blog>
    <div className="content-page content-page--narrow about-page" data-motion-section>
      <h1>关于本站</h1>
      <p>这个博客主要用来干什么，我也不知道。<span>反正就先这样了。</span></p>
      <p>站里那些<Link to="/tools">工具</Link>和<Link to="/games">游戏</Link>看看就行了，<span>本质上没啥用。</span></p>

      <section>
        <header>
          <h2>网站搭建</h2>
          <a href="https://github.com/cr3atL/creatl-s-blog" target="_blank" rel="noopener noreferrer">
            查看源码<span aria-hidden="true"> ↗</span>
          </a>
        </header>
        <p>这个站是用 React 和 TypeScript 写的，<span>目前托管在 GitHub Pages 上。</span></p>
        <p>后续打算把网站搬到服务器上，<span>再加个后端。</span></p>
      </section>

      <section>
        <h2>文章版权与转载</h2>
        <p>
          本站原创文章的版权归作者所有。
          <span>除另有说明外，均按 <a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hans" rel="license">CC BY 4.0</a> 授权。</span>
        </p>
        <p>欢迎转载、改编和商用。请署名，附上<span>原文链接和协议链接，</span>并注明有无改动。</p>
        <p>文中引用的文字和第三方配图，<span>请按各自的授权说明使用。</span></p>
      </section>
    </div>
  </ResponsiveLayout>;
}
