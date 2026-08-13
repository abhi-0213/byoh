import Link from "next/link";
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { formatDateTime } from "@/lib/format";

export type ActivityItem = {
  id: string;
  quotationId: string;
  at: Date;
  text: string;
};

export function RecentActivity({ items }: { items: ActivityItem[] }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-sm font-semibold">Recent activity</h2>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No activity yet"
            description="Payments and status changes will show up here."
          />
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/quotations/${item.quotationId}`}
                  className="flex items-center justify-between gap-4 py-3 -mx-2 px-2 rounded-lg hover:bg-muted/40"
                >
                  <p className="min-w-0 truncate text-sm">{item.text}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDateTime(item.at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
