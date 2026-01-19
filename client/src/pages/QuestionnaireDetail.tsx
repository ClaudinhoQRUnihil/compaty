import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, ChevronRight, CheckCircle2, Zap } from "lucide-react";
import { useState, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { toast } from "sonner";

export default function QuestionnaireDetail() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const params = useParams();
  const questionnaireId = parseInt(params.id || "0");

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  // Queries
  const { data: questions, isLoading: questionsLoading } = trpc.questionnaires.getQuestions.useQuery(
    { questionnaireId },
    { enabled: isAuthenticated && questionnaireId > 0 }
  );

  const { data: questionnaire } = trpc.questionnaires.getByLevelAndSubLevel.useQuery(
    { level: 1, subLevel: 1, category: "amorosa" },
    { enabled: isAuthenticated && questionnaireId > 0 }
  );

  // Mutations
  const submitResponseMutation = trpc.questionnaires.submitResponse.useMutation({
    onSuccess: () => {
      toast.success("Resposta salva!");
    },
    onError: (error) => {
      toast.error("Erro ao salvar resposta");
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

  if (questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Carregando questionário...</div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Questionário não encontrado</p>
          <Button onClick={() => setLocation("/questionnaires")}>Voltar</Button>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const hasSelectedAnswer = selectedAnswers[currentQuestion.id] !== undefined;

  const handleSelectAnswer = (answerId: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answerId,
    }));
  };

  const handleNext = async () => {
    if (!hasSelectedAnswer) {
      toast.error("Selecione uma resposta");
      return;
    }

    if (isLastQuestion) {
      // Submeter todas as respostas
      setIsSubmitting(true);
      try {
        for (const [questionId, answerId] of Object.entries(selectedAnswers)) {
          await submitResponseMutation.mutateAsync({
            questionId: parseInt(questionId),
            answerId: answerId as number,
          });
        }
        setShowCompletion(true);
      } catch (error) {
        toast.error("Erro ao submeter respostas");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  if (showCompletion) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-12 text-center max-w-md w-full">
          <div className="mb-6 flex justify-center">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 bg-gradient-to-r from-lime-400 to-cyan-400 rounded-full opacity-20 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <CheckCircle2 className="w-16 h-16 text-lime-400" />
              </div>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-foreground mb-2">Parabéns!</h2>
          <p className="text-muted-foreground mb-6">
            Você completou este questionário e desbloqueou novos recursos.
          </p>

          <div className="bg-lime-400/10 border border-lime-400/30 rounded-lg p-4 mb-6 text-left">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-5 h-5 text-lime-400" />
              <span className="font-semibold text-foreground">Recompensas</span>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ +100 XP</li>
              <li>✓ +50 Pontos de Compatibilidade</li>
              <li>✓ Nível 1.2 Desbloqueado</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => setLocation("/questionnaires")}
              className="w-full"
            >
              Voltar aos Questionários
            </Button>
            <Button
              onClick={() => setLocation("/feed")}
              variant="outline"
              className="w-full"
            >
              Ir para o Feed
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/questionnaires")}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </Button>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Pergunta</p>
              <p className="font-semibold text-foreground">
                {currentQuestionIndex + 1} / {questions.length}
              </p>
            </div>
          </div>

          {/* Barra de Progresso */}
          <div className="space-y-2">
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground text-right">
              {progress.toFixed(0)}% completo
            </p>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Pergunta */}
        <Card className="p-8 mb-8">
          <div className="mb-6">
            <Badge variant="outline" className="mb-4">
              Pergunta {currentQuestionIndex + 1}
            </Badge>
            <h2 className="text-2xl font-bold text-foreground">
              {currentQuestion.text}
            </h2>
          </div>

          {/* Opções de Resposta */}
          <div className="space-y-3">
            {currentQuestion.answers && currentQuestion.answers.length > 0 ? (
              currentQuestion.answers.map((answer) => (
                <button
                  key={answer.id}
                  onClick={() => handleSelectAnswer(answer.id)}
                  className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                    selectedAnswers[currentQuestion.id] === answer.id
                      ? "border-lime-400 bg-lime-400/10"
                      : "border-border hover:border-muted-foreground"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{answer.text}</span>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        selectedAnswers[currentQuestion.id] === answer.id
                          ? "border-lime-400 bg-lime-400"
                          : "border-muted-foreground"
                      }`}
                    >
                      {selectedAnswers[currentQuestion.id] === answer.id && (
                        <div className="w-2 h-2 bg-background rounded-full" />
                      )}
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-muted-foreground">Nenhuma opção disponível</p>
            )}
          </div>
        </Card>

        {/* Botões de Navegação */}
        <div className="flex gap-4">
          <Button
            onClick={handlePrevious}
            variant="outline"
            disabled={currentQuestionIndex === 0}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </Button>
          <Button
            onClick={handleNext}
            disabled={!hasSelectedAnswer || isSubmitting}
            className="flex-1 gap-2"
          >
            {isSubmitting ? "Salvando..." : isLastQuestion ? "Finalizar" : "Próxima"}
            {!isLastQuestion && <ChevronRight className="w-4 h-4" />}
            {isLastQuestion && <CheckCircle2 className="w-4 h-4" />}
          </Button>
        </div>

        {/* Dica */}
        <Card className="mt-8 p-4 bg-muted/50 border-border">
          <p className="text-sm text-muted-foreground">
            💡 <strong>Dica:</strong> Responda com sinceridade para obter recomendações mais precisas de compatibilidade.
          </p>
        </Card>
      </div>
    </div>
  );
}
