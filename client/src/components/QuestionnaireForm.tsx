import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Question {
  id: number;
  number: number;
  text: string;
  type: "radio" | "checkbox" | "text" | "number" | "select" | "date";
  answers: Answer[];
}

interface Answer {
  id: number;
  text: string;
  score: number | string | null;
}

interface QuestionnaireFormProps {
  questions: Question[];
  onSubmit: (responses: Record<number, string | string[]>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function QuestionnaireForm({
  questions,
  onSubmit,
  onCancel,
  isLoading = false,
}: QuestionnaireFormProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<number, string | string[]>>({});

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const handleAnswer = (questionId: number, value: string | string[]) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit(responses);
  };

  const isAnswered = currentQuestion?.id in responses;
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            Pergunta {currentIndex + 1} de {questions.length}
          </span>
          <span className="text-sm font-medium text-lime-400">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <Card className="p-8 mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-6">
          {currentQuestion?.text}
        </h2>

        {/* Answer Options */}
        <div className="space-y-4">
          {currentQuestion?.type === "radio" && (
            <RadioGroup
              value={responses[currentQuestion.id] as string}
              onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
            >
              {currentQuestion.answers.map((answer) => (
                <div key={answer.id} className="flex items-center space-x-2">
                  <RadioGroupItem value={answer.text} id={`answer-${answer.id}`} />
                  <Label htmlFor={`answer-${answer.id}`} className="cursor-pointer">
                    {answer.text}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {currentQuestion?.type === "checkbox" && (
            <div className="space-y-2">
              {currentQuestion.answers.map((answer) => {
                const selectedValues = responses[currentQuestion.id] as string[];
                const isChecked = selectedValues?.includes(answer.text);
                return (
                  <div key={answer.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`answer-${answer.id}`}
                      checked={isChecked || false}
                      onCheckedChange={(checked) => {
                        const current = selectedValues || [];
                        const updated = checked
                          ? [...current, answer.text]
                          : current.filter((v) => v !== answer.text);
                        handleAnswer(currentQuestion.id, updated);
                      }}
                    />
                    <Label htmlFor={`answer-${answer.id}`} className="cursor-pointer">
                      {answer.text}
                    </Label>
                  </div>
                );
              })}
            </div>
          )}

          {currentQuestion?.type === "text" && (
            <Input
              type="text"
              placeholder="Digite sua resposta..."
              value={responses[currentQuestion.id] as string}
              onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
              className="w-full"
            />
          )}

          {currentQuestion?.type === "number" && (
            <Input
              type="number"
              placeholder="Digite um número..."
              value={responses[currentQuestion.id] as string}
              onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
              className="w-full"
            />
          )}

          {currentQuestion?.type === "select" && (
            <Select
              value={responses[currentQuestion.id] as string}
              onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma opção..." />
              </SelectTrigger>
              <SelectContent>
                {currentQuestion.answers.map((answer) => (
                  <SelectItem key={answer.id} value={answer.text}>
                    {answer.text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {currentQuestion?.type === "date" && (
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="Dia"
                min="1"
                max="31"
                value={(responses[currentQuestion.id] as string)?.split("/")[0] || ""}
                onChange={(e) => {
                  const parts = ((responses[currentQuestion.id] as string) || "//").split("/");
                  const newDate = `${e.target.value}/${parts[1] || ""}/${parts[2] || ""}`;
                  handleAnswer(currentQuestion.id, newDate);
                }}
                className="w-20"
              />
              <span className="text-muted-foreground">/</span>
              <Input
                type="number"
                placeholder="Mês"
                min="1"
                max="12"
                value={(responses[currentQuestion.id] as string)?.split("/")[1] || ""}
                onChange={(e) => {
                  const parts = ((responses[currentQuestion.id] as string) || "//").split("/");
                  const newDate = `${parts[0] || ""}/${e.target.value}/${parts[2] || ""}`;
                  handleAnswer(currentQuestion.id, newDate);
                }}
                className="w-20"
              />
              <span className="text-muted-foreground">/</span>
              <Input
                type="number"
                placeholder="Ano"
                min="1900"
                max={new Date().getFullYear()}
                value={(responses[currentQuestion.id] as string)?.split("/")[2] || ""}
                onChange={(e) => {
                  const parts = ((responses[currentQuestion.id] as string) || "//").split("/");
                  const newDate = `${parts[0] || ""}/${parts[1] || ""}/${e.target.value}`;
                  handleAnswer(currentQuestion.id, newDate);
                }}
                className="w-24"
              />
            </div>
          )}
        </div>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Anterior
        </Button>

        <div className="flex-1" />

        {isLastQuestion ? (
          <Button
            onClick={handleSubmit}
            disabled={!isAnswered || isLoading}
            className="gap-2 bg-lime-400 hover:bg-lime-500 text-black"
          >
            {isLoading ? "Enviando..." : "Concluir Questionário"}
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            disabled={!isAnswered}
            className="gap-2 bg-lime-400 hover:bg-lime-500 text-black"
          >
            Próxima
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Cancel Button */}
      <div className="mt-4 text-center">
        <Button variant="ghost" onClick={onCancel} className="text-muted-foreground">
          Cancelar
        </Button>
      </div>
    </div>
  );
}
