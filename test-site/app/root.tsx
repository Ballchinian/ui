import "./site.css";
import "@ethannewiss/ui-react/styles.css";
import { Links, Outlet, Scripts } from "react-router";

const clashingStyles = `@layer base {
  button, a, input, label, p, span {
    margin: 9px;
    padding: 3px;
    border: 5px dotted red;
    border-radius: 0;
    background: yellow;
    color: red;
    font: italic 300 30px/3 serif;
    text-decoration: underline;
  }
}`;

export default function Root() {
  return (
    <html lang="en-GB">
      <head>
        <title>Test site</title>
        <link rel="icon" href="data:," />
        <Links />
        <style id="clashing">{clashingStyles}</style>
      </head>
      <body>
        <Outlet />
        <Scripts />
      </body>
    </html>
  );
}
