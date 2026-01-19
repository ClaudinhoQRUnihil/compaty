import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { UserCard } from "@/components/UserCard";
import { ChevronLeft, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Feed() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "amorosa" | "amizade" | "profissional" | "grupos" | "valores"
  >("all");

  // Queries
  const { data: recommendations = [], isLoading } =
    trpc.recommendations.getRecommendations.useQuery(
      {
        limit: 20,
        minCompatibility: 50,
      },
      { enabled: isAuthenticated }
    );

  // Filtrar por categoria no cliente
  const filteredRecommendations =
    selectedCategory === "all"
      ? recommendations
      : recommendations.filter((rec: any) => rec.category === selectedCategory);

  const { data: stats } = trpc.recommendations.getStats.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Mutations
  const addFriendMutation = trpc.connections.addFriend.useMutation({
    onSuccess: () => {
      toast.success("Amigo adicionado!");
    },
    onError: () => {
      toast.error("Erro ao adicionar amigo");
    },
  });

  const addCrushMutation = trpc.connections.addCrush.useMutation({
    onSuccess: () => {
      toast.success("Crush adicionado!");
    },
    onError: () => {
      toast.error("Erro ao adicionar crush");
    },
  });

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
          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-lime-400" />
              Feed de Compatíveis
            </h1>
          </div>

          {/* Estatísticas */}
          {stats && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-sm text-muted-foreground">Total de Compatíveis</div>
                <div className="text-2xl font-bold text-lime-400">
                  {stats.totalRecommendations}
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-sm text-muted-foreground">Compatibilidade Média</div>
                <div className="text-2xl font-bold text-cyan-400">
                  {stats.averageCompatibility}%
                </div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-sm text-muted-foreground">Categoria Top</div>
                <div className="text-lg font-bold text-foreground capitalize">
                  {stats.topCategory || "—"}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className="max-w-4xl mx-auto px-4 py-6 border-b border-border">
        <div className="flex gap-2 flex-wrap">
          {[
            { value: "all" as const, label: "Todos" },
            { value: "amorosa" as const, label: "❤️ Amorosa" },
            { value: "amizade" as const, label: "👥 Amizade" },
            { value: "profissional" as const, label: "💼 Profissional" },
            { value: "grupos" as const, label: "👨‍👩‍👧‍👦 Grupos" },
            { value: "valores" as const, label: "✨ Valores" },
          ].map((category) => (
            <Button
              key={category.value}
              size="sm"
              variant={selectedCategory === category.value ? "default" : "outline"}
              onClick={() => setSelectedCategory(category.value)}
              className={
                selectedCategory === category.value
                  ? "bg-lime-400 text-black hover:bg-lime-500"
                  : ""
              }
            >
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-muted-foreground">
              Carregando recomendações...
            </div>
          </div>
        ) : filteredRecommendations.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredRecommendations.map((rec: any) => (
              <UserCard
                key={rec.id}
                userId={rec.id}
                name={rec.name || `Usuário ${rec.id}`}
                compatibility={parseFloat(rec.percentage.toString())}
                onAddFriend={() => {
                  addFriendMutation.mutate({ userId: rec.id });
                }}
                onAddCrush={() => {
                  addCrushMutation.mutate({ userId: rec.id });
                }}
                onChat={() => setLocation(`/chat/${rec.id}`)}
                onViewProfile={() => setLocation(`/profile/${rec.id}`)}
                isLoading={
                  addFriendMutation.isPending || addCrushMutation.isPending
                }
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-4xl mb-4">🔍</div>
            <p className="text-lg font-semibold text-foreground mb-2">
              Nenhuma recomendação encontrada
            </p>
            <p className="text-muted-foreground mb-6">
              Responda mais questionários para obter melhores recomendações de compatibilidade
            </p>
            <Button
              onClick={() => setLocation("/questionnaires")}
              className="gap-2 bg-lime-400 hover:bg-lime-500 text-black"
            >
              <TrendingUp className="w-4 h-4" />
              Responder Questionários
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
