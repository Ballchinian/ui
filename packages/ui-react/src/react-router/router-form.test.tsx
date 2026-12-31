import {
  type FormErrors,
  Select,
  SubmitButton,
  TextField,
} from "@ethannewiss/ui-react";
import { RouterForm } from "@ethannewiss/ui-react/react-router";
import { createContext, useContext } from "react";
import {
  type ActionFunction,
  createMemoryRouter,
  Outlet,
  type RouteObject,
  RouterProvider,
} from "react-router";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

const save = page.getByRole("button", { name: "Save" });
const email = page.getByRole("textbox", { name: /Email/ });

function appAt(path: string, routes: RouteObject[]) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return <RouterProvider router={router} />;
}

function serverAction(
  receive: (method: string, fields: object) => void,
  finished?: Promise<void>,
): ActionFunction {
  return async ({ request }) => {
    const fields = Object.fromEntries(await request.formData());
    receive(request.method, fields);
    await finished;
    return null;
  };
}

const emailForm = (
  <RouterForm>
    <TextField label="Email" name="email" defaultValue="a@b.com" />
    <SubmitButton name="intent" value="save">
      Save
    </SubmitButton>
  </RouterForm>
);

test("a RouterForm posts its fields and the button used to the action of its own route", async () => {
  const layout = vi.fn();
  const index = vi.fn();
  const layoutPage = (
    <>
      <RouterForm>
        <TextField label="Search" name="q" defaultValue="cats" />
        <SubmitButton>Find</SubmitButton>
      </RouterForm>
      <Outlet />
    </>
  );
  await render(
    appAt("/", [
      {
        path: "/",
        element: layoutPage,
        action: serverAction(layout),
        children: [
          { index: true, element: emailForm, action: serverAction(index) },
        ],
      },
    ]),
  );

  await save.click();
  await expect.poll(() => index.mock.calls).toHaveLength(1);
  expect(index).toHaveBeenCalledWith("POST", {
    email: "a@b.com",
    intent: "save",
  });
  expect(layout).not.toHaveBeenCalled();

  await page.getByRole("button", { name: "Find" }).click();
  await expect.poll(() => layout.mock.calls).toHaveLength(1);
  expect(layout).toHaveBeenCalledWith("POST", { q: "cats" });
  expect(index).toHaveBeenCalledTimes(1);
});

test("a RouterForm given an action posts there instead of to its own route", async () => {
  const own = vi.fn();
  const other = vi.fn();
  const form = (
    <RouterForm action="/subscribe">
      <TextField label="Email" name="email" defaultValue="a@b.com" />
      <SubmitButton>Save</SubmitButton>
    </RouterForm>
  );
  await render(
    appAt("/", [
      { path: "/", element: form, action: serverAction(own) },
      { path: "/subscribe", element: form, action: serverAction(other) },
    ]),
  );

  await save.click();
  await expect.poll(() => other.mock.calls).toHaveLength(1);
  expect(other).toHaveBeenCalledWith("POST", { email: "a@b.com" });
  expect(own).not.toHaveBeenCalled();
});

test("a RouterForm sends empty required fields for the server to check", async () => {
  const receive = vi.fn();
  const form = (
    <RouterForm>
      <TextField label="Email" name="email" isRequired />
      <Select
        label="Size"
        name="size"
        options={[{ id: "s", label: "Small" }]}
        isRequired
      />
      <SubmitButton>Save</SubmitButton>
    </RouterForm>
  );
  await render(
    appAt("/", [{ path: "/", element: form, action: serverAction(receive) }]),
  );

  await save.click();
  await expect.poll(() => receive.mock.calls).toHaveLength(1);
  expect(receive.mock.lastCall?.[1]).toMatchObject({ email: "" });
});

