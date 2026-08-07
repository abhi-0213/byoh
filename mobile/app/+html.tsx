import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>BYOH — Build Your Own Home</title>
        <meta
          name="description"
          content="BYOH construction planning platform — Wenestu AI companion, projects, and verified vendors. One app for web, iOS, and Android."
        />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: rootStyles }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const rootStyles = `
html, body, #root {
  height: 100%;
  margin: 0;
  background-color: #09090b;
  color: #fafafa;
}
body {
  overflow: auto;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;
}
#root {
  min-height: 100%;
  display: flex;
}
`;
