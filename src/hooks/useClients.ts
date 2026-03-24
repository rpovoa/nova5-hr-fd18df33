import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { getUserFriendlyError } from '@/utils/errorMessages';

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  contact_person?: string;
  company_registration?: string;
  tax_number?: string;
  website?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const useClients = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      toast({
        title: "Erro ao carregar clientes",
        description: getUserFriendlyError(error, "Não foi possível carregar a lista de clientes."),
        variant: "destructive",
      });
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const createClient = async (clientData: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .insert([clientData])
        .select()
        .single();

      if (error) throw error;

      setClients(prev => [data, ...prev]);
      toast({
        title: "Cliente criado",
        description: "O cliente foi criado com sucesso.",
      });
      return { data, error: null };
    } catch (error) {
      toast({
        title: "Erro ao criar cliente",
        description: getUserFriendlyError(error, "Não foi possível criar o cliente."),
        variant: "destructive",
      });
      console.error('Error creating client:', error);
      return { data: null, error };
    }
  };

  const updateClient = async (id: string, clientData: Partial<Omit<Client, 'id' | 'created_at' | 'updated_at'>>) => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .update(clientData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setClients(prev => prev.map(client => client.id === id ? data : client));
      toast({
        title: "Cliente atualizado",
        description: "Os dados do cliente foram atualizados com sucesso.",
      });
      return { data, error: null };
    } catch (error) {
      toast({
        title: "Erro ao atualizar cliente",
        description: getUserFriendlyError(error, "Não foi possível atualizar o cliente."),
        variant: "destructive",
      });
      console.error('Error updating client:', error);
      return { data: null, error };
    }
  };

  const deleteClient = async (id: string) => {
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setClients(prev => prev.filter(client => client.id !== id));
      toast({
        title: "Cliente removido",
        description: "O cliente foi removido com sucesso.",
      });
      return { error: null };
    } catch (error) {
      toast({
        title: "Erro ao remover cliente",
        description: getUserFriendlyError(error, "Não foi possível remover o cliente."),
        variant: "destructive",
      });
      console.error('Error deleting client:', error);
      return { error };
    }
  };

  const getClient = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      console.error('Error fetching client:', error);
      return { data: null, error };
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  return {
    clients,
    loading,
    createClient,
    updateClient,
    deleteClient,
    getClient,
    refetch: fetchClients,
  };
};
