import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import IrQuestionsPage from "./pages/IrConfig/IrQuestionsPage";
import EventConfigPage from "./pages/EventConfig/EventConfigPage";
import InputConfigPage from "./pages/InputConfig/InputConfigPage";
import RunnerPage from "./poc/ui/RunnerPage";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border p-6">
      <div className="text-xl font-semibold">{title}</div>
      <div className="text-sm text-muted-foreground mt-1">Coming soon (POC)</div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<RunnerPage />} />
          <Route path="/ir-config" element={<IrQuestionsPage />} />
          <Route path="/event-config" element={<EventConfigPage />} />
          <Route path="/input-config" element={<InputConfigPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
