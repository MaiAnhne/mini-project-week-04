import type { LucideIcon } from "lucide-react";
export default function SummaryCard({
  label,
  value,
  icon: Icon,
  note,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  note: string;
  tone: string;
}) {
  return (
    <section className={"card metric " + tone}>
      <div>
        <h2>{label}</h2>
        <strong>{value}</strong>
        <p>{note}</p>
      </div>
      <span>
        <Icon size={23} strokeWidth={1.8} />
      </span>
    </section>
  );
}
