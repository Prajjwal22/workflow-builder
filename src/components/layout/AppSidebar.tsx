import { NavLink } from "react-router-dom";

const nav = [
  { label: "IR Config", to: "/ir-config" },
  { label: "Event Config", to: "/event-config" },
  { label: "Input Config", to: "/input-config" },
];

export default function AppSidebar() {
  return (
    <aside className="w-64 border-r min-h-[calc(100vh-56px)] bg-background">
      <div className="p-4 space-y-2">
        <div className="text-xs font-medium text-muted-foreground px-2 py-1">Modules</div>

        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              [
                "block rounded-xl px-3 py-2 text-sm transition",
                isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted",
              ].join(" ")
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
