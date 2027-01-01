import { Button } from "@ethannewiss/ui-react";
import { ButtonLink } from "@ethannewiss/ui-react/react-router";

export function ButtonExamples() {
  return (
    <>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="quiet">Quiet</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="link">Link</Button>
      <Button variant="danger">Danger</Button>
      <Button size="small">Small</Button>
      <Button size="extra-small" variant="outline">
        Extra small
      </Button>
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
