import { EXCLUSIVITY_LEVELS, type ExclusivityLevel } from "@shared/exclusivity";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface ExclusivityBadgeProps {
  level: ExclusivityLevel;
  compatibility?: number;
  showFeatures?: boolean;
}

export function ExclusivityBadge({
  level,
  compatibility,
  showFeatures = false,
}: ExclusivityBadgeProps) {
  const levelData = EXCLUSIVITY_LEVELS[level];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          className={`${levelData.color} border-current/30 gap-1.5 cursor-help`}
          variant="outline"
        >
          <span>{levelData.icon}</span>
          <span className="text-xs font-medium">{levelData.name}</span>
          {compatibility !== undefined && (
            <span className="text-xs opacity-75">{compatibility}%</span>
          )}
        </Badge>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        <div className="space-y-2">
          <p className="font-semibold">{levelData.name}</p>
          <p className="text-xs opacity-90">
            Compatibilidade mínima: {levelData.minCompatibility}%
          </p>
          {showFeatures && levelData.features.length > 0 && (
            <div className="pt-2 border-t border-white/20">
              <p className="text-xs font-medium mb-1">Recursos:</p>
              <ul className="text-xs space-y-0.5">
                {levelData.features.map((feature, idx) => (
                  <li key={idx}>✓ {feature}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

interface ExclusivityProgressProps {
  compatibility: number;
  showNextMilestone?: boolean;
}

export function ExclusivityProgress({
  compatibility,
  showNextMilestone = true,
}: ExclusivityProgressProps) {
  const milestones = [
    { value: 50, label: "💬 Chat" },
    { value: 70, label: "🎵 Áudio" },
    { value: 85, label: "📞 Chamadas" },
    { value: 90, label: "🤫 Privado" },
    { value: 95, label: "✨ Convergência" },
  ];

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-foreground">Progresso de Exclusividade</span>
          <span className="text-lime-400 font-semibold">{compatibility}%</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-500"
            style={{ width: `${Math.min(compatibility, 100)}%` }}
          />
        </div>
      </div>

      {showNextMilestone && (
        <div className="grid grid-cols-5 gap-2 mt-4">
          {milestones.map((milestone) => {
            const isUnlocked = compatibility >= milestone.value;
            const isNext = !isUnlocked && compatibility < milestone.value;

            return (
              <div
                key={milestone.value}
                className={`p-2 rounded-lg text-center text-xs font-medium transition-all ${
                  isUnlocked
                    ? "bg-lime-400/20 border border-lime-400/50 text-lime-600"
                    : isNext
                      ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-600"
                      : "bg-muted border border-border text-muted-foreground"
                }`}
              >
                <div className="mb-1">{milestone.label.split(" ")[0]}</div>
                <div className="text-xs opacity-75">{milestone.value}%</div>
                {isUnlocked && <div className="text-xs mt-1">✓</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ExclusivityLockedProps {
  feature: string;
  requiredCompatibility: number;
  currentCompatibility: number;
}

export function ExclusivityLocked({
  feature,
  requiredCompatibility,
  currentCompatibility,
}: ExclusivityLockedProps) {
  const needed = requiredCompatibility - currentCompatibility;

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 border border-border">
      <div className="text-2xl">🔒</div>
      <div className="flex-1">
        <p className="font-medium text-foreground">{feature} Bloqueado</p>
        <p className="text-sm text-muted-foreground">
          Compatibilidade necessária: {requiredCompatibility}%
        </p>
        <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-400"
            style={{ width: `${Math.min((currentCompatibility / requiredCompatibility) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Faltam {needed}% para desbloquear
        </p>
      </div>
    </div>
  );
}
