import type { Person } from 'src/util/Interface';

export type Client = Person;

export interface ClientFilter {
  nome: string;
  email: string;
  cnpj: string;
  cpf: string;
  telefone: string;
}
