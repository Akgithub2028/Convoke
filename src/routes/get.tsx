import { createFileRoute, redirect } from "@tanstack/react-router"

/** `/get` — direct visitors to the product. */
export const Route = createFileRoute("/get")({
  beforeLoad: () => {
    throw redirect({ to: "/" })
  },
})
