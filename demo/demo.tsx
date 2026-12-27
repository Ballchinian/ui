import "./demo.css";
import { examples } from "./examples";

export function Demo() {
  return (
    <main className="demo">
      <h1>Component library</h1>
      {examples.length === 0 && <p>No components have been added yet.</p>}
      {examples.map(({ name, content }) => (
        <section key={name} aria-label={name}>
          <h2>{name}</h2>
          {content}
        </section>
      ))}
    </main>
  );
}
