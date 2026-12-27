import { Button } from "@ballchinian/ui";
import { ButtonLink } from "@ballchinian/ui/react-router";

export function ButtonExamples() {
  return (
    <>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="quiet">Quiet</Button>
      <Button fullWidth>Full width</Button>
      <Button isDisabled>Disabled</Button>
      <ButtonLink to="/">Primary link</ButtonLink>
      <ButtonLink to="/" variant="secondary">
        Secondary link
      </ButtonLink>
      <ButtonLink to="/" variant="quiet">
        Quiet link
      </ButtonLink>
    </>
  );
}
