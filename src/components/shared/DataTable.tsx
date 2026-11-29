import type { ReactNode } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** Bordered table that scrolls sideways on its own when it is wider than a phone screen. */
export function DataTable({ head, rows, minWidth = 560 }: { head: string[]; rows: ReactNode[][]; minWidth?: number }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius)] border bg-card">
      <Table style={{ minWidth }}>
        <TableHeader>
          <TableRow className="bg-background hover:bg-background">
            {head.map((h) => <TableHead key={h} className="px-[18px] font-mono text-[.76rem] tracking-[.06em] text-muted-foreground uppercase">{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i}>
              {r.map((c, j) => <TableCell key={j} className={cn("px-[18px] py-3.5 align-top whitespace-normal", j === 0 && "font-bold")}>{c}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
