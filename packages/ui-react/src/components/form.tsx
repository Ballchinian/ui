import {
  createContext,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from "react";
import {
  Form as AriaForm,
  type FormProps as AriaFormProps,
} from "react-aria-components";
import { Button, type ButtonProps } from "./button";
import { type FieldErrors, FieldErrorsContext } from "./field";

export type FormErrors = {
  /** Shown above the fields. */
  form?: string;
  /** Messages for each field, by its `name`. */
  fields?: FieldErrors;
};

export type FormProps = Omit<
  AriaFormProps,
  "className" | "children" | "validationErrors"
> & {
  children: ReactNode;
  errors?: FormErrors | undefined;
  /** While true, the form can't be sent again. */
  isPending?: boolean;
};

// A group of radios has one tab stop, which is the picked one if there is one.
const tabStop = 'input:enabled:not([tabindex="-1"])';
const PendingContext = createContext(false);

export function Form(props: FormProps) {
  const { children, errors, isPending = false, onSubmit, ...formProps } = props;
  const form = useFocusOnError(errors);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending) event.preventDefault();
    else onSubmit?.(event);
  }

  return (
    <AriaForm
      {...formProps}
      className="ui-form"
      ref={form}
      onClickCapture={focusClickedButton}
      onMouseDownCapture={holdFocusWhilePressing}
      onSubmit={handleSubmit}
    >
      <FormError>{errors?.form}</FormError>
      <FieldErrorsContext value={errors?.fields ?? {}}>
        <PendingContext value={isPending}>{children}</PendingContext>
      </FieldErrorsContext>
    </AriaForm>
  );
}

/** Shows when its `Form` is sending, which a plain `Button` doesn't. */
export function SubmitButton(props: Omit<ButtonProps, "type">) {
  const isPending = useContext(PendingContext);
  return (
    <Button {...props} type="submit" data-sending={isPending || undefined} />
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return children ? (
    <p className="ui-form-error" role="alert">
      {children}
    </p>
  ) : null;
}

// Leaving a field shows or hides its error. During a press, that moves the button away from the mouse.
function holdFocusWhilePressing(event: MouseEvent) {
  if (findButton(event)) event.preventDefault();
}

function focusClickedButton(event: MouseEvent) {
  findButton(event)?.focus({ focusVisible: false, preventScroll: true });
}

function findButton({ target }: MouseEvent) {
  return target instanceof Element ? target.closest("button") : null;
}

function useFocusOnError(errors: FormErrors | undefined) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!errors?.fields) return;
    const wrong = form.current?.querySelector<HTMLElement>(
      "[aria-invalid=true]",
    );
    const isGroup = wrong?.role === "radiogroup";
    const control = isGroup
      ? wrong?.querySelector<HTMLElement>(tabStop)
      : wrong;
    control?.focus();
  }, [errors]);
  return form;
}
