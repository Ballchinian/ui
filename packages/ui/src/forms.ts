import { helpOlderBrowsers } from "./dialogs";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const sending = "data-sending";
const markedAsSending = new Set<Element>();
let errorCount = 0;

document.addEventListener("invalid", showBrowserError, { capture: true });
document.addEventListener("input", refreshErrors);
window.addEventListener("submit", stopSecondSend, { capture: true });
// On window, so that a site's own handler has already had the chance to cancel.
window.addEventListener("submit", markAsSending);
window.addEventListener("pageshow", clearSending);
focusServerError();
helpOlderBrowsers();

function showBrowserError(event: Event) {
  const control = event.target;
  if (!isControl(control) || !control.form?.matches(".ui-form")) return;
  const field = control.closest(".ui-field");
  if (!field) return;
  event.preventDefault();
  control.setAttribute("aria-invalid", "true");
  describeWithError(control, field).textContent = control.validationMessage;
  if (isFirstWrong(control, control.form)) control.focus();
}

function refreshErrors({ target }: Event) {
  if (!(target instanceof Element)) return;
  const field = target.closest(".ui-form .ui-field");
  const wrong = field ? wrongControls(field) : [];
  if (!field || wrong.length === 0) return;
  for (const control of wrong) {
    if (control.validity.valid) control.removeAttribute("aria-invalid");
  }
  const [stillWrong] = wrongControls(field);
  errorLine(field).textContent = stillWrong?.validationMessage ?? "";
}

function focusServerError() {
  const wrong = wrongControls(document, ".ui-form .ui-field ");
  for (const control of wrong) {
    const field = control.closest(".ui-field");
    if (field) describeWithError(control, field);
  }
  wrong[0]?.focus();
}

function stopSecondSend(event: SubmitEvent) {
  const form = event.target;
  if (!isHouseForm(form)) return;
  if (![form, ...form.elements].some((it) => it.hasAttribute(sending))) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

function markAsSending(event: SubmitEvent) {
  const { target: form, submitter, defaultPrevented } = event;
  if (defaultPrevented || !isHouseForm(form)) return;
  if (!leavesThePage(form, submitter)) return;
  const pressed = submitter ?? form;
  pressed.setAttribute(sending, "");
  markedAsSending.add(pressed);
}

function clearSending() {
  for (const element of markedAsSending) element.removeAttribute(sending);
  markedAsSending.clear();
}

function leavesThePage(form: HTMLFormElement, submitter: HTMLElement | null) {
  // Read as attributes, because a field named "method" or "target" hides the form's own property.
  const setting = (name: string) =>
    submitter?.getAttribute(`form${name}`) ?? form.getAttribute(name) ?? "";
  const isDialog = setting("method").toLowerCase() === "dialog";
  const target = setting("target").toLowerCase();
  return !isDialog && ["", "_self", "_parent", "_top"].includes(target);
}

function describeWithError(control: Control, field: Element) {
  const error = errorLine(field);
  error.id ||= `ui-error-${++errorCount}`;
  const ids = control.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
  const described = new Set([...ids, error.id]);
  control.setAttribute("aria-describedby", [...described].join(" ").trim());
  return error;
}

function errorLine(field: Element) {
  const existing = field.querySelector(".ui-field-error");
  if (existing) return existing;
  const error = document.createElement("span");
  error.className = "ui-field-error";
  field.append(error);
  return error;
}

function wrongControls(root: ParentNode, within = "") {
  const wrong = root.querySelectorAll(`${within}[aria-invalid="true"]`);
  return [...wrong].filter(isControl);
}

function isFirstWrong(control: Control, form: HTMLFormElement) {
  const controls = [...form.elements].filter(isControl);
  return controls.find(({ validity }) => !validity.valid) === control;
}

function isHouseForm(target: EventTarget | null): target is HTMLFormElement {
  return target instanceof HTMLFormElement && target.matches(".ui-form");
}

function isControl(target: EventTarget | null): target is Control {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  );
}
