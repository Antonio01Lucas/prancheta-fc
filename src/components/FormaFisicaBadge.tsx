import { Badge } from "@/components/ui/badge";

interface FormaFisicaBadgeProps {
  formaFisica: number;
}

export function FormaFisicaBadge({ formaFisica }: FormaFisicaBadgeProps) {
  let colorClass = "bg-green-500 hover:bg-green-600";
  
  if (formaFisica < 80) {
    colorClass = "bg-yellow-500 hover:bg-yellow-600";
  }
  if (formaFisica < 60) {
    colorClass = "bg-red-500 hover:bg-red-600";
  }

  return (
    <Badge className={`${colorClass} text-white`}>
      {formaFisica}%
    </Badge>
  );
}
