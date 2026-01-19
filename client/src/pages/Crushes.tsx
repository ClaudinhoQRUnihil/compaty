import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { UserCard } from "@/components/UserCard";
import { ChevronLeft, Heart, Search } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Crushes() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [minCompatibility, setMinCompatibility] = useState(0);

  // Queries
  const { data: crushes = [], isLoading } = trpc.connections.getCrushes.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Mutations
  const removeCrushMutation = trpc.connections.removeCrush.useMutation({
    onSuccess: () => {
      toast.success("Crush removido");
    },
    onError: () => {
      toast.error("Erro ao remover crush");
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

  // Filtrar crushes
  const filteredCrushes = crushes.filter((crush) => {
    const matchesSearch = searchTerm === "" || crush.id.toString().includes(searchTerm);
    const matchesCompatibility = crush.compatibility >= minCompatibility;
    return matchesSearch && matchesCompatibility;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </Button>
            <h1 className="text-3xl font-bold text-foreground">❤️ Crushes</h1>
          </div>

          <p className="text-muted-foreground mb-4">
            Você tem {crushes.length} crush{crushes.length !== 1 ? "es" : ""}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="max-w-4xl mx-auto px-4 py-6 border-b border-border">
        <div className="grid md:grid-cols-2 gap-4">
          {/* Busca */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>

          {/* Filtro de compatibilidade */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Compatibilidade mínima:</span>
            <select
              value={minCompatibility}
              onChange={(e) => setMinCompatibility(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
            >
              <option value={0}>Todas (0%+)</option>
              <option value={50}>Chat (50%+)</option>
              <option value={70}>Áudio (70%+)</option>
              <option value={85}>Chamadas (85%+)</option>
              <option value={90}>Privado (90%+)</option>
              <option value={95}>Convergência (95%+)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-muted-foreground">Carregando crushes...</div>
          </div>
        ) : filteredCrushes.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCrushes.map((crush) => (
              <UserCard
                key={crush.id}
                userId={crush.id}
                name={`Usuário ${crush.id}`}
                compatibility={crush.compatibility}
                isCrush={true}
                onRemoveCrush={() => {
                  removeCrushMutation.mutate({ userId: crush.id });
                }}
                onChat={() => setLocation(`/chat/${crush.id}`)}
                onViewProfile={() => setLocation(`/profile/${crush.id}`)}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <div className="text-4xl mb-4">💔</div>
            <p className="text-lg font-semibold text-foreground mb-2">Nenhum crush encontrado</p>
            <p className="text-muted-foreground mb-6">
              {searchTerm || minCompatibility > 0
                ? "Tente ajustar seus filtros"
                : "Comece a adicionar crushes para ver aqui"}
            </p>
            <Button onClick={() => setLocation("/feed")} className="gap-2">
              <Heart className="w-4 h-4" />
              Explorar Compatíveis
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
