import { toast } from "sonner"
import { RiTrophyLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { EXTERNAL_LINK_PROPS } from "@/components/marketing/links"

export interface SupportButtonProps {
  /** Stripe Checkout link. Empty string = not configured yet. */
  checkoutUrl: string
  className?: string
}

/**
 * The joke CTA. Once Aayaann pastes a Stripe Checkout link it becomes a real
 * outbound link; until then it stays clickable and explains itself instead of
 * silently doing nothing (the button provides clear feedback).
 */
export function SupportButton({
  checkoutUrl,
  className,
}: SupportButtonProps) {
  const label = (
    <>
      <RiTrophyLine aria-hidden />
      Support Convoke (optional support)
    </>
  )

  if (checkoutUrl) {
    return (
      <Button
        variant="ghost"
        size="lg"
        className={className}
        render={<a href={checkoutUrl} {...EXTERNAL_LINK_PROPS} />}
      >
        {label}
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="lg"
      className={className}
      onClick={() =>
        toast("Aayaann hasn't pasted his Stripe link yet", {
          description: "Check back after the judging call.",
        })
      }
    >
      {label}
    </Button>
  )
}
