import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./button";

describe("Button", () => {
    it("renders children", () => {
        render(<Button>Save</Button>);
        expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
    });

    it("calls onClick", async () => {
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Click</Button>);
        await userEvent.click(screen.getByRole("button"));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("is disabled when disabled prop is set", () => {
        render(<Button disabled>Nope</Button>);
        expect(screen.getByRole("button")).toBeDisabled();
    });
});