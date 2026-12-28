import { Button, FormError, Select, TextField } from "@ethannewiss/ui";
import { ButtonLink, RouterForm } from "@ethannewiss/ui/react-router";

const sizes = [{ id: "s", label: "Small" }];

export default function Home() {
  return (
    <main>
      <h1>The package loaded</h1>
      <Button>Button</Button>
      <ButtonLink to="/">ButtonLink</ButtonLink>
      <RouterForm>
        <FormError>FormError</FormError>
        <TextField label="TextField" name="text" />
        <Select label="Select" name="size" options={sizes} />
      </RouterForm>
    </main>
  );
}
