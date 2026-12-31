import { expect, type Locator, type Page, test } from "@playwright/test";
import { openPlainPage, plainSiteUrl } from "./support/plain-page.ts";

const emptyError = '<span class="ui-field-error"></span>';
const emptyTopic =
  '<select required><option value="">Pick</option><option>Work</option></select>';
const press = { force: true, noWaitAfter: true };
const sending = "data-sending";

function field(name: string, control: string, error = emptyError) {
  const attributes = `class="ui-field-control" id="${name}" name="${name}"`;
  return `<div class="ui-field">
    <label class="ui-field-label" for="${name}">${name}</label>
    ${control.replace(" ", ` ${attributes} `)}${error}</div>`;
}

const form = (...content: string[]) =>
  `<form class="ui-form" id="form" method="post" action="/send">
    ${content.join("")}<button name="intent" value="send">Send</button></form>`;

async function serve(page: Page, { status = 200, wait = Promise.resolve() }) {
  const received: URLSearchParams[] = [];
  await page.route(`${plainSiteUrl}/send`, async (route) => {
    received.push(new URLSearchParams(route.request().postData() ?? ""));
    await wait;
    const body = status === 204 ? "" : "Received";
    await route.fulfill({ status, contentType: "text/html", body });
  });
  return received;
}

const buttonOf = (page: Page) => page.getByRole("button", { name: "Send" });

const fieldOf = (page: Page, control: Locator) =>
  page.locator(".ui-field", { has: control });

async function messageOf(control: Locator) {
  const message = await control.evaluate(
    (element: HTMLInputElement) => element.validationMessage,
  );
  expect(message).not.toBe("");
  return message;
}

async function expectRight(page: Page, name: string) {
  const control = page.getByLabel(name);
  await expect(control).not.toHaveAttribute("aria-invalid", "true");
  await expect(fieldOf(page, control)).toHaveText(name, { useInnerText: true });
}

async function pressAt(page: Page, control: Locator) {
  const box = await control.boundingBox();
  if (!box) throw new Error("The control is not on the page");
  const { x, y, width, height } = box;
  return () => page.mouse.click(x + width / 2, y + height / 2);
}

const recordInvalidEvents = (control: Locator) =>
  control.evaluateHandle((element) => {
    const events: Event[] = [];
    element.addEventListener("invalid", (event) => events.push(event));
    return events;
  });

test("each wrong field shows its message, not a pop-up", async ({ page }) => {
  const fields = [
    field("Email", '<input type="email" value="ada">'),
    field("Message", "<textarea required></textarea>", ""),
    field("Topic", emptyTopic),
    field("Terms", '<input type="checkbox" required>', ""),
  ];
  await openPlainPage(page, form(...fields));
  const invalidEvents = await recordInvalidEvents(page.getByLabel("Email"));
  await buttonOf(page).click();

  for (const name of ["Email", "Message", "Topic", "Terms"]) {
    const control = page.getByLabel(name);
    const error = fieldOf(page, control).locator(".ui-field-error");
    await expect(error).toHaveText(await messageOf(control));
  }
  const popUps = await invalidEvents.evaluate((events) => {
    const isOff = document.querySelector("form")?.noValidate;
    return events.filter((event) => !event.defaultPrevented && !isOff).length;
  });
  expect(popUps).toBe(0);
});

test("a wrong field is announced with hint and message", async ({ page }) => {
  const hint = "We only use it to reply.";
  const email = `<div class="ui-field">
    <label class="ui-field-label" for="email">Email</label>
    <span class="ui-field-description" id="email-hint">${hint}</span>
    <input class="ui-field-control" id="email" required aria-describedby="email-hint">
  </div>`;
  const terms = field("Terms", '<input type="checkbox" required>', "");
  await openPlainPage(page, form(email, terms));
  await buttonOf(page).click();

  for (const name of ["Email", "Terms"]) {
    const control = page.getByLabel(name);
    const message = await messageOf(control);
    await expect(control).toHaveAttribute("aria-invalid", "true");
    await expect(control).toHaveAccessibleDescription(new RegExp(message));
  }
  const control = page.getByLabel("Email");
  await expect(control).toHaveAccessibleDescription(new RegExp(hint));
});

