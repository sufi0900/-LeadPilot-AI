import { Bot, CalendarCheck2, Database, Gauge, MessageSquareText, Workflow } from "lucide-react";

export function ArchitectureDiagram() {
  const nodes = [
    { icon: <MessageSquareText size={19} />, title: "Website / channel", text: "Visitor inquiry" },
    { icon: <Bot size={19} />, title: "Agent controller", text: "Intent + tool choice" },
    { icon: <Gauge size={19} />, title: "Rule engine", text: "Validation + score" },
    { icon: <Database size={19} />, title: "CRM store", text: "Leads + history" },
    { icon: <CalendarCheck2 size={19} />, title: "Scheduler", text: "Slots + confirmation" },
    { icon: <Workflow size={19} />, title: "n8n webhook", text: "External automation" },
  ];
  return (
    <div className="architecture-map">
      {nodes.map((node, index) => (
        <div className="architecture-node-wrap" key={node.title}>
          <div className="architecture-node"><span>{node.icon}</span><div><b>{node.title}</b><small>{node.text}</small></div></div>
          {index < nodes.length - 1 && <i aria-hidden="true">→</i>}
        </div>
      ))}
    </div>
  );
}
