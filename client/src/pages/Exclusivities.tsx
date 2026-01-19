import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ExclusivityBadge, ExclusivityProgress, ExclusivityLocked } from "@/components/ExclusivityBadge";
import { Lock, Unlock, ChevronRight, Zap } from "lucide-react";
import { useState } from "react";

const FEATURE_DESCRIPTIONS = {
  chat: {
    name: "💬 Chat de Texto",
    description: "Envie mensagens de texto para seus compatíveis",
    icon: "💬",
  },
  audio: {
    name: "🎵 Mensagens de Áudio",
    description: "Grave e envie mensagens de áudio para se conectar melhor",
    icon: "🎵",
  },
  call: {
    name: "📞 Chamadas de Voz e Vídeo",
    description: "Faça chamadas de voz e vídeo com seus compatíveis",
    icon: "📞",
  },
  privateMoments: {
    name: "🤫 Momentos Privados",
    description: "Compartilhe fotos exclusivas e diários privados",
    icon: "🤫",
  },
  convergence: {
    name: "✨ Modo Convergência",
    description: "Feed compartilhado e atividades conjuntas com seu match perfeito",
    icon: "✨",
  },
};

export default function Exclusivities() {
  const { user, isAuthenticated } = useAuth();
  const [selectedUser, setSelectedUser] = useState<number | null>(null);

  // Queries
  const { data: allLevels } = trpc.exclusivity.getAllLevels.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: permissions } = trpc.exclusivity.getAccessPermissions.useQuery(
    { targetUserId: selectedUser || 1 },
    { enabled: isAuthenticated && selectedUser !== null }
  );

  const { data: nextMilestone } = trpc.exclusivity.getNextMilestone.useQuery(
    { targetUserId: selectedUser || 1 },
    { enabled: isAuthenticated && selectedUser !== null }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Você precisa estar autenticado</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">Exclusividades</h1>
          <p className="text-muted-foreground">
            Desbloqueie recursos conforme aumenta sua compatibilidade com outros usuários
          </p>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Níveis de Exclusividade */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-foreground mb-6">Níveis de Exclusividade</h2>
          <div className="grid gap-4">
            {allLevels?.map((level) => (
              <Card key={level.id} className="p-6 hover:shadow-lg transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{level.icon}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{level.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Compatibilidade mínima: {level.minCompatibility}%
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-lime-600 border-lime-400/50">
                    {level.minCompatibility}%+
                  </Badge>
                </div>

                {/* Recursos */}
                <div className="space-y-2">
                  {level.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="text-lime-400">✓</span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Recursos Disponíveis */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-foreground mb-6">Recursos Disponíveis</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {Object.entries(FEATURE_DESCRIPTIONS).map(([key, feature]) => {
              const hasAccess = permissions
                ? {
                    chat: permissions.canChat,
                    audio: permissions.canAudio,
                    call: permissions.canCall,
                    privateMoments: permissions.canPrivateMoments,
                    convergence: permissions.canConvergence,
                  }[key as keyof typeof FEATURE_DESCRIPTIONS]
                : false;

              const requiredMap = {
                chat: 50,
                audio: 70,
                call: 85,
                privateMoments: 90,
                convergence: 95,
              };

              return (
                <Card
                  key={key}
                  className={`p-6 transition-all ${
                    hasAccess
                      ? "border-lime-400/50 bg-lime-400/5"
                      : "border-border opacity-75"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{feature.icon}</span>
                      <div>
                        <h3 className="font-semibold text-foreground">{feature.name}</h3>
                        <p className="text-xs text-muted-foreground">{feature.description}</p>
                      </div>
                    </div>
                    {hasAccess ? (
                      <Unlock className="w-5 h-5 text-lime-400" />
                    ) : (
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Requer {requiredMap[key as keyof typeof requiredMap]}% compatibilidade
                    </span>
                    {hasAccess && <Badge className="bg-lime-400/20 text-lime-600">Desbloqueado</Badge>}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Progresso de Compatibilidade */}
        {permissions && (
          <div className="mb-12">
            <Card className="p-8 bg-gradient-to-br from-lime-400/10 to-cyan-400/10 border-lime-400/30">
              <ExclusivityProgress
                compatibility={permissions.compatibility}
                showNextMilestone={true}
              />

              {!nextMilestone?.isMaxed && (
                <div className="mt-6 p-4 rounded-lg bg-background/50 border border-border">
                  <p className="text-sm text-muted-foreground mb-2">
                    <strong>Próximo Marco:</strong> {nextMilestone?.nextLevel}
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    Faltam <span className="text-lime-400">{nextMilestone?.compatibilityNeeded}%</span> para
                    desbloquear novos recursos
                  </p>
                </div>
              )}

              {nextMilestone?.isMaxed && (
                <div className="mt-6 p-4 rounded-lg bg-lime-400/10 border border-lime-400/30">
                  <p className="text-sm font-medium text-lime-600">
                    ✨ Você atingiu o nível máximo de compatibilidade!
                  </p>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Dica */}
        <Card className="p-6 bg-muted/50 border-border">
          <div className="flex gap-4">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">Como Aumentar Compatibilidade</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Quanto mais questionários você responder e quanto mais você interage com outros usuários,
                maior será sua compatibilidade geral. Responda perguntas de diferentes categorias para
                aumentar sua compatibilidade em múltiplas dimensões.
              </p>
              <Button variant="outline" size="sm" className="gap-2">
                Ir para Questionários
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
