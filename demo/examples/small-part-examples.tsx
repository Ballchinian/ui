import {
  Badge,
  ButtonRow,
  CapsLabel,
  Fold,
  Message,
  NewTabLink,
} from "@ethannewiss/ui-react";

export function MessageExamples() {
  return (
    <>
      <Message>Voting closes on Friday.</Message>
      <Message heading="You're coming" tone="good">
        We'll remind you the day before.
      </Message>
      <Message heading="Your answer wasn't saved" tone="error">
        Check your connection and try again.
      </Message>
    </>
  );
}

export function FoldExamples() {
  return (
    <div>
      <Fold open summary="How voting works">
        Everyone picks the evenings they can make.
      </Fold>
      <Fold summary="Who can see my answer">Only people in the group.</Fold>
    </div>
  );
}

export function SmallTextExamples() {
  return (
    <>
      <CapsLabel>Next up</CapsLabel>
      <ButtonRow>
        <Badge>Second</Badge>
        <Badge variant="primary">Main</Badge>
        <Badge variant="quiet">Quiet</Badge>
      </ButtonRow>
      <div>
        <NewTabLink href="https://github.com/Ballchinian/ui">
          The project page
        </NewTabLink>
      </div>
    </>
  );
}