test("focus moves to the first wrong field", async ({ page }) => {
  const name = field("Name", '<input value="Ada" required>');
  const message = field("Message", "<textarea required></textarea>");
  await openPlainPage(page, form(name, field("Topic", emptyTopic), message));
  await buttonOf(page).click();
  await expect(page.getByLabel("Topic")).toBeFocused();

  await page.getByLabel("Topic").selectOption("Work");
  await buttonOf(page).click();
  await expect(page.getByLabel("Message")).toBeFocused();
});

test("an error goes while the person is in the field", async ({ page }) => {
  await serve(page, {});
  const terms = field("Terms", '<input type="checkbox" required>');
  const address = field("Email", '<input type="email" required>');
  await openPlainPage(page, form(address, terms));
  const email = page.getByLabel("Email");
  await buttonOf(page).click();

  await email.pressSequentially("ada");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await email.pressSequentially("@example.com");
  await expectRight(page, "Email");
  await expect(email).toBeFocused();
  const checkbox = page.getByLabel("Terms");
  await expect(checkbox).toHaveAttribute("aria-invalid", "true");

  await checkbox.check();
  await expectRight(page, "Terms");
  await buttonOf(page).click();
  await expect(page.getByText("Received")).toBeVisible();
});

test("a server's error gets focus, stays and can be sent", async ({ page }) => {
  await serve(page, {});
  const taken = '<span class="ui-field-error">Already taken.</span>';
  const answer = '<input value="ada" aria-invalid="true">';
  const fields = [
    field("Name", '<input value="Ada" required>'),
    field("Email", answer, taken),
    field("Nickname", answer, taken),
  ];
  await openPlainPage(page, form(...fields));
  const email = page.getByLabel("Email");
  await expect(email).toBeFocused();
  await expect(fieldOf(page, email)).toContainText("Already taken.");
  await expect(email).toHaveAttribute("aria-invalid", "true");

  await buttonOf(page).click();
  await expect(page.getByText("Received")).toBeVisible();
});

test("a form is sent once, with the pressed button", async ({ page }) => {
  const { promise: wait, resolve: answer } = Promise.withResolvers<void>();
  const received = await serve(page, { wait });
  const publish =
    '<button form="form" name="intent" value="publish">Publish</button>';
  await openPlainPage(page, form(field("Name", "<input >")) + publish);
  const button = page.getByRole("button", { name: "Publish" });
  // Locators wait for the page to change, so these presses use the mouse and keyboard.
  const pressButton = await pressAt(page, button);
  const pressName = await pressAt(page, page.getByLabel("Name"));
  await page.evaluate((name) => {
    window.addEventListener("submit", () => {
      const marked = [...document.querySelectorAll(`[${name}]`)];
      const texts = marked.map(({ textContent }) => textContent);
      sessionStorage.setItem("marked", texts.join());
    });
  }, sending);

  await pressButton();
  await expect.poll(() => received.length).toBe(1);
  await pressButton();
  await pressName();
  await page.keyboard.press("Enter");
  answer();

  await expect(page.getByText("Received")).toBeVisible();
  expect(received.map((data) => data.getAll("intent"))).toEqual([["publish"]]);
  const marked = () => sessionStorage.getItem("marked");
  expect(await page.evaluate(marked)).toBe("Publish");
});

test("a form the site sends itself is never marked", async ({ page }) => {
  await openPlainPage(page, form());
  const calls = await page.evaluateHandle(() => {
    const events: Event[] = [];
    document.addEventListener("submit", (event) => {
      event.preventDefault();
      events.push(event);
    });
    return events;
  });

  for (const count of [1, 2]) {
    await buttonOf(page).click(press);
    await expect.poll(() => calls.evaluate(({ length }) => length)).toBe(count);
    await expect(buttonOf(page)).not.toHaveAttribute(sending);
  }
});

