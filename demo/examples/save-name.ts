import type { FormErrors } from "@ethannewiss/ui-react";

const serverDelay = 1000;

export async function saveName(
  fields: FormData,
): Promise<FormErrors | undefined> {
  await new Promise((resolve) => setTimeout(resolve, serverDelay));
  const name = fields.get("name");
  if (!name) return { fields: { name: ["Enter a name."] } };
  if (name === "Sam") return { fields: { name: ["That name is taken."] } };
  return undefined;
}
