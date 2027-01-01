import {
  Choice,
  ChoiceGroup,
  Form,
  type FormProps,
  SubmitButton,
} from "@ethannewiss/ui-react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { type Locator, page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { save } from "../test-support";

type AnswerProps = { description?: string; isRequired?: boolean };
type AnswerFormProps = Pick<FormProps, "errors" | "children"> & {
  send?: (answers: FormDataEntryValue[]) => void;
};

const coming = page.getByText("Coming");
const maybe = page.getByText("Maybe");

const choices = [
  <Choice key="yes" value="yes">
    Coming
  </Choice>,
  <Choice key="maybe" value="maybe">
    Maybe
  </Choice>,
  <Choice key="no" value="no" isDisabled>
    Away
  </Choice>,
];

function OneAnswer(props: AnswerProps) {
  return (
    <ChoiceGroup label="Answer" name="answer" {...props}>
      {choices}
    </ChoiceGroup>
  );
}

function SeveralAnswers(props: AnswerProps) {
  return (
    <ChoiceGroup
      label="Answer"
      name="answer"
      selectionMode="multiple"
      {...props}
    >
      {choices}
    </ChoiceGroup>
  );
}

const modes = [
  {
    mode: "one answer",
    Answer: OneAnswer,
    group: page.getByRole("radiogroup", { name: /Answer/ }),
  },
  {
    mode: "several answers",
    Answer: SeveralAnswers,
    group: page.getByRole("group", { name: /Answer/ }),
  },
];

function AnswerForm({ send, errors, children }: AnswerFormProps) {
  return (
    <Form
      errors={errors}
      onSubmit={(event) => {
        event.preventDefault();
        send?.(new FormData(event.currentTarget).getAll("answer"));
      }}
    >
      {children}
      <SubmitButton>Save</SubmitButton>
    </Form>
  );
}

const visibleText = (group: Locator) =>
  // biome-ignore lint/performance/useDomNodeTextContent: textContent would count a hidden message as shown.
  (group.element() as HTMLElement).innerText;

const expectFocusIn = (group: Locator) =>
  expect
    .poll(() => group.element().contains(document.activeElement))
    .toBe(true);

test.each([
  {
    mode: "one answer",
    group: (
      <ChoiceGroup label="Answer" name="answer" defaultValue="yes">
        {choices}
      </ChoiceGroup>
    ),
    atStart: ["yes"],
    afterPicking: ["maybe"],
  },
  {
    mode: "several answers",
    group: (
      <ChoiceGroup
        label="Answer"
        name="answer"
        selectionMode="multiple"
        defaultValue={["yes"]}
      >
        {choices}
      </ChoiceGroup>
    ),
    atStart: ["yes"],
    afterPicking: ["yes", "maybe"],
  },
])(
  "with $mode, what is picked is sent under the group's name, and a disabled choice cannot be picked",
  async ({ group, atStart, afterPicking }) => {
    const send = vi.fn();
    await render(<AnswerForm send={send}>{group}</AnswerForm>);
    await userEvent.click(page.getByText("Away"), { force: true });
    await save.click();
    await expect.poll(() => send.mock.lastCall).toEqual([atStart]);

    await maybe.click();
    await save.click();
    await expect.poll(() => send.mock.lastCall).toEqual([afterPicking]);
  },
);

type SiteProps = {
  onOne: (value: string) => void;
  onSeveral: (value: string[]) => void;
};

function Site({ onOne, onSeveral }: SiteProps) {
  const [one, setOne] = useState("yes");
  const [several, setSeveral] = useState(["thu"]);
  return (
    <>
      <ChoiceGroup
        label="Answer"
        name="answer"
        value={one}
        onChange={(value: string) => {
          onOne(value);
          setOne(value);
        }}
      >
        {choices}
      </ChoiceGroup>
      <ChoiceGroup
        label="Days"
        name="days"
        selectionMode="multiple"
        value={several}
        onChange={(value: string[]) => {
          onSeveral(value);
          setSeveral(value);
        }}
      >
        <Choice value="thu">Thursday</Choice>
        <Choice value="fri">Friday</Choice>
      </ChoiceGroup>
    </>
  );
}

test("a site that keeps the value is told one string for one answer, and a list for several", async () => {
  const onOne = vi.fn();
  const onSeveral = vi.fn();
  await render(<Site onOne={onOne} onSeveral={onSeveral} />);
  await maybe.click();
  await expect.poll(() => onOne.mock.calls).toEqual([["maybe"]]);
  await page.getByText("Friday").click();
  await page.getByText("Thursday").click();
  await expect
    .poll(() => onSeveral.mock.calls)
    .toEqual([[["thu", "fri"]], [["fri"]]]);
});

test.each(modes)(
  "with $mode, a server error shows with the group, takes focus there, and the form can be sent again",
  async ({ Answer, group }) => {
    const send = vi.fn();
    const answer = <Answer />;
    const { rerender } = await render(
      <AnswerForm send={send}>{answer}</AnswerForm>,
    );
    await coming.click();
    await save.click();
    await expect.poll(() => send.mock.calls.length).toBe(1);

    const errors = { fields: { answer: ["Pick another."] } };
    await rerender(
      <AnswerForm send={send} errors={errors}>
        {answer}
      </AnswerForm>,
    );
    await expect.element(group.getByText("Pick another.")).toBeVisible();
    await expectFocusIn(group);

    await save.click();
    await expect.poll(() => send.mock.calls).toEqual([[["yes"]], [["yes"]]]);
  },
);

test.each(modes)(
  "with $mode, a required group with nothing picked shows a message and is not sent until something is",
  async ({ Answer, group }) => {
    const send = vi.fn();
    await render(
      <AnswerForm send={send}>
        <Answer isRequired />
      </AnswerForm>,
    );
    const before = visibleText(group);
    await save.click();
    await expect.poll(() => visibleText(group)).not.toBe(before);
    expect(send).not.toHaveBeenCalled();

    await maybe.click();
    await save.click();
    await expect.poll(() => send.mock.calls).toEqual([[["maybe"]]]);
  },
);

test.each(modes)(
  "with $mode, the group is heard with its label and description, also when it has an error",
  async ({ Answer, group }) => {
    const answer = <Answer description="Reply by Friday" />;
    const { rerender } = await render(<AnswerForm>{answer}</AnswerForm>);
    await expect.element(group).toHaveAccessibleDescription(/Reply by Friday/);

    const errors = { fields: { answer: ["Pick another."] } };
    await rerender(<AnswerForm errors={errors}>{answer}</AnswerForm>);
    await expect.element(group.getByText("Pick another.")).toBeVisible();
    await expect.element(group).toHaveAccessibleDescription(/Reply by Friday/);
  },
);
