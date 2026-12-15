import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Complaint } from '@/lib/types'
import { SeverityIndicator, StatusBadge } from './primitives'

export function ComplaintsTable({ complaints, showReporter = false }: { complaints: Complaint[]; showReporter?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>ID</TableHead>
            <TableHead>Issue</TableHead>
            <TableHead className="hidden md:table-cell">Park</TableHead>
            <TableHead>Severity</TableHead>
            <TableHead>Status</TableHead>
            {showReporter && <TableHead className="hidden lg:table-cell">Reporter</TableHead>}
            <TableHead className="hidden sm:table-cell">Date</TableHead>
            <TableHead className="hidden xl:table-cell">Description</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {complaints.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{c.id}</TableCell>
              <TableCell className="max-w-64 truncate font-medium">{c.title}</TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">{c.parkName}</TableCell>
              <TableCell>
                <SeverityIndicator severity={c.severity} />
              </TableCell>
              <TableCell>
                <StatusBadge status={c.status} />
              </TableCell>
              {showReporter && <TableCell className="hidden text-muted-foreground lg:table-cell">{c.reporter}</TableCell>}
              <TableCell className="hidden font-mono text-xs text-muted-foreground sm:table-cell">{c.createdAt}</TableCell>
              <TableCell className="hidden max-w-72 truncate text-sm text-muted-foreground xl:table-cell">
                {c.description || 'No description provided'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
