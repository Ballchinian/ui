import "@ballchinian/ui/styles.css";
import { Links, Outlet, Scripts } from "react-router";

export default function Root() {
  return (
    <html lang="en-GB">
      <head>
        <title>Test site</title>
        <link rel="icon" href="data:," />
        <Links />
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
