import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePerformance } from "@/hooks/usePerformance";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Save, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ReviewForm = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { useAssignments, useReviews, createReview, updateReview, submitReview } = usePerformance();
  
  const { data: assignments } = useAssignments();
  const assignment = assignments?.find((a: any) => a.id === assignmentId);
  const { data: reviews } = useReviews(assignmentId);
  const existingReview = reviews?.[0];

  const [answers, setAnswers] = useState<any[]>([]);
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const template = assignment?.perf_templates;
  const scale = template?.scale || { min: 1, max: 5 };
  useEffect(() => {
    if (existingReview) {
      setReviewId(existingReview.id);
      setAnswers(existingReview.answers || []);
      setIsSubmitted(!!existingReview.submitted_at);
    } else if (template?.sections) {
      // Initialize empty answers
      const initialAnswers = template.sections.flatMap((section: any) =>
        section.questions.map((question: any) => ({
          sectionId: section.id,
          questionId: question.id,
          rating: null,
          comment: '',
        }))
      );
      setAnswers(initialAnswers);
    }
  }, [existingReview, template]);

  const updateAnswer = (sectionId: string, questionId: string, field: 'rating' | 'comment', value: any) => {
    setAnswers((prev) =>
      prev.map((answer) =>
        answer.sectionId === sectionId && answer.questionId === questionId
          ? { ...answer, [field]: value }
          : answer
      )
    );
  };

  const handleSave = async () => {
    try {
      if (!reviewId) {
        // Create new review
        const response = await createReview.mutateAsync({
          assignment_id: assignmentId,
          answers,
        });
        setReviewId(response.id);
      } else {
        // Update existing review
        await updateReview.mutateAsync({ id: reviewId, answers });
      }
      toast({ title: 'Avaliação guardada com sucesso' });
    } catch (error: any) {
      toast({
        title: 'Erro ao guardar avaliação',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async () => {
    // Validate all required questions are answered
    const allAnswered = answers.every((answer) => answer.rating !== null);
    if (!allAnswered) {
      toast({
        title: 'Avaliação incompleta',
        description: 'Por favor, responda a todas as perguntas obrigatórias.',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (!reviewId) {
        // Create and submit
        const response = await createReview.mutateAsync({
          assignment_id: assignmentId,
          answers,
        });
        await submitReview.mutateAsync(response.id);
      } else {
        // Update and submit
        await updateReview.mutateAsync({ id: reviewId, answers });
        await submitReview.mutateAsync(reviewId);
      }
      navigate('/perf/my-reviews');
    } catch (error: any) {
      toast({
        title: 'Erro ao submeter avaliação',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  if (!assignment || !template) {
    return <div className="p-8">A carregar...</div>;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-foreground">
              Avaliação de Desempenho
            </h1>
            {isSubmitted && <Badge>Submetida</Badge>}
          </div>
          <p className="text-muted-foreground">
            {template.name}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Escala de {scale.min} a {scale.max} (valores mais altos indicam melhor
            desempenho).
          </p>
        </div>

        <div className="space-y-6">
          {(template.sections ?? []).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Este template ainda não tem secções configuradas.
              </CardContent>
            </Card>
          ) : (
            (template.sections ?? []).map((section: any) => (
              <Card key={section.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{section.title}</span>
                    <Badge variant="secondary">{section.weight}%</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {(section.questions ?? []).map((question: any) => {
                    const answer = answers.find(
                      (a) => a.sectionId === section.id && a.questionId === question.id
                    );

                    return (
                      <div key={question.id} className="space-y-3 pb-6 border-b last:border-b-0">
                        <Label className="text-base">{question.text}</Label>
                        
                        <RadioGroup
                          value={answer?.rating?.toString() || ''}
                          onValueChange={(value) =>
                            updateAnswer(section.id, question.id, 'rating', parseInt(value))
                          }
                          disabled={isSubmitted}
                          className="flex gap-4"
                        >
                          {Array.from({ length: scale.max - scale.min + 1 }, (_, i) => scale.min + i).map(
                            (value) => (
                              <div key={value} className="flex items-center space-x-2">
                                <RadioGroupItem value={value.toString()} id={`${question.id}-${value}`} />
                                <Label htmlFor={`${question.id}-${value}`}>{value}</Label>
                              </div>
                            )
                          )}
                        </RadioGroup>

                        <div>
                          <Label htmlFor={`comment-${question.id}`} className="text-sm">
                            Comentário (opcional)
                          </Label>
                          <Textarea
                            id={`comment-${question.id}`}
                            value={answer?.comment || ''}
                            onChange={(e) =>
                              updateAnswer(section.id, question.id, 'comment', e.target.value)
                            }
                            disabled={isSubmitted}
                            rows={3}
                            placeholder="Adicione observações ou justificações..."
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {!isSubmitted && (
          <div className="mt-8 flex gap-4">
            <Button
              onClick={handleSave}
              variant="outline"
              className="flex-1"
              disabled={createReview.isPending || updateReview.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              Guardar Rascunho
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1"
              disabled={createReview.isPending || updateReview.isPending || submitReview.isPending}
            >
              <Send className="mr-2 h-4 w-4" />
              Submeter Avaliação
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewForm;
