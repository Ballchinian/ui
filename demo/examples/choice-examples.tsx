import { Choice, ChoiceGroup } from "@ethannewiss/ui-react";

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
    </>
  );
}
