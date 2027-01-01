// Browsers from before the end of 2025 ignore a button's command, so the pop-up would never open.
export function helpOlderBrowsers() {
  if ("commandForElement" in HTMLButtonElement.prototype) return;
  // On window, so that a site's own handler has already had the chance to cancel.
  window.addEventListener("click", runCommand);
}

function runCommand({ target, defaultPrevented }: MouseEvent) {
  if (defaultPrevented || !(target instanceof Element)) return;
  const button = target.closest("button[commandfor]:enabled");
  const id = button?.getAttribute("commandfor") ?? "";
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return;
  if (!dialog.matches(".ui-dialog")) return;
  const command = button?.getAttribute("command");
  if (command === "show-modal" && !dialog.open) dialog.showModal();
  if (command === "close") dialog.close();
}
