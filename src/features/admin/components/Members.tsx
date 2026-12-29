import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Table,
  TableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useModerate } from "../hooks/useAdmin";
import type { Dashboard, Action } from "../types";
export function Members({ members }: { members: Dashboard["members"] }) {
  const act = useModerate();
  const columns: ColumnDef<Dashboard["members"][number]>[] = [
    {
      header: "Member",
      cell: ({ row: { original: v } }) => (
        <>
          {v.name}
          <br />
          {v.id}
        </>
      ),
    },
    {
      header: "Review",
      cell: ({ row: { original: v } }) => (
        <div className="row">
          {[v.photo, v.proof].map(
            (url, i) =>
              url && (
                <a key={i} href={url} target="_blank" rel="noreferrer">
                  <img
                    alt={i ? "Selfie" : "Profile"}
                    className="size-16 object-cover"
                    src={url}
                  />
                </a>
              ),
          )}
          {v.verification}
        </div>
      ),
    },
    { header: "Plan", accessorKey: "plan" },
    { header: "Access until", accessorKey: "expires" },
    {
      header: "Manage",
      cell: ({ row: { original: v } }) => {
        const ops: Action["op"][] = [v.banned ? "Restore" : "Suspend"];
        if (v.proof) ops.push("Verify", "Reject");
        if (v.expires && new Date(v.expires) > new Date())
          ops.push("Expire membership");
        return ops.map((op) => (
          <Button
            variant="outline"
            disabled={act.isPending}
            key={op}
            onClick={() => act.mutate({ id: v.id, op })}
          >
            {op}
          </Button>
        ));
      },
    },
  ];
  const table = useReactTable({
    data: members,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((g) => (
          <TableRow key={g.id}>
            {g.headers.map((h) => (
              <TableHead key={h.id}>
                {flexRender(h.column.columnDef.header, h.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((r) => (
          <TableRow key={r.id}>
            {r.getVisibleCells().map((c) => (
              <TableCell key={c.id}>
                {flexRender(c.column.columnDef.cell, c.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