test("pressing the button twice quickly sends once, and it can be sent again afterwards", async () => {
  const receive = vi.fn();
  const { promise, resolve } = Promise.withResolvers<void>();
  const action = serverAction(receive, promise);
  await render(appAt("/", [{ path: "/", element: emailForm, action }]));

  await userEvent.dblClick(save);
  await expect.element(save).toHaveAttribute("data-sending");
  await userEvent.keyboard("{Enter}");
  resolve();
  await expect.element(save).not.toHaveAttribute("data-sending");
  expect(receive).toHaveBeenCalledTimes(1);

  await save.click();
  await expect.poll(() => receive.mock.calls).toHaveLength(2);
});

test("while one RouterForm is sending, another on the page is not busy and can send too", async () => {
  const receive = vi.fn();
  const { promise, resolve } = Promise.withResolvers<void>();
  const element = (
    <>
      {emailForm}
      <RouterForm>
        <TextField label="Phone" name="phone" defaultValue="0123" />
        <SubmitButton>Call me</SubmitButton>
      </RouterForm>
    </>
  );
  const action = serverAction(receive, promise);
  await render(appAt("/", [{ path: "/", element, action }]));
  const call = page.getByRole("button", { name: "Call me" });

  await save.click();
  await expect.element(save).toHaveAttribute("data-sending");
  await expect.element(call).not.toHaveAttribute("data-sending");

  await call.click();
  await expect.element(call).toHaveAttribute("data-sending");
  expect(receive).toHaveBeenCalledTimes(2);
  expect(receive).toHaveBeenLastCalledWith("POST", { phone: "0123" });

  resolve();
  await expect.element(save).not.toHaveAttribute("data-sending");
  await expect.element(call).not.toHaveAttribute("data-sending");
});

test("onSend sees the fields and button before they go, and its changes are what is sent", async () => {
  const receive = vi.fn();
  const seen = vi.fn();
  const onSend = (fields: FormData) => {
    seen(Object.fromEntries(fields), receive.mock.calls.length);
    fields.set("email", "changed@b.com");
    fields.append("zone", "Europe/London");
    fields.delete("draft");
  };
  const element = (
    <RouterForm onSend={onSend}>
      <TextField label="Email" name="email" defaultValue="a@b.com" />
      <TextField label="Draft" name="draft" defaultValue="old" />
      <SubmitButton name="intent" value="save">
        Save
      </SubmitButton>
    </RouterForm>
  );
  const action = serverAction(receive);
  await render(appAt("/", [{ path: "/", element, action }]));

  await save.click();
  await expect.poll(() => receive.mock.calls).toHaveLength(1);
  expect(seen).toHaveBeenCalledExactlyOnceWith(
    { email: "a@b.com", draft: "old", intent: "save" },
    0,
  );
  expect(receive).toHaveBeenCalledWith("POST", {
    email: "changed@b.com",
    zone: "Europe/London",
    intent: "save",
  });
});

const ServerErrors = createContext<FormErrors | undefined>(undefined);

function EmailPage() {
  return (
    <RouterForm errors={useContext(ServerErrors)}>
      <TextField label="Email" name="email" />
      <SubmitButton>Save</SubmitButton>
    </RouterForm>
  );
}

test("errors arriving on a RouterForm show, take focus and do not stop it being sent again", async () => {
  const receive = vi.fn();
  const app = appAt("/", [
    { path: "/", element: <EmailPage />, action: serverAction(receive) },
  ]);
  const errors = { form: "Not saved", fields: { email: ["Already used"] } };
  const { rerender } = await render(
    <ServerErrors value={{}}>{app}</ServerErrors>,
  );
  await expect.element(email).toBeVisible();

  await rerender(<ServerErrors value={errors}>{app}</ServerErrors>);
  await expect.element(page.getByRole("alert")).toHaveTextContent("Not saved");
  await expect.element(email).toHaveAccessibleDescription(/Already used/);
  await expect.element(email).toHaveFocus();

  await save.click();
  await expect.poll(() => receive.mock.calls).toHaveLength(1);
});
