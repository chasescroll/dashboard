import { describe,expect,it,vi } from "vitest";
import { act,fireEvent,screen } from "@testing-library/react";
import { Form,Formik } from "formik";
import { renderWithProviders } from "@/test/renderWithProviders";
import { CustomInput } from "./index";

describe("CustomInput", () => {
  it("works standalone with value and onValueChange", () => {
    const handleChange = vi.fn();
    renderWithProviders(
      <CustomInput
        label="Event Title"
        placeholder="Enter title"
        value="Launch Party"
        onValueChange={handleChange}
      />
    );

    const input = screen.getByPlaceholderText("Enter title") as HTMLInputElement;
    expect(input.value).toBe("Launch Party");

    fireEvent.change(input, { target: { value: "Summer Gala" } });
    expect(handleChange).toHaveBeenCalledWith("Summer Gala");
  });

  it("binds automatically inside Formik", () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <Formik initialValues={{ title: "Initial" }} onSubmit={onSubmit}>
        <Form>
          <CustomInput name="title" label="Title" placeholder="Formik title" />
        </Form>
      </Formik>
    );

    const input = screen.getByPlaceholderText("Formik title") as HTMLInputElement;
    expect(input.value).toBe("Initial");
    act(() => {
      fireEvent.change(input, { target: { value: "Updated" } });
    });
    expect(input.value).toBe("Updated");
  });
});
