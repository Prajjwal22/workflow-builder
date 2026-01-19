import { useState } from "react";
import { Button } from "@/components/ui/button";
import RunnerPage from "./poc/ui/RunnerPage";
import BuilderPage from "./poc/ui/BuilderPage";

export default function App() {
  const [view, setView] = useState<"runner" | "builder">("builder");

  return (
    <div className="min-h-screen">
      <div className="border-b p-4 flex items-center gap-2">
        <Button
          variant={view === "builder" ? "default" : "outline"}
          onClick={() => setView("builder")}
        >
          Builder
        </Button>

        <Button
          variant={view === "runner" ? "default" : "outline"}
          onClick={() => setView("runner")}
        >
          Runner
        </Button>
      </div>

      {view === "builder" ? <BuilderPage /> : <RunnerPage />}
    </div>
  );
}
