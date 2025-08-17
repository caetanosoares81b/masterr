// next.d.ts
import { NextApiRequest } from 'next';

// Estendendo o tipo NextApiRequest para incluir a propriedade `user`
declare module 'next' {
  interface NextApiRequest {
    user?: any; // Pode-se usar um tipo mais específico para `user`, se souber a estrutura exata
  }
}
