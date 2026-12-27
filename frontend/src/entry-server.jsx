// Renders one page to HTML at build time, for scripts/prerender.mjs.
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Site from "./Site";
import { loadPostBody, posts } from "./lib/posts";

export { posts };

export async function render(path) {
  const slug = path.match(/^\/blog\/(.+)$/)?.[1];
  if (slug) await loadPostBody(slug); // so the post's text is in the first render

  const errors = [];
  const { prelude } = await prerenderToNodeStream(
    <HelmetProvider context={{}}>
      <StaticRouter location={path}>
        <Site interactive={false} />
      </StaticRouter>
    </HelmetProvider>,
    { progressiveChunkSize: Infinity, onError: (error) => errors.push(error) },
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  if (errors.length) throw errors[0];
  return html;
}
