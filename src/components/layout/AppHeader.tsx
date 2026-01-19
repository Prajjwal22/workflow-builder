import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="h-14 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-primary" />
          <div className="leading-tight">
            <div className="font-semibold">USTax Corp.</div>
            <div className="text-xs text-muted-foreground"> Admin Console</div>
          </div>
          {/* <Badge variant="secondary" className="rounded-lg ml-2">DEMO</Badge> */}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl">
            Help
          </Button>
          <Button size="sm" className="rounded-xl">
            Admin
          </Button>
        </div>
      </div>
    </header>
  );
}
