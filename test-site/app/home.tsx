import * as components from "@ballchinian/ui";
import * as reactRouterComponents from "@ballchinian/ui/react-router";

const names = Object.keys({ ...components, ...reactRouterComponents });

export default function Home() {
  return (
    <main>
      <h1>The package loaded</h1>
      <p>Components: {names.join(", ") || "none"}</p>
    </main>
  );
}
