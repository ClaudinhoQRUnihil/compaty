import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { QuestionnaireForm } from "@/components/QuestionnaireForm";
import { ChevronLeft, CheckCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function BasicQuestionnaire() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [completed, setCompleted] = useState(false);

  // Get basic questionnaire (Level 1.1)
  const { data: questionnaires = [], isLoading: questionnaireLoading } =
    trpc.questionnaires.getByLevel.useQuery(
      { level: 1 },
      { enabled: isAuthenticated }
    );

  const questionnaire = questionnaires[0];

  // Get questions for the questionnaire
  const { data: questions = [], isLoading: questionsLoading } =
    trpc.questionnaires.getQuestions.useQuery(
      { questionnaireId: questionnaire?.id || 0 },
      { enabled: isAuthenticated && !!questionnaire?.id }
    );

  // Submit responses mutation
  const submitMutation = trpc.questionnairesSubmit.submitQuestionnaireResponses.useMutation({
    onSuccess: () => {
      toast.success("Questionário respondido com sucesso!");
      setCompleted(true);
      setTimeout(() => {
        setLocation("/feed");
      }, 2000);
    },
    onError: (error: any) => {
      toast.error("Erro ao enviar respostas: " + error.message);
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

  if (questionnaireLoading || questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">
          Carregando questionário...
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-12 text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-lime-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">
            Parabéns!
          </h1>
          <p className="text-muted-foreground mb-6">
            Você completou o questionário básico. Agora você pode explorar a plataforma e encontrar pessoas compatíveis!
          </p>
          <Button
            onClick={() => setLocation("/feed")}
            className="gap-2 bg-lime-400 hover:bg-lime-500 text-black"
          >
            <Sparkles className="w-4 h-4" />
            Ir para o Feed
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Voltar
            </Button>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-lime-400" />
              Questionário Básico
            </h1>
          </div>
          <p className="text-muted-foreground">
            Responda as perguntas sobre seus dados pessoais para começar a encontrar pessoas compatíveis
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {questions.length > 0 ? (
          <QuestionnaireForm
            questions={questions.map((q) => ({
              id: q.id,
              number: q.questionNumber,
              text: q.text,
              type: (q.questionType || "radio") as any,
              answers: q.answers || [],
            }))}
            onSubmit={(responses) => {
              const mappedResponses: Record<string, string | string[]> = {};
              Object.entries(responses).forEach(([key, value]) => {
                mappedResponses[key] = value;
              });
              submitMutation.mutate({
                questionnaireId: questionnaire?.id || 0,
                responses: mappedResponses,
              });
            }}
            onCancel={() => setLocation("/")}
            isLoading={submitMutation.isPending}
          />
        ) : (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">
              Nenhuma pergunta encontrada para este questionário
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
