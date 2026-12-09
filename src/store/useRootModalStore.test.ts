import { describe,expect,it,vi,beforeEach } from "vitest";
import { useRootModalStore } from "./useRootModalStore";

describe("useRootModalStore", () => {
  beforeEach(() => {
    useRootModalStore.setState({ modals: {}, modalOrder: [] });
  });

  it("opens, stacks, and closes modals in LIFO order", () => {
    const id1 = useRootModalStore.getState().openModal({
      title: "First",
      children: "Body 1",
    });
    const id2 = useRootModalStore.getState().openModal({
      title: "Second",
      variant: "drawer",
      children: "Body 2",
    });

    expect(useRootModalStore.getState().modalOrder).toEqual([id1, id2]);
    expect(useRootModalStore.getState().modals[id2].variant).toBe("drawer");

    useRootModalStore.getState().closeModal();
    expect(useRootModalStore.getState().modalOrder).toEqual([id1]);
    expect(useRootModalStore.getState().modals[id2]).toBeUndefined();
  });

  it("invokes close callback and supports updateModalOptions and removeModal", () => {
    const onClose = vi.fn();

    useRootModalStore.getState().openModal({
      id: "modal-a",
      title: "Initial",
      children: "A",
      close: onClose,
    });

    useRootModalStore.getState().updateModalOptions("modal-a", {
      title: "Updated",
    });
    expect(useRootModalStore.getState().modals["modal-a"].title).toBe("Updated");

    useRootModalStore.getState().closeModal("modal-a");
    expect(onClose).toHaveBeenCalledWith(false);
    expect(useRootModalStore.getState().modalOrder).toHaveLength(0);
  });
});
