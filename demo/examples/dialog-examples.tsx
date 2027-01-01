import { Button, ButtonRow, Dialog } from "@ethannewiss/ui-react";
import { useState } from "react";

export function DialogExample() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button variant="danger" onPress={() => setIsOpen(true)}>
        Cancel film night
      </Button>
      <Dialog isOpen={isOpen} title="Cancel film night?" onClose={close}>
        <div>Everyone who said yes will be told.</div>
        <ButtonRow>
          <Button variant="danger" onPress={close}>
            Cancel it
          </Button>
          <Button variant="secondary" onPress={close}>
            Keep it
          </Button>
        </ButtonRow>
      </Dialog>
    </>
  );
}
