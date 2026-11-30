import { useEffect } from 'react';
import type { Post } from '../blog/post';
import { POSTS } from '../blog/posts';
import { AboutPage } from '../pages/AboutPage';
import { BlogPage } from '../pages/BlogPage';
import { ColourCheckPage } from '../pages/ColourCheckPage';
import { CriteriaPage } from '../pages/CriteriaPage';
import { CriterionPage } from '../pages/CriterionPage';
import { GlossaryPage } from '../pages/GlossaryPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { PostPage } from '../pages/PostPage';
import { Footer } from './Footer';
import { Header } from './Header';
import { recordFor } from './meta';
import { RouteProvider } from './RouteContext';
import type { Route } from './routes';

/**
 * One pre-rendered page: the Swatch shell (skip link, header, main, footer) around the page
 * the route names. Rendered to static HTML at build time and hydrated in the browser with
 * the same route, so both sides render the same tree. A post page also takes its `post`, which
 * the prerender step and the client each load for that page alone.
 */
export function Site({ route, post }: { route: Route; post?: Post | undefined }) {
  // Effects only run in the browser, after hydration commits: from here the page is live.
  useEffect(() => {
    document.documentElement.setAttribute('data-hydrated', 'true');
  }, []);

  return (
    <RouteProvider value={route}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap">
        <Header />
        <main id="main">
          <Page route={route} post={post} />
        </main>
        <Footer />
      </div>
    </RouteProvider>
  );
}

function Page({ route, post }: { route: Route; post: Post | undefined }) {
  switch (route.page) {
    case 'about':
      return <AboutPage />;
    case 'blog':
      return <BlogPage posts={POSTS} />;
    case 'post':
      if (!post || post.slug !== route.slug) throw new Error(`${route.path}: rendered without its post`);
      return <PostPage post={post} />;
    case 'colour-check':
      return <ColourCheckPage />;
    case 'criteria':
      return <CriteriaPage />;
    case 'criterion':
      return <CriterionPage record={recordFor(route)} posts={POSTS} />;
    case 'glossary':
      return <GlossaryPage />;
    case 'home':
      return <HomePage />;
    case 'not-found':
      return <NotFoundPage />;
  }
}
