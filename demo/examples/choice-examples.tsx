import {
  Choice,
  ChoiceButton,
  ChoiceGroup,
  ChoiceRow,
} from "@ethannewiss/ui-react";
import { ChoiceLink } from "@ethannewiss/ui-react/react-router";

export function ChoiceExamples() {
  return (
    <>
      <ChoiceGroup
        defaultValue="yes"
        description="You can change it later."
        label="Pick one"
        name="answer"
      >
        <Choice value="yes">Coming</Choice>
        <Choice value="maybe">Maybe</Choice>
        <Choice isDisabled value="no">
          Can't make it
        </Choice>
      </ChoiceGroup>
      <ChoiceGroup
        defaultValue={["fri", "sat"]}
        label="Pick several"
        name="evenings"
        selectionMode="multiple"
        variant="outline"
      >
        <Choice value="thu">Thursday</Choice>
        <Choice value="fri">Friday evening</Choice>
        <Choice value="sat">Saturday evening</Choice>
      </ChoiceGroup>
      <nav aria-label="Order">
        <ChoiceRow variant="outline">
          <ChoiceLink isCurrent to="/">
            Newest first
          </ChoiceLink>
          <ChoiceLink to="/">Oldest first</ChoiceLink>
        </ChoiceRow>
      </nav>
      <ChoiceRow>
        <ChoiceButton defaultSelected>Free</ChoiceButton>
        <ChoiceButton>Nearby</ChoiceButton>
      </ChoiceRow>
    </>
  );
}
