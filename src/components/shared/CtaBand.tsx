import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Band } from "./bits"

export function CtaBand({ quote, button, to }: { quote: string; button: string; to: string }) {
  return (
    <Band tone="harbour">
      <div className="wrap flex flex-wrap items-center justify-between gap-6">
        <p className="max-w-[30ch] font-display text-[clamp(1.3rem,2.6vw,1.8rem)] leading-[1.3] font-bold">{quote}</p>
        <Button asChild size="xl"><Link to={to}>{button}</Link></Button>
      </div>
    </Band>
  )
}
