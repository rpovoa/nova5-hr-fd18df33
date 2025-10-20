import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const usePerformance = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Templates
  const publishTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke('perf-templates', {
        method: 'POST',
        body: { action: 'publish', id },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perf-templates'] });
      toast({ title: 'Template publicado com sucesso' });
    },
  });

  // Templates
  const useTemplates = () => {
    return useQuery({
      queryKey: ['perf-templates'],
      queryFn: async () => {
        const { data, error } = await supabase.functions.invoke('perf-templates', {
          method: 'GET',
        });
        if (error) throw error;
        return data;
      },
    });
  };

  const createTemplate = useMutation({
    mutationFn: async (template: any) => {
      const { data, error } = await supabase.functions.invoke('perf-templates', {
        method: 'POST',
        body: template,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perf-templates'] });
      toast({ title: 'Template criado com sucesso' });
    },
  });

  // Assignments
  const useAssignments = (templateId?: string) => {
    return useQuery({
      queryKey: ['perf-assignments', templateId],
      queryFn: async () => {
        const url = templateId ? `perf-assignments?templateId=${templateId}` : 'perf-assignments';
        const { data, error } = await supabase.functions.invoke(url, {
          method: 'GET',
        });
        if (error) throw error;
        return data;
      },
      retry: 0,
      enabled: true,
    });
  };

  const createAssignments = useMutation({
    mutationFn: async (payload: any) => {
      const { data, error } = await supabase.functions.invoke('perf-assignments', {
        method: 'POST',
        body: payload,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perf-assignments'] });
      toast({ title: 'Atribuições criadas com sucesso' });
    },
  });

  // Reviews
  const useReviews = (assignmentId?: string) => {
    return useQuery({
      queryKey: ['perf-reviews', assignmentId],
      queryFn: async () => {
        const url = assignmentId ? `perf-reviews?assignmentId=${assignmentId}` : 'perf-reviews';
        const { data, error } = await supabase.functions.invoke(url, {
          method: 'GET',
        });
        if (error) throw error;
        return data;
      },
      enabled: !!assignmentId,
    });
  };

  const createReview = useMutation({
    mutationFn: async (review: any) => {
      const { data, error } = await supabase.functions.invoke('perf-reviews', {
        method: 'POST',
        body: review,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perf-reviews'] });
    },
  });

  const updateReview = useMutation({
    mutationFn: async ({ id, answers }: { id: string; answers: any[] }) => {
      const { data, error } = await supabase.functions.invoke(`perf-reviews/${id}`, {
        method: 'PATCH',
        body: { answers },
      });
      if (error) throw error;
      return data;
    },
  });

  const submitReview = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke(`perf-reviews/${id}:submit`, {
        method: 'POST',
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perf-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['perf-assignments'] });
      toast({ title: 'Avaliação submetida com sucesso' });
    },
  });

  return {
    useTemplates,
    createTemplate,
    publishTemplate,
    useAssignments,
    createAssignments,
    useReviews,
    createReview,
    updateReview,
    submitReview,
  };
};
