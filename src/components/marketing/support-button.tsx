import { toast } from "sonner"
import { RiTrophyLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { EXTERNAL_LINK_PROPS } from "@/components/marketing/links"

export interface SupportButtonProps extends Pick<
  React.ComponentProps<typeof Button>,
  "variant" | "size"
> {
  /** Stripe Checkout link. Empty string = not configured yet. */
  checkoutUrl: string
  label?: string
  className?: string
}

/**
 * Optional support link for the open-source product.
 *
 * Once Aayaann pastes a Stripe Checkout link it becomes a real outbound link;
 * until then it stays clickable and explains itself with a toast instead of
 * silently doing nothing (the button provides clear feedback).
 */
export function SupportButton({
  checkoutUrl,
  label = "Support Convoke",
  variant = "default",
  size = "lg",
  className,
}: SupportButtonProps) {
  const content = (
    <>
      <RiTrophyLine aria-hidden />
      {label}
    </>
  )

  if (checkoutUrl) {
    return (
      <Button
        variant={variant}
        size={size}
        className={className}
        nativeButton={false}
        render={<a href={checkoutUrl} {...EXTERNAL_LINK_PROPS} />}
      >
        {content}
      </Button>
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() =>
        toast("The checkout link isn't live yet", {
          description:
            "Aayaann hasn't pasted the Stripe link. Try again after the judging call — the offer stands.",
        })
      }
    >
      {content}
    </Button>
  )
}