test("a site's handler waits while its button is marked", async ({ page }) => {
  await openPlainPage(page, form(field("Name", "<input >")));
  const button = buttonOf(page);
  const calls = await button.evaluateHandle((element: HTMLButtonElement) => {
    const events: Event[] = [];
    element.form?.addEventListener("submit", (event) => {
      event.preventDefault();
      element.setAttribute("data-sending", "");
      events.push(event);
    });
    return events;
  });
  const count = () => calls.evaluate((events) => events.length);

  await button.click(press);
  await button.click(press);
  await page.getByLabel("Name").press("Enter", { noWaitAfter: true });
  expect(await count()).toBe(1);

  await button.evaluate((element) => element.removeAttribute("data-sending"));
  await button.click(press);
  await expect.poll(count).toBe(2);
});

// Playwright turns off the back/forward cache, so its events are sent by hand.
test("the back button leaves the form usable again", async ({ page }) => {
  const received = await serve(page, { status: 204 });
  await openPlainPage(page, form());
  await buttonOf(page).click(press);
  await expect(buttonOf(page)).toHaveAttribute(sending);
  await expect.poll(() => received.length).toBe(1);

  await page.evaluate(() => {
    for (const name of ["pagehide", "pageshow"]) {
      window.dispatchEvent(new PageTransitionEvent(name, { persisted: true }));
    }
  });
  await expect(buttonOf(page)).not.toHaveAttribute(sending);
  await buttonOf(page).click(press);
  await expect.poll(() => received.length).toBe(2);
});

for (const [owner, method, button] of [
  ["form", "dialog", "<button>Send</button>"],
  ["button", "post", '<button formmethod="dialog">Send</button>'],
]) {
  test(`a ${owner} that closes a dialog works each time`, async ({ page }) => {
    const content = `<form class="ui-form" method="${method}">${button}</form>`;
    await openPlainPage(page, `<dialog>${content}</dialog>`);
    const dialog = page.locator("dialog");

    for (const _visit of ["first", "second"]) {
      await dialog.evaluate((it: HTMLDialogElement) => it.showModal());
      await expect(buttonOf(page)).not.toHaveAttribute(sending);
      await buttonOf(page).click(press);
      await expect(dialog).toBeHidden();
    }
  });
}

test("a form that answers in a frame stays usable", async ({ page }) => {
  const received = await serve(page, {});
  const frame = '<iframe name="side" title="Answer"></iframe>';
  const button = '<button form="form" formtarget="side">Show</button>';
  await openPlainPage(page, form() + button + frame);
  const show = page.getByRole("button", { name: "Show" });

  for (const count of [1, 2]) {
    await show.click(press);
    await expect.poll(() => received.length).toBe(count);
    await expect(show).not.toHaveAttribute(sending);
  }
});

test("a control without a field keeps its pop-up", async ({ page }) => {
  await openPlainPage(page, form('<input aria-label="Code" required>'));
  const code = page.getByLabel("Code");
  const invalidEvents = await recordInvalidEvents(code);
  await buttonOf(page).click();

  await expect(code).toBeFocused();
  await expect(code).not.toHaveAttribute("aria-invalid");
  const prevented = await invalidEvents.evaluate((events) =>
    events.map((event) => event.defaultPrevented),
  );
  expect(prevented).toContain(false);
});

test("only ui-form forms are helped, even if added later", async ({ page }) => {
  await openPlainPage(page, "<main></main>");
  const name = page.getByLabel("Name");
  const added = form(field("Name", "<input required>"));
  const show = (html: string) =>
    page.locator("main").evaluate((element, content) => {
      element.innerHTML = content;
    }, html);

  await show(added);
  await buttonOf(page).click();
  await expect(name).toHaveAttribute("aria-invalid", "true");

  await show(added.replace("ui-form", "other"));
  await buttonOf(page).click();
  await expect(name).toBeFocused();
  await expect(name).not.toHaveAttribute("aria-invalid");
  await expect(page.locator(".ui-field-error")).toBeEmpty();
});
