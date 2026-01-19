import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { Lock, Unlock, ChevronRight, Zap, ArrowLeft } from "lucide-react";
import { useState, useMemo } from "react";
import { useLocation } from "wouter";

type Category = "pessoal" | "amorosa" | "amizade" | "profissional" | "grupos";

const CATEGORIES: { value: Category; label: string; icon: string; color: string }[] = [
  { value: "pessoal", label: "Pessoal", icon: "👤", color: "from-lime-400 to-green-400" },
  { value: "amorosa", label: "Amorosa", icon: "❤️", color: "from-rose-400 to-pink-400" },
  { value: "amizade", label: "Amizade", icon: "👥", color: "from-blue-400 to-cyan-400" },
  { value: "profissional", label: "Profissional", icon: "💼", color: "from-amber-400 to-orange-400" },
  { value: "grupos", label: "Grupos", icon: "🎯", color: "from-purple-400 to-pink-400" },
];

export default function Questionnaires() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<Category>("pessoal");

  // Queries
  const { data: trustProgress } = trpc.profile.getTrustProgress.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: questionnaires, isLoading } = trpc.questionnaires.getByLevel.useQuery(
    { level: 1 },
    { enabled: isAuthenticated }
  );

  const { data: completedIds } = trpc.questionnaires.getCompletedQuestionnaireIds.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Cálculos
  const progressPercentage = useMemo(() => {
    if (!trustProgress) return 0;
    const completed = (trustProgress.currentLevel - 1) * 10 + trustProgress.currentSubLevel;
    return (completed / 50) * 100;
  }, [trustProgress]);

  const totalCompleted = useMemo(() => {
    if (!trustProgress) return 0;
    return (trustProgress.currentLevel - 1) * 10 + trustProgress.currentSubLevel;
  }, [trustProgress]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Você precisa estar autenticado</p>
        </Card>
      </div>
    );
  }

  const categoryData = CATEGORIES.find((c) => c.value === selectedCategory);
  const filteredQuestionnaires = questionnaires?.filter(
    (q) => q.category === selectedCategory
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-foreground mb-2">Questionários</h1>
              <p className="text-muted-foreground">Responda perguntas para aumentar sua compatibilidade</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">Seu Nível</p>
              <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-cyan-400">
                {trustProgress?.currentLevel}.{trustProgress?.currentSubLevel}
              </div>
            </div>
          </div>

          {/* Progresso Geral */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progresso Total</span>
              <span className="font-semibold text-foreground">
                {totalCompleted} / 50
              </span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Seleção de Categoria */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-lg font-semibold text-foreground mb-4">Escolha uma Categoria</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedCategory === cat.value
                  ? "border-lime-400 bg-lime-400/10"
                  : "border-border hover:border-muted-foreground"
              }`}
            >
              <div className="text-2xl mb-2">{cat.icon}</div>
              <p className="text-sm font-medium text-foreground">{cat.label}</p>
            </button>
          ))}
        </div>

        {/* Questionários da Categoria */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Questionários de {categoryData?.label}
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-pulse text-muted-foreground">Carregando questionários...</div>
            </div>
          ) : filteredQuestionnaires.length > 0 ? (
            <div className="grid gap-4">
              {filteredQuestionnaires.map((questionnaire) => {
                const isCompleted = completedIds?.includes(questionnaire.id);
                const levelProgress = ((questionnaire.subLevel || 1) / 10) * 100;

                return (
                  <Card
                    key={questionnaire.id}
                    className="p-6 hover:shadow-lg transition-all cursor-pointer card-hover"
                    onClick={() => setLocation(`/questionnaire/${questionnaire.id}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-2xl">{categoryData?.icon}</div>
                          <div>
                            <h3 className="text-lg font-semibold text-foreground">
                              Nível {questionnaire.level}.{questionnaire.subLevel}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {questionnaire.title}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-2">
                        {isCompleted ? (
                          <Badge className="bg-lime-400/20 text-lime-600 border-lime-400/50">
                            <Unlock className="w-3 h-3 mr-1" />
                            Completo
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            <Lock className="w-3 h-3 mr-1" />
                            Pendente
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Descrição */}
                    <p className="text-sm text-muted-foreground mb-4">
                      {questionnaire.description}
                    </p>

                    {/* Progresso */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">20 perguntas</span>
                        <span className="font-semibold text-foreground">{levelProgress.toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isCompleted
                              ? "bg-gradient-to-r from-lime-400 to-cyan-400"
                              : "bg-muted-foreground/50"
                          }`}
                          style={{ width: `${isCompleted ? 100 : levelProgress}%` }}
                        />
                      </div>
                    </div>

                    {/* Botão de Ação */}
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-muted-foreground">
                        {isCompleted ? "Respondido" : "Comece agora"}
                      </div>
                      <Button
                        size="sm"
                        className="gap-2"
                        variant={isCompleted ? "outline" : "default"}
                      >
                        {isCompleted ? "Revisar" : "Responder"}
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">Nenhum questionário disponível nesta categoria</p>
            </Card>
          )}
        </div>

        {/* Dica de Progressão */}
        <Card className="mt-12 p-6 bg-lime-400/5 border-lime-400/30">
          <div className="flex gap-4">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-semibold text-foreground mb-2">Dica de Progressão</h4>
              <p className="text-sm text-muted-foreground">
                Responda questionários de diferentes categorias para aumentar sua compatibilidade geral.
                Quanto mais questionários você responder, maior será seu nível de confiabilidade e mais
                recursos exclusivos você desbloqueará!
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
