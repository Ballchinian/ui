import { expect, test } from "@playwright/test";
import { openPlainPage, plainSiteUrl } from "./support/plain-page.ts";

const option = (value: string, label: string) =>
  `<label class="ui-choice">
    <input type="radio" name="answer" value="${value}" required> ${label}
  </label>`;

const answerForm = `<form class="ui-form" method="post" action="/send">
  <fieldset class="ui-field">
    <legend class="ui-field-label">Answer</legend>
    <div class="ui-choices">
      ${option("yes", "Coming")}${option("maybe", "Maybe")}${option("no", "Away")}
    </div>
  </fieldset>
  <button class="ui-button">Send</button>
</form>`;

const cancelDialog = `
  <button commandfor="p" command="show-modal">Open</button>
  <dialog class="ui-dialog" id="p" aria-labelledby="p-title">
    <h2 class="ui-dialog-title" id="p-title">Cancel film night?</h2>
    <form class="ui-form" method="dialog">
      <button class="ui-button">Keep it</button>
    </form>
  </dialog>`;

for (const { label, value } of [
  { label: "Coming", value: "yes" },
  { label: "Away", value: "no" },
]) {
  test(`a group with nothing picked shows one message and gets focus, and picking ${label} clears it for sending`, async ({
    page,
  }) => {
    const received: (string | null)[] = [];
    await page.route(`${plainSiteUrl}/send`, async (route) => {
      received.push(route.request().postData());
      await route.fulfill({ contentType: "text/html", body: "Received" });
    });
    await openPlainPage(page, answerForm);
    const group = page.getByRole("group", { name: "Answer" });
    const send = page.getByRole("button", { name: "Send" });
    const before = await group.innerText();
    const message = await page
      .getByLabel("Coming")
      .evaluate((input: HTMLInputElement) => input.validationMessage);
    expect(message).not.toBe("");

    await send.click();
    const timesShown = async () =>
      (await group.innerText()).split(message).length - 1;
    await expect.poll(timesShown).toBe(1);
    await expect(group.locator(":focus")).toHaveCount(1);

    await group.getByText(label).click();
    await expect(group).toHaveText(before, { useInnerText: true });
    const wrong = page.locator('[aria-invalid="true"]');
    await expect(wrong).toHaveCount(0);

    await send.click();
    await expect(page.getByText("Received")).toBeVisible();
    expect(received).toEqual([`answer=${value}`]);
  });
}

test("a pop-up is out of sight until opened, and again once closed", async ({
  page,
}) => {
  await openPlainPage(page, cancelDialog);
  const popUp = page.locator("#p");
  await expect(popUp).toBeHidden();

  await page.getByRole("button", { name: "Open" }).click();
  await expect(popUp).toBeVisible();

  await popUp.getByRole("button", { name: "Keep it" }).click();
  await expect(popUp).toBeHidden();
});
