import { AttributeKey, CharacterClass } from '../types/apice';
import { ClasseKey } from './presets';

export interface ConquistaNivel {
  nivel: 1 | 2 | 3;
  meta: string;
  xp: number;
}

export interface ConquistaDef {
  id: number;
  titulo: string;
  icone: string;
  niveis: [ConquistaNivel, ConquistaNivel, ConquistaNivel];
}

export const CONQUISTAS_POR_CLASSE: Record<ClasseKey, ConquistaDef[]> = {
  atleta: [
    { id: 1, titulo: "Treino Diário", icone: "🏋️", niveis: [{nivel: 1, meta: "Treinar 10x", xp: 70}, {nivel: 2, meta: "Treinar 30x", xp: 200}, {nivel: 3, meta: "Treinar 100x", xp: 600}] },
    { id: 2, titulo: "Caminhada", icone: "🚶", niveis: [{nivel: 1, meta: "Caminhar 10x", xp: 40}, {nivel: 2, meta: "Caminhar 30x", xp: 120}, {nivel: 3, meta: "Caminhar 90x", xp: 350}] },
    { id: 3, titulo: "Hidratação Pro", icone: "💧", niveis: [{nivel: 1, meta: "Beber 3L 7 dias", xp: 50}, {nivel: 2, meta: "Beber 3L 30 dias", xp: 150}, {nivel: 3, meta: "Beber 3L 90 dias", xp: 400}] },
    { id: 4, titulo: "Proteína", icone: "🍗", niveis: [{nivel: 1, meta: "Proteína 10x", xp: 40}, {nivel: 2, meta: "Proteína 30x", xp: 120}, {nivel: 3, meta: "Proteína 90x", xp: 350}] },
    { id: 5, titulo: "Sono de Atleta", icone: "😴", niveis: [{nivel: 1, meta: "Dormir 7h 7 dias", xp: 50}, {nivel: 2, meta: "Dormir 7h 30 dias", xp: 150}, {nivel: 3, meta: "Dormir 7h 90 dias", xp: 400}] },
    { id: 6, titulo: "Zero Refri", icone: "🥤", niveis: [{nivel: 1, meta: "7 dias sem refri", xp: 50}, {nivel: 2, meta: "30 dias sem refri", xp: 150}, {nivel: 3, meta: "90 dias sem refri", xp: 400}] },
    { id: 7, titulo: "Zero iFood", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem iFood", xp: 60}, {nivel: 2, meta: "30 dias sem iFood", xp: 180}, {nivel: 3, meta: "90 dias sem iFood", xp: 500}] },
    { id: 8, titulo: "Fruta Todo Dia", icone: "🍌", niveis: [{nivel: 1, meta: "Fruta 10x", xp: 30}, {nivel: 2, meta: "Fruta 30x", xp: 100}, {nivel: 3, meta: "Fruta 90x", xp: 300}] },
    { id: 9, titulo: "Flexão Master", icone: "💪", niveis: [{nivel: 1, meta: "500 flexões total", xp: 60}, {nivel: 2, meta: "2000 flexões total", xp: 200}, {nivel: 3, meta: "5000 flexões total", xp: 600}] },
    { id: 10, titulo: "Alongamento", icone: "🧘", niveis: [{nivel: 1, meta: "Alongar 10x", xp: 30}, {nivel: 2, meta: "Alongar 30x", xp: 100}, {nivel: 3, meta: "Alongar 90x", xp: 300}] },
    { id: 11, titulo: "Sem Doce Pós-Janta", icone: "🍫", niveis: [{nivel: 1, meta: "7 dias sem doce", xp: 50}, {nivel: 2, meta: "30 dias sem doce", xp: 150}, {nivel: 3, meta: "90 dias sem doce", xp: 400}] },
    { id: 12, titulo: "Marmita Fit", icone: "🍱", niveis: [{nivel: 1, meta: "Marmita 10x", xp: 40}, {nivel: 2, meta: "Marmita 30x", xp: 120}, {nivel: 3, meta: "Marmita 90x", xp: 350}] },
    { id: 13, titulo: "Na Balança", icone: "⚖️", niveis: [{nivel: 1, meta: "Pesar-se 10x", xp: 20}, {nivel: 2, meta: "Pesar-se 30x", xp: 80}, {nivel: 3, meta: "Pesar-se 90x", xp: 250}] },
    { id: 14, titulo: "Água Antes", icone: "💧", niveis: [{nivel: 1, meta: "Água antes das refeições 10x", xp: 30}, {nivel: 2, meta: "Água antes das refeições 30x", xp: 100}, {nivel: 3, meta: "Água antes das refeições 90x", xp: 300}] },
    { id: 15, titulo: "Sem Celular Tarde", icone: "📵", niveis: [{nivel: 1, meta: "7 dias sem celular tarde", xp: 40}, {nivel: 2, meta: "30 dias sem celular tarde", xp: 120}, {nivel: 3, meta: "90 dias sem celular tarde", xp: 350}] },
    { id: 16, titulo: "Agachamento", icone: "🦵", niveis: [{nivel: 1, meta: "500 agachamentos total", xp: 60}, {nivel: 2, meta: "2000 agachamentos total", xp: 200}, {nivel: 3, meta: "5000 agachamentos total", xp: 600}] },
    { id: 17, titulo: "Corrida", icone: "🏃", niveis: [{nivel: 1, meta: "Correr 10x", xp: 60}, {nivel: 2, meta: "Correr 30x", xp: 180}, {nivel: 3, meta: "Correr 90x", xp: 500}] },
    { id: 18, titulo: "5km", icone: "🏅", niveis: [{nivel: 1, meta: "Correr 5km 1x", xp: 100}, {nivel: 2, meta: "Correr 5km 10x", xp: 300}, {nivel: 3, meta: "Correr 5km 30x", xp: 800}] },
    { id: 19, titulo: "10km", icone: "🏆", niveis: [{nivel: 1, meta: "Correr 10km 1x", xp: 150}, {nivel: 2, meta: "Correr 10km 5x", xp: 400}, {nivel: 3, meta: "Correr 10km 15x", xp: 1000}] },
    { id: 20, titulo: "Abdômen", icone: "🔥", niveis: [{nivel: 1, meta: "Treinar abdômen 10x", xp: 40}, {nivel: 2, meta: "Treinar abdômen 30x", xp: 120}, {nivel: 3, meta: "Treinar abdômen 90x", xp: 350}] },
    { id: 21, titulo: "Costas Fortes", icone: "🏋️", niveis: [{nivel: 1, meta: "Treinar costas 10x", xp: 40}, {nivel: 2, meta: "Treinar costas 30x", xp: 120}, {nivel: 3, meta: "Treinar costas 90x", xp: 350}] },
    { id: 22, titulo: "Perna Não Falha", icone: "🦵", niveis: [{nivel: 1, meta: "Treinar perna 10x", xp: 50}, {nivel: 2, meta: "Treinar perna 30x", xp: 150}, {nivel: 3, meta: "Treinar perna 90x", xp: 400}] },
    { id: 23, titulo: "Peito de Aço", icone: "💪", niveis: [{nivel: 1, meta: "Treinar peito 10x", xp: 40}, {nivel: 2, meta: "Treinar peito 30x", xp: 120}, {nivel: 3, meta: "Treinar peito 90x", xp: 350}] },
    { id: 24, titulo: "Braço Forte", icone: "💪", niveis: [{nivel: 1, meta: "Treinar braço 10x", xp: 40}, {nivel: 2, meta: "Treinar braço 30x", xp: 120}, {nivel: 3, meta: "Treinar braço 90x", xp: 350}] },
    { id: 25, titulo: "Cardio", icone: "❤️", niveis: [{nivel: 1, meta: "Cardio 10x", xp: 50}, {nivel: 2, meta: "Cardio 30x", xp: 150}, {nivel: 3, meta: "Cardio 90x", xp: 400}] },
    { id: 26, titulo: "Sem Açúcar", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem açúcar", xp: 60}, {nivel: 2, meta: "30 dias sem açúcar", xp: 180}, {nivel: 3, meta: "90 dias sem açúcar", xp: 500}] },
    { id: 27, titulo: "Sem Fritura", icone: "🍟", niveis: [{nivel: 1, meta: "7 dias sem fritura", xp: 50}, {nivel: 2, meta: "30 dias sem fritura", xp: 150}, {nivel: 3, meta: "90 dias sem fritura", xp: 400}] },
    { id: 28, titulo: "Sem Álcool", icone: "🍺", niveis: [{nivel: 1, meta: "7 dias sem álcool", xp: 60}, {nivel: 2, meta: "30 dias sem álcool", xp: 180}, {nivel: 3, meta: "90 dias sem álcool", xp: 500}] },
    { id: 29, titulo: "Café da Manhã Fit", icone: "🥚", niveis: [{nivel: 1, meta: "Café fit 10x", xp: 40}, {nivel: 2, meta: "Café fit 30x", xp: 120}, {nivel: 3, meta: "Café fit 90x", xp: 350}] },
    { id: 30, titulo: "Pré-Treino", icone: "⚡", niveis: [{nivel: 1, meta: "Comer pré-treino 10x", xp: 30}, {nivel: 2, meta: "Comer pré-treino 30x", xp: 100}, {nivel: 3, meta: "Comer pré-treino 90x", xp: 300}] },
    { id: 31, titulo: "Pós-Treino", icone: "🥤", niveis: [{nivel: 1, meta: "Comer pós-treino 10x", xp: 30}, {nivel: 2, meta: "Comer pós-treino 30x", xp: 100}, {nivel: 3, meta: "Comer pós-treino 90x", xp: 300}] },
    { id: 32, titulo: "Peso Ideal", icone: "🎯", niveis: [{nivel: 1, meta: "Perder 2kg", xp: 100}, {nivel: 2, meta: "Perder 5kg", xp: 300}, {nivel: 3, meta: "Perder 10kg", xp: 800}] },
    { id: 33, titulo: "Massa Muscular", icone: "💪", niveis: [{nivel: 1, meta: "Ganhar 1kg de massa", xp: 100}, {nivel: 2, meta: "Ganhar 3kg de massa", xp: 300}, {nivel: 3, meta: "Ganhar 5kg de massa", xp: 800}] },
    { id: 34, titulo: "Flexibilidade", icone: "🤸", niveis: [{nivel: 1, meta: "Alongar 10 min 10x", xp: 40}, {nivel: 2, meta: "Alongar 10 min 30x", xp: 120}, {nivel: 3, meta: "Alongar 10 min 90x", xp: 350}] },
    { id: 35, titulo: "Mobilidade", icone: "🧎", niveis: [{nivel: 1, meta: "Mobilidade 10x", xp: 40}, {nivel: 2, meta: "Mobilidade 30x", xp: 120}, {nivel: 3, meta: "Mobilidade 90x", xp: 350}] },
    { id: 36, titulo: "Treino em Casa", icone: "🏠", niveis: [{nivel: 1, meta: "Treinar em casa 10x", xp: 50}, {nivel: 2, meta: "Treinar em casa 30x", xp: 150}, {nivel: 3, meta: "Treinar em casa 90x", xp: 400}] },
    { id: 37, titulo: "Treino na Chuva", icone: "🌧️", niveis: [{nivel: 1, meta: "Treinar mesmo sem vontade 10x", xp: 70}, {nivel: 2, meta: "Treinar mesmo sem vontade 30x", xp: 200}, {nivel: 3, meta: "Treinar mesmo sem vontade 90x", xp: 600}] },
    { id: 38, titulo: "Dupla", icone: "👯", niveis: [{nivel: 1, meta: "Treinar com alguém 5x", xp: 50}, {nivel: 2, meta: "Treinar com alguém 15x", xp: 150}, {nivel: 3, meta: "Treinar com alguém 30x", xp: 400}] },
    { id: 39, titulo: "Streak Atleta", icone: "🔥", niveis: [{nivel: 1, meta: "Streak 7 dias", xp: 100}, {nivel: 2, meta: "Streak 30 dias", xp: 300}, {nivel: 3, meta: "Streak 100 dias", xp: 1000}] },
    { id: 40, titulo: "Lenda do Treino", icone: "👑", niveis: [{nivel: 1, meta: "100 treinos", xp: 200}, {nivel: 2, meta: "300 treinos", xp: 600}, {nivel: 3, meta: "1000 treinos", xp: 1500}] },
  ],
  empreendedor: [
    { id: 1, titulo: "Acordar 6h", icone: "⏰", niveis: [{nivel: 1, meta: "Acordar 6h 7 dias", xp: 50}, {nivel: 2, meta: "Acordar 6h 30 dias", xp: 150}, {nivel: 3, meta: "Acordar 6h 90 dias", xp: 400}] },
    { id: 2, titulo: "Controle de Gastos", icone: "📝", niveis: [{nivel: 1, meta: "Anotar gastos 7 dias", xp: 50}, {nivel: 2, meta: "Anotar gastos 30 dias", xp: 150}, {nivel: 3, meta: "Anotar gastos 90 dias", xp: 400}] },
    { id: 3, titulo: "Cofre Cheio", icone: "💰", niveis: [{nivel: 1, meta: "Guardar R$ 500", xp: 60}, {nivel: 2, meta: "Guardar R$ 2000", xp: 200}, {nivel: 3, meta: "Guardar R$ 10000", xp: 800}] },
    { id: 4, titulo: "Zero Besteira", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem besteira", xp: 60}, {nivel: 2, meta: "30 dias sem besteira", xp: 180}, {nivel: 3, meta: "90 dias sem besteira", xp: 500}] },
    { id: 5, titulo: "Leitura de Negócios", icone: "📖", niveis: [{nivel: 1, meta: "Ler 10 págs 7 dias", xp: 50}, {nivel: 2, meta: "Ler 10 págs 30 dias", xp: 150}, {nivel: 3, meta: "Ler 5 livros de negócio", xp: 400}] },
    { id: 6, titulo: "Foco Profundo", icone: "📵", niveis: [{nivel: 1, meta: "Focar 1h sem celular 7x", xp: 60}, {nivel: 2, meta: "Focar 1h sem celular 30x", xp: 180}, {nivel: 3, meta: "Focar 1h sem celular 90x", xp: 500}] },
    { id: 7, titulo: "Criador de Conteúdo", icone: "📱", niveis: [{nivel: 1, meta: "Postar 10 conteúdos", xp: 60}, {nivel: 2, meta: "Postar 30 conteúdos", xp: 180}, {nivel: 3, meta: "Postar 100 conteúdos", xp: 600}] },
    { id: 8, titulo: "Caçador de Clientes", icone: "🤝", niveis: [{nivel: 1, meta: "Falar com 10 clientes", xp: 70}, {nivel: 2, meta: "Falar com 30 clientes", xp: 200}, {nivel: 3, meta: "Falar com 100 clientes", xp: 600}] },
    { id: 9, titulo: "Planejamento", icone: "🗓️", niveis: [{nivel: 1, meta: "Planejar dia 7 dias", xp: 40}, {nivel: 2, meta: "Planejar dia 30 dias", xp: 120}, {nivel: 3, meta: "Planejar dia 90 dias", xp: 350}] },
    { id: 10, titulo: "Agenda Limpa", icone: "📋", niveis: [{nivel: 1, meta: "Organizar agenda 10x", xp: 30}, {nivel: 2, meta: "Organizar agenda 30x", xp: 100}, {nivel: 3, meta: "Organizar agenda 90x", xp: 300}] },
    { id: 11, titulo: "Corpo de CEO", icone: "🏃", niveis: [{nivel: 1, meta: "Treinar 10x", xp: 50}, {nivel: 2, meta: "Treinar 30x", xp: 150}, {nivel: 3, meta: "Treinar 90x", xp: 400}] },
    { id: 12, titulo: "Hidratação CEO", icone: "💧", niveis: [{nivel: 1, meta: "Beber 2L 7 dias", xp: 40}, {nivel: 2, meta: "Beber 2L 30 dias", xp: 120}, {nivel: 3, meta: "Beber 2L 90 dias", xp: 350}] },
    { id: 13, titulo: "Aprendizado", icone: "🎥", niveis: [{nivel: 1, meta: "Assistir 10 vídeos", xp: 40}, {nivel: 2, meta: "Assistir 30 vídeos", xp: 120}, {nivel: 3, meta: "Assistir 90 vídeos", xp: 350}] },
    { id: 14, titulo: "Ideias de Ouro", icone: "💡", niveis: [{nivel: 1, meta: "Anotar 10 ideias", xp: 40}, {nivel: 2, meta: "Anotar 30 ideias", xp: 120}, {nivel: 3, meta: "Anotar 100 ideias", xp: 400}] },
    { id: 15, titulo: "Fluxo de Caixa", icone: "📊", niveis: [{nivel: 1, meta: "Revisar caixa 7 dias", xp: 50}, {nivel: 2, meta: "Revisar caixa 30 dias", xp: 150}, {nivel: 3, meta: "Revisar caixa 90 dias", xp: 400}] },
    { id: 16, titulo: "Primeira Venda", icone: "💵", niveis: [{nivel: 1, meta: "Fazer 1 venda", xp: 100}, {nivel: 2, meta: "Fazer 10 vendas", xp: 300}, {nivel: 3, meta: "Fazer 50 vendas", xp: 800}] },
    { id: 17, titulo: "R$ 1k de Lucro", icone: "💸", niveis: [{nivel: 1, meta: "Lucrar R$ 100", xp: 80}, {nivel: 2, meta: "Lucrar R$ 1000", xp: 300}, {nivel: 3, meta: "Lucrar R$ 10000", xp: 1000}] },
    { id: 18, titulo: "Networking", icone: "🌐", niveis: [{nivel: 1, meta: "Conhecer 5 pessoas novas", xp: 50}, {nivel: 2, meta: "Conhecer 20 pessoas novas", xp: 150}, {nivel: 3, meta: "Conhecer 50 pessoas novas", xp: 400}] },
    { id: 19, titulo: "Pitch Perfeito", icone: "🎤", niveis: [{nivel: 1, meta: "Apresentar ideia 3x", xp: 60}, {nivel: 2, meta: "Apresentar ideia 10x", xp: 180}, {nivel: 3, meta: "Apresentar ideia 30x", xp: 500}] },
    { id: 20, titulo: "Sem Procrastinar", icone: "⚡", niveis: [{nivel: 1, meta: "Fazer tarefa chata 7x", xp: 60}, {nivel: 2, meta: "Fazer tarefa chata 30x", xp: 180}, {nivel: 3, meta: "Fazer tarefa chata 90x", xp: 500}] },
    { id: 21, titulo: "E-mail Zero", icone: "📧", niveis: [{nivel: 1, meta: "Zerar e-mail 7x", xp: 40}, {nivel: 2, meta: "Zerar e-mail 30x", xp: 120}, {nivel: 3, meta: "Zerar e-mail 90x", xp: 350}] },
    { id: 22, titulo: "Reunião Eficiente", icone: "👔", niveis: [{nivel: 1, meta: "Fazer 5 reuniões", xp: 40}, {nivel: 2, meta: "Fazer 20 reuniões", xp: 120}, {nivel: 3, meta: "Fazer 50 reuniões", xp: 350}] },
    { id: 23, titulo: "Feedback", icone: "💬", niveis: [{nivel: 1, meta: "Pedir feedback 5x", xp: 50}, {nivel: 2, meta: "Pedir feedback 15x", xp: 150}, {nivel: 3, meta: "Pedir feedback 30x", xp: 400}] },
    { id: 24, titulo: "Parceria", icone: "🤝", niveis: [{nivel: 1, meta: "Fechar 1 parceria", xp: 100}, {nivel: 2, meta: "Fechar 3 parcerias", xp: 300}, {nivel: 3, meta: "Fechar 10 parcerias", xp: 800}] },
    { id: 25, titulo: "Investidor", icone: "📈", niveis: [{nivel: 1, meta: "Investir R$ 100", xp: 80}, {nivel: 2, meta: "Investir R$ 1000", xp: 300}, {nivel: 3, meta: "Investir R$ 10000", xp: 1000}] },
    { id: 26, titulo: "Reserva de Emergência", icone: "🛡️", niveis: [{nivel: 1, meta: "Guardar R$ 500 emergência", xp: 100}, {nivel: 2, meta: "Guardar R$ 2000 emergência", xp: 300}, {nivel: 3, meta: "Guardar 6 meses de custo", xp: 1000}] },
    { id: 27, titulo: "Sem Dívida", icone: "✅", niveis: [{nivel: 1, meta: "Pagar 1 dívida", xp: 100}, {nivel: 2, meta: "Pagar 3 dívidas", xp: 300}, {nivel: 3, meta: "Ficar 90 dias sem dívida", xp: 800}] },
    { id: 28, titulo: "Marca Pessoal", icone: "⭐", niveis: [{nivel: 1, meta: "Postar 10x sobre trabalho", xp: 60}, {nivel: 2, meta: "Postar 30x sobre trabalho", xp: 180}, {nivel: 3, meta: "Postar 100x sobre trabalho", xp: 600}] },
    { id: 29, titulo: "Seguidores", icone: "👥", niveis: [{nivel: 1, meta: "Ganhar 100 seguidores", xp: 80}, {nivel: 2, meta: "Ganhar 1000 seguidores", xp: 300}, {nivel: 3, meta: "Ganhar 10000 seguidores", xp: 1000}] },
    { id: 30, titulo: "Viral", icone: "🔥", niveis: [{nivel: 1, meta: "Vídeo com 1k views", xp: 100}, {nivel: 2, meta: "Vídeo com 10k views", xp: 300}, {nivel: 3, meta: "Vídeo com 100k views", xp: 1000}] },
    { id: 31, titulo: "Disciplina Financeira", icone: "🏦", niveis: [{nivel: 1, meta: "30 dias sem gastar besteira", xp: 80}, {nivel: 2, meta: "90 dias sem gastar besteira", xp: 250}, {nivel: 3, meta: "180 dias sem gastar besteira", xp: 700}] },
    { id: 32, titulo: "Estudo de Mercado", icone: "🔍", niveis: [{nivel: 1, meta: "Pesquisar 5 concorrentes", xp: 50}, {nivel: 2, meta: "Pesquisar 15 concorrentes", xp: 150}, {nivel: 3, meta: "Pesquisar 30 concorrentes", xp: 400}] },
    { id: 33, titulo: "Protótipo", icone: "🛠️", niveis: [{nivel: 1, meta: "Criar 1 protótipo", xp: 100}, {nivel: 2, meta: "Criar 3 protótipos", xp: 300}, {nivel: 3, meta: "Criar 10 protótipos", xp: 800}] },
    { id: 34, titulo: "Lançamento", icone: "🚀", niveis: [{nivel: 1, meta: "Lançar 1 produto", xp: 150}, {nivel: 2, meta: "Lançar 3 produtos", xp: 400}, {nivel: 3, meta: "Lançar 10 produtos", xp: 1000}] },
    { id: 35, titulo: "Cliente Fiel", icone: "❤️", niveis: [{nivel: 1, meta: "Cliente que voltou 3x", xp: 80}, {nivel: 2, meta: "Cliente que voltou 10x", xp: 250}, {nivel: 3, meta: "Cliente que voltou 30x", xp: 700}] },
    { id: 36, titulo: "Sem Distração", icone: "🎯", niveis: [{nivel: 1, meta: "7 dias sem rede social no trabalho", xp: 60}, {nivel: 2, meta: "30 dias sem rede social no trabalho", xp: 180}, {nivel: 3, meta: "90 dias sem rede social no trabalho", xp: 500}] },
    { id: 37, titulo: "Manhã Produtiva", icone: "🌅", niveis: [{nivel: 1, meta: "Fazer tarefa importante antes das 10h 7x", xp: 50}, {nivel: 2, meta: "Fazer tarefa importante antes das 10h 30x", xp: 150}, {nivel: 3, meta: "Fazer tarefa importante antes das 10h 90x", xp: 400}] },
    { id: 38, titulo: "Negociação", icone: "🤝", niveis: [{nivel: 1, meta: "Negociar 3x", xp: 60}, {nivel: 2, meta: "Negociar 10x", xp: 180}, {nivel: 3, meta: "Negociar 30x", xp: 500}] },
    { id: 39, titulo: "Streak Empreendedor", icone: "🔥", niveis: [{nivel: 1, meta: "Streak 7 dias", xp: 100}, {nivel: 2, meta: "Streak 30 dias", xp: 300}, {nivel: 3, meta: "Streak 100 dias", xp: 1000}] },
    { id: 40, titulo: "Mestre do Negócio", icone: "👑", niveis: [{nivel: 1, meta: "100 conquistas", xp: 200}, {nivel: 2, meta: "500 conquistas", xp: 600}, {nivel: 3, meta: "1000 conquistas", xp: 1500}] },
  ],
  estudioso: [
    { id: 1, titulo: "Foco Total", icone: "📚", niveis: [{nivel: 1, meta: "Estudar 1h 7 dias", xp: 60}, {nivel: 2, meta: "Estudar 1h 30 dias", xp: 180}, {nivel: 3, meta: "Estudar 1h 90 dias", xp: 500}] },
    { id: 2, titulo: "Leitor", icone: "📖", niveis: [{nivel: 1, meta: "Ler 15 págs 7 dias", xp: 50}, {nivel: 2, meta: "Ler 15 págs 30 dias", xp: 150}, {nivel: 3, meta: "Ler 10 livros", xp: 500}] },
    { id: 3, titulo: "Dever Feito", icone: "✏️", niveis: [{nivel: 1, meta: "Fazer lição 10x", xp: 50}, {nivel: 2, meta: "Fazer lição 30x", xp: 150}, {nivel: 3, meta: "Fazer lição 90x", xp: 400}] },
    { id: 4, titulo: "Revisão", icone: "🔁", niveis: [{nivel: 1, meta: "Revisar 7x", xp: 40}, {nivel: 2, meta: "Revisar 30x", xp: 120}, {nivel: 3, meta: "Revisar 90x", xp: 350}] },
    { id: 5, titulo: "Sem Celular no Estudo", icone: "📵", niveis: [{nivel: 1, meta: "7 dias sem celular", xp: 60}, {nivel: 2, meta: "30 dias sem celular", xp: 180}, {nivel: 3, meta: "90 dias sem celular", xp: 500}] },
    { id: 6, titulo: "Anotação", icone: "📝", niveis: [{nivel: 1, meta: "Anotar o que aprendeu 10x", xp: 40}, {nivel: 2, meta: "Anotar o que aprendeu 30x", xp: 120}, {nivel: 3, meta: "Anotar o que aprendeu 90x", xp: 350}] },
    { id: 7, titulo: "Acordar Cedo", icone: "⏰", niveis: [{nivel: 1, meta: "Acordar no horário 7 dias", xp: 40}, {nivel: 2, meta: "Acordar no horário 30 dias", xp: 120}, {nivel: 3, meta: "Acordar no horário 90 dias", xp: 350}] },
    { id: 8, titulo: "Mesa Organizada", icone: "🗂️", niveis: [{nivel: 1, meta: "Organizar mesa 10x", xp: 30}, {nivel: 2, meta: "Organizar mesa 30x", xp: 100}, {nivel: 3, meta: "Organizar mesa 90x", xp: 300}] },
    { id: 9, titulo: "Aula Completa", icone: "🎥", niveis: [{nivel: 1, meta: "Assistir aula até fim 10x", xp: 50}, {nivel: 2, meta: "Assistir aula até fim 30x", xp: 150}, {nivel: 3, meta: "Assistir aula até fim 90x", xp: 400}] },
    { id: 10, titulo: "Resumo", icone: "📄", niveis: [{nivel: 1, meta: "Fazer resumo 10x", xp: 40}, {nivel: 2, meta: "Fazer resumo 30x", xp: 120}, {nivel: 3, meta: "Fazer resumo 90x", xp: 350}] },
    { id: 11, titulo: "Hidratação", icone: "💧", niveis: [{nivel: 1, meta: "Beber 2L 7 dias", xp: 40}, {nivel: 2, meta: "Beber 2L 30 dias", xp: 120}, {nivel: 3, meta: "Beber 2L 90 dias", xp: 350}] },
    { id: 12, titulo: "Dormir Cedo", icone: "🌙", niveis: [{nivel: 1, meta: "Dormir cedo 7 dias", xp: 40}, {nivel: 2, meta: "Dormir cedo 30 dias", xp: 120}, {nivel: 3, meta: "Dormir cedo 90 dias", xp: 350}] },
    { id: 13, titulo: "Sem Rede Social", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem rede até estudar", xp: 50}, {nivel: 2, meta: "30 dias sem rede até estudar", xp: 150}, {nivel: 3, meta: "90 dias sem rede até estudar", xp: 400}] },
    { id: 14, titulo: "Pergunta Certa", icone: "❓", niveis: [{nivel: 1, meta: "Tirar dúvida 5x", xp: 40}, {nivel: 2, meta: "Tirar dúvida 15x", xp: 120}, {nivel: 3, meta: "Tirar dúvida 30x", xp: 350}] },
    { id: 15, titulo: "Notícia do Dia", icone: "📰", niveis: [{nivel: 1, meta: "Ler notícia 10x", xp: 30}, {nivel: 2, meta: "Ler notícia 30x", xp: 100}, {nivel: 3, meta: "Ler notícia 90x", xp: 300}] },
    { id: 16, titulo: "Flashcards", icone: "🃏", niveis: [{nivel: 1, meta: "Fazer flashcards 10x", xp: 50}, {nivel: 2, meta: "Fazer flashcards 30x", xp: 150}, {nivel: 3, meta: "Fazer flashcards 90x", xp: 400}] },
    { id: 17, titulo: "Simulado", icone: "📝", niveis: [{nivel: 1, meta: "Fazer 3 simulados", xp: 60}, {nivel: 2, meta: "Fazer 10 simulados", xp: 180}, {nivel: 3, meta: "Fazer 30 simulados", xp: 500}] },
    { id: 18, titulo: "Nota 10", icone: "💯", niveis: [{nivel: 1, meta: "Tirar 10 em 1 prova", xp: 100}, {nivel: 2, meta: "Tirar 10 em 3 provas", xp: 300}, {nivel: 3, meta: "Tirar 10 em 10 provas", xp: 800}] },
    { id: 19, titulo: "Aprovado", icone: "✅", niveis: [{nivel: 1, meta: "Passar em 1 prova", xp: 80}, {nivel: 2, meta: "Passar em 5 provas", xp: 250}, {nivel: 3, meta: "Passar em 15 provas", xp: 700}] },
    { id: 20, titulo: "Curso Completo", icone: "🎓", niveis: [{nivel: 1, meta: "Terminar 1 curso", xp: 150}, {nivel: 2, meta: "Terminar 3 cursos", xp: 400}, {nivel: 3, meta: "Terminar 10 cursos", xp: 1000}] },
    { id: 21, titulo: "Idioma", icone: "🌍", niveis: [{nivel: 1, meta: "Estudar idioma 10x", xp: 50}, {nivel: 2, meta: "Estudar idioma 30x", xp: 150}, {nivel: 3, meta: "Estudar idioma 90x", xp: 400}] },
    { id: 22, titulo: "Matemática", icone: "➗", niveis: [{nivel: 1, meta: "Fazer 50 exercícios", xp: 50}, {nivel: 2, meta: "Fazer 200 exercícios", xp: 150}, {nivel: 3, meta: "Fazer 500 exercícios", xp: 400}] },
    { id: 23, titulo: "Redação", icone: "✍️", niveis: [{nivel: 1, meta: "Escrever 5 redações", xp: 60}, {nivel: 2, meta: "Escrever 15 redações", xp: 180}, {nivel: 3, meta: "Escrever 30 redações", xp: 500}] },
    { id: 24, titulo: "Mapa Mental", icone: "🧠", niveis: [{nivel: 1, meta: "Fazer 5 mapas mentais", xp: 40}, {nivel: 2, meta: "Fazer 15 mapas mentais", xp: 120}, {nivel: 3, meta: "Fazer 30 mapas mentais", xp: 350}] },
    { id: 25, titulo: "Biblioteca", icone: "📚", niveis: [{nivel: 1, meta: "Ir na biblioteca 5x", xp: 40}, {nivel: 2, meta: "Ir na biblioteca 15x", xp: 120}, {nivel: 3, meta: "Ir na biblioteca 30x", xp: 350}] },
    { id: 26, titulo: "Grupo de Estudo", icone: "👥", niveis: [{nivel: 1, meta: "Estudar em grupo 5x", xp: 50}, {nivel: 2, meta: "Estudar em grupo 15x", xp: 150}, {nivel: 3, meta: "Estudar em grupo 30x", xp: 400}] },
    { id: 27, titulo: "Ensinar", icone: "👨‍🏫", niveis: [{nivel: 1, meta: "Ensinar alguém 3x", xp: 60}, {nivel: 2, meta: "Ensinar alguém 10x", xp: 180}, {nivel: 3, meta: "Ensinar alguém 30x", xp: 500}] },
    { id: 28, titulo: "Sem Atraso", icone: "⌛", niveis: [{nivel: 1, meta: "7 dias sem atrasar", xp: 40}, {nivel: 2, meta: "30 dias sem atrasar", xp: 120}, {nivel: 3, meta: "90 dias sem atrasar", xp: 350}] },
    { id: 29, titulo: "Pomodoro", icone: "🍅", niveis: [{nivel: 1, meta: "Fazer 10 pomodoros", xp: 50}, {nivel: 2, meta: "Fazer 50 pomodoros", xp: 150}, {nivel: 3, meta: "Fazer 150 pomodoros", xp: 400}] },
    { id: 30, titulo: "Madrugada de Estudo", icone: "🌌", niveis: [{nivel: 1, meta: "Estudar 2h seguidas 3x", xp: 60}, {nivel: 2, meta: "Estudar 2h seguidas 10x", xp: 180}, {nivel: 3, meta: "Estudar 2h seguidas 30x", xp: 500}] },
    { id: 31, titulo: "Vocabulário", icone: "📖", niveis: [{nivel: 1, meta: "Aprender 50 palavras", xp: 50}, {nivel: 2, meta: "Aprender 200 palavras", xp: 150}, {nivel: 3, meta: "Aprender 500 palavras", xp: 400}] },
    { id: 32, titulo: "Documentário", icone: "🎬", niveis: [{nivel: 1, meta: "Assistir 5 documentários", xp: 40}, {nivel: 2, meta: "Assistir 15 documentários", xp: 120}, {nivel: 3, meta: "Assistir 30 documentários", xp: 350}] },
    { id: 33, titulo: "Podcast Educativo", icone: "🎧", niveis: [{nivel: 1, meta: "Ouvir 10 podcasts", xp: 40}, {nivel: 2, meta: "Ouvir 30 podcasts", xp: 120}, {nivel: 3, meta: "Ouvir 90 podcasts", xp: 350}] },
    { id: 34, titulo: "Trabalho Entregue", icone: "📦", niveis: [{nivel: 1, meta: "Entregar 5 trabalhos", xp: 60}, {nivel: 2, meta: "Entregar 15 trabalhos", xp: 180}, {nivel: 3, meta: "Entregar 30 trabalhos", xp: 500}] },
    { id: 35, titulo: "Sem Copiar", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem copiar", xp: 50}, {nivel: 2, meta: "30 dias sem copiar", xp: 150}, {nivel: 3, meta: "90 dias sem copiar", xp: 400}] },
    { id: 36, titulo: "Leitura Rápida", icone: "⚡", niveis: [{nivel: 1, meta: "Ler 1 livro em 1 semana", xp: 80}, {nivel: 2, meta: "Ler 3 livros em 1 mês", xp: 250}, {nivel: 3, meta: "Ler 12 livros em 1 ano", xp: 700}] },
    { id: 37, titulo: "Concurso", icone: "🏆", niveis: [{nivel: 1, meta: "Estudar pra concurso 10x", xp: 60}, {nivel: 2, meta: "Estudar pra concurso 30x", xp: 180}, {nivel: 3, meta: "Estudar pra concurso 90x", xp: 500}] },
    { id: 38, titulo: "Vestibular", icone: "🎯", niveis: [{nivel: 1, meta: "Estudar pra vestibular 10x", xp: 60}, {nivel: 2, meta: "Estudar pra vestibular 30x", xp: 180}, {nivel: 3, meta: "Estudar pra vestibular 90x", xp: 500}] },
    { id: 39, titulo: "Streak Estudioso", icone: "🔥", niveis: [{nivel: 1, meta: "Streak 7 dias", xp: 100}, {nivel: 2, meta: "Streak 30 dias", xp: 300}, {nivel: 3, meta: "Streak 100 dias", xp: 1000}] },
    { id: 40, titulo: "Gênio", icone: "👑", niveis: [{nivel: 1, meta: "100 conquistas", xp: 200}, {nivel: 2, meta: "500 conquistas", xp: 600}, {nivel: 3, meta: "1000 conquistas", xp: 1500}] },
  ],
  disciplinado: [
    { id: 1, titulo: "Sem Soneca", icone: "⏰", niveis: [{nivel: 1, meta: "Acordar sem soneca 7 dias", xp: 60}, {nivel: 2, meta: "Acordar sem soneca 30 dias", xp: 180}, {nivel: 3, meta: "Acordar sem soneca 90 dias", xp: 500}] },
    { id: 2, titulo: "Cama Feita", icone: "🛏️", niveis: [{nivel: 1, meta: "Arrumar cama 7 dias", xp: 30}, {nivel: 2, meta: "Arrumar cama 30 dias", xp: 100}, {nivel: 3, meta: "Arrumar cama 90 dias", xp: 300}] },
    { id: 3, titulo: "Tudo Cumprido", icone: "✅", niveis: [{nivel: 1, meta: "Cumprir tudo 7 dias", xp: 70}, {nivel: 2, meta: "Cumprir tudo 30 dias", xp: 200}, {nivel: 3, meta: "Cumprir tudo 90 dias", xp: 600}] },
    { id: 4, titulo: "Treino Diário", icone: "🏃", niveis: [{nivel: 1, meta: "Treinar 10x", xp: 60}, {nivel: 2, meta: "Treinar 30x", xp: 180}, {nivel: 3, meta: "Treinar 90x", xp: 500}] },
    { id: 5, titulo: "Sem Doce e Refri", icone: "🚫", niveis: [{nivel: 1, meta: "7 dias sem doce/refri", xp: 50}, {nivel: 2, meta: "30 dias sem doce/refri", xp: 150}, {nivel: 3, meta: "90 dias sem doce/refri", xp: 400}] },
    { id: 6, titulo: "Hidratação", icone: "💧", niveis: [{nivel: 1, meta: "Beber 2L 7 dias", xp: 40}, {nivel: 2, meta: "Beber 2L 30 dias", xp: 120}, {nivel: 3, meta: "Beber 2L 90 dias", xp: 350}] },
    { id: 7, titulo: "Comer em Casa", icone: "🍱", niveis: [{nivel: 1, meta: "Comer em casa 10x", xp: 40}, {nivel: 2, meta: "Comer em casa 30x", xp: 120}, {nivel: 3, meta: "Comer em casa 90x", xp: 350}] },
    { id: 8, titulo: "Guardar Dinheiro", icone: "💰", niveis: [{nivel: 1, meta: "Guardar R$ 300", xp: 50}, {nivel: 2, meta: "Guardar R$ 1000", xp: 180}, {nivel: 3, meta: "Guardar R$ 5000", xp: 600}] },
    { id: 9, titulo: "Tarefa Chata Primeiro", icone: "🔥", niveis: [{nivel: 1, meta: "Fazer tarefa chata 7x", xp: 60}, {nivel: 2, meta: "Fazer tarefa chata 30x", xp: 180}, {nivel: 3, meta: "Fazer tarefa chata 90x", xp: 500}] },
    { id: 10, titulo: "Sem Celular 23h", icone: "📵", niveis: [{nivel: 1, meta: "7 dias sem celular 23h", xp: 60}, {nivel: 2, meta: "30 dias sem celular 23h", xp: 180}, {nivel: 3, meta: "90 dias sem celular 23h", xp: 500}] },
    { id: 11, titulo: "Planejamento", icone: "🗓️", niveis: [{nivel: 1, meta: "Planejar dia 7 dias", xp: 40}, {nivel: 2, meta: "Planejar dia 30 dias", xp: 120}, {nivel: 3, meta: "Planejar dia 90 dias", xp: 350}] },
    { id: 12, titulo: "Leitura", icone: "📖", niveis: [{nivel: 1, meta: "Ler 10 págs 7 dias", xp: 40}, {nivel: 2, meta: "Ler 10 págs 30 dias", xp: 120}, {nivel: 3, meta: "Ler 10 págs 90 dias", xp: 350}] },
    { id: 13, titulo: "Quarto Organizado", icone: "🗂️", niveis: [{nivel: 1, meta: "Organizar quarto 10x", xp: 30}, {nivel: 2, meta: "Organizar quarto 30x", xp: 100}, {nivel: 3, meta: "Organizar quarto 90x", xp: 300}] },
    { id: 14, titulo: "Zero Acúmulo", icone: "🧹", niveis: [{nivel: 1, meta: "Sem acumular louça/roupa 7 dias", xp: 40}, {nivel: 2, meta: "Sem acumular louça/roupa 30 dias", xp: 120}, {nivel: 3, meta: "Sem acumular louça/roupa 90 dias", xp: 350}] },
    { id: 15, titulo: "Dormir no Horário", icone: "🌙", niveis: [{nivel: 1, meta: "Dormir no horário 7 dias", xp: 50}, {nivel: 2, meta: "Dormir no horário 30 dias", xp: 150}, {nivel: 3, meta: "Dormir no horário 90 dias", xp: 400}] },
    { id: 16, titulo: "Sem Reclamar", icone: "😤", niveis: [{nivel: 1, meta: "3 dias sem reclamar", xp: 40}, {nivel: 2, meta: "14 dias sem reclamar", xp: 120}, {nivel: 3, meta: "30 dias sem reclamar", xp: 350}] },
    { id: 17, titulo: "Sem Atraso", icone: "⌛", niveis: [{nivel: 1, meta: "7 dias sem atrasar", xp: 50}, {nivel: 2, meta: "30 dias sem atrasar", xp: 150}, {nivel: 3, meta: "90 dias sem atrasar", xp: 400}] },
    { id: 18, titulo: "Sem Desculpa", icone: "💪", niveis: [{nivel: 1, meta: "Treinar sem vontade 10x", xp: 70}, {nivel: 2, meta: "Treinar sem vontade 30x", xp: 200}, {nivel: 3, meta: "Treinar sem vontade 90x", xp: 600}] },
    { id: 19, titulo: "Rotina Perfeita", icone: "⭐", niveis: [{nivel: 1, meta: "Dia 100% 7x", xp: 70}, {nivel: 2, meta: "Dia 100% 30x", xp: 200}, {nivel: 3, meta: "Dia 100% 90x", xp: 600}] },
    { id: 20, titulo: "Sem Rede de Manhã", icone: "📴", niveis: [{nivel: 1, meta: "7 dias sem rede de manhã", xp: 50}, {nivel: 2, meta: "30 dias sem rede de manhã", xp: 150}, {nivel: 3, meta: "90 dias sem rede de manhã", xp: 400}] },
    { id: 21, titulo: "Banho Frio", icone: "🥶", niveis: [{nivel: 1, meta: "Banho frio 7x", xp: 60}, {nivel: 2, meta: "Banho frio 30x", xp: 180}, {nivel: 3, meta: "Banho frio 90x", xp: 500}] },
    { id: 22, titulo: "Jejum de Doces", icone: "🍬", niveis: [{nivel: 1, meta: "14 dias sem doce", xp: 60}, {nivel: 2, meta: "30 dias sem doce", xp: 180}, {nivel: 3, meta: "90 dias sem doce", xp: 500}] },
    { id: 23, titulo: "Jejum de Rede", icone: "📱", niveis: [{nivel: 1, meta: "1 dia sem rede", xp: 80}, {nivel: 2, meta: "3 dias sem rede", xp: 250}, {nivel: 3, meta: "7 dias sem rede", xp: 700}] },
    { id: 24, titulo: "Foco 2h", icone: "🎯", niveis: [{nivel: 1, meta: "Focar 2h 5x", xp: 60}, {nivel: 2, meta: "Focar 2h 15x", xp: 180}, {nivel: 3, meta: "Focar 2h 30x", xp: 500}] },
    { id: 25, titulo: "Sem Procrastinar", icone: "⚡", niveis: [{nivel: 1, meta: "Fazer na hora 10x", xp: 50}, {nivel: 2, meta: "Fazer na hora 30x", xp: 150}, {nivel: 3, meta: "Fazer na hora 90x", xp: 400}] },
    { id: 26, titulo: "Checklist", icone: "📋", niveis: [{nivel: 1, meta: "Usar checklist 7 dias", xp: 40}, {nivel: 2, meta: "Usar checklist 30 dias", xp: 120}, {nivel: 3, meta: "Usar checklist 90 dias", xp: 350}] },
    { id: 27, titulo: "Sem Gastos Impulsivos", icone: "🛒", niveis: [{nivel: 1, meta: "7 dias sem compra impulsiva", xp: 60}, {nivel: 2, meta: "30 dias sem compra impulsiva", xp: 180}, {nivel: 3, meta: "90 dias sem compra impulsiva", xp: 500}] },
    { id: 28, titulo: "Acordar 5h", icone: "🌅", niveis: [{nivel: 1, meta: "Acordar 5h 3x", xp: 80}, {nivel: 2, meta: "Acordar 5h 10x", xp: 250}, {nivel: 3, meta: "Acordar 5h 30x", xp: 700}] },
    { id: 29, titulo: "Estudo Diário", icone: "📚", niveis: [{nivel: 1, meta: "Estudar 7 dias", xp: 50}, {nivel: 2, meta: "Estudar 30 dias", xp: 150}, {nivel: 3, meta: "Estudar 90 dias", xp: 400}] },
    { id: 30, titulo: "Trabalho Feito", icone: "💼", niveis: [{nivel: 1, meta: "Terminar trabalho 10x", xp: 50}, {nivel: 2, meta: "Terminar trabalho 30x", xp: 150}, {nivel: 3, meta: "Terminar trabalho 90x", xp: 400}] },
    { id: 31, titulo: "Sem TV", icone: "📺", niveis: [{nivel: 1, meta: "7 dias sem TV", xp: 40}, {nivel: 2, meta: "30 dias sem TV", xp: 120}, {nivel: 3, meta: "90 dias sem TV", xp: 350}] },
    { id: 32, titulo: "Sem Vídeo Game", icone: "🎮", niveis: [{nivel: 1, meta: "7 dias sem game", xp: 50}, {nivel: 2, meta: "30 dias sem game", xp: 150}, {nivel: 3, meta: "90 dias sem game", xp: 400}] },
    { id: 33, titulo: "Sem Fofoca", icone: "🤫", niveis: [{nivel: 1, meta: "7 dias sem fofoca", xp: 40}, {nivel: 2, meta: "30 dias sem fofoca", xp: 120}, {nivel: 3, meta: "90 dias sem fofoca", xp: 350}] },
    { id: 34, titulo: "Palavra Cumprida", icone: "🤝", niveis: [{nivel: 1, meta: "Cumprir promessa 5x", xp: 60}, {nivel: 2, meta: "Cumprir promessa 15x", xp: 180}, {nivel: 3, meta: "Cumprir promessa 30x", xp: 500}] },
    { id: 35, titulo: "Sem Mentira", icone: "✅", niveis: [{nivel: 1, meta: "7 dias sem mentir", xp: 60}, {nivel: 2, meta: "30 dias sem mentir", xp: 180}, {nivel: 3, meta: "90 dias sem mentir", xp: 500}] },
    { id: 36, titulo: "Disciplina Financeira", icone: "🏦", niveis: [{nivel: 1, meta: "30 dias controlando gasto", xp: 80}, {nivel: 2, meta: "90 dias controlando gasto", xp: 250}, {nivel: 3, meta: "180 dias controlando gasto", xp: 700}] },
    { id: 37, titulo: "Mente de Aço", icone: "🧠", niveis: [{nivel: 1, meta: "Fazer algo difícil 10x", xp: 70}, {nivel: 2, meta: "Fazer algo difícil 30x", xp: 200}, {nivel: 3, meta: "Fazer algo difícil 90x", xp: 600}] },
    { id: 38, titulo: "Desafio 75", icone: "🔥", niveis: [{nivel: 1, meta: "Completar 7 dias de desafio", xp: 150}, {nivel: 2, meta: "Completar 30 dias de desafio", xp: 400}, {nivel: 3, meta: "Completar 75 dias de desafio", xp: 1200}] },
    { id: 39, titulo: "Streak Disciplinado", icone: "🔥", niveis: [{nivel: 1, meta: "Streak 7 dias", xp: 100}, {nivel: 2, meta: "Streak 30 dias", xp: 300}, {nivel: 3, meta: "Streak 100 dias", xp: 1000}] },
    { id: 40, titulo: "Mestre da Disciplina", icone: "👑", niveis: [{nivel: 1, meta: "100 conquistas", xp: 200}, {nivel: 2, meta: "500 conquistas", xp: 600}, {nivel: 3, meta: "1000 conquistas", xp: 1500}] },
  ],
};

export function getConquistasByClass(characterClass: CharacterClass): ConquistaDef[] {
  const key = characterClass.toLowerCase() as ClasseKey;
  return CONQUISTAS_POR_CLASSE[key] || CONQUISTAS_POR_CLASSE.empreendedor;
}

export function inferConquistaCategory(
  cls: ClasseKey,
  def: ConquistaDef
): AttributeKey {
  const t = def.titulo.toLowerCase();
  if (
    t.includes('gasto') ||
    t.includes('cofre') ||
    t.includes('dinheiro') ||
    t.includes('caixa') ||
    t.includes('venda') ||
    t.includes('lucro') ||
    t.includes('investidor') ||
    t.includes('reserva') ||
    t.includes('dívida') ||
    t.includes('financeira') ||
    t.includes('cliente') ||
    t.includes('negociação') ||
    t.includes('parceria')
  ) {
    return 'Finanças';
  }
  if (
    t.includes('treino') ||
    t.includes('flexão') ||
    t.includes('agachamento') ||
    t.includes('abdômen') ||
    t.includes('costas') ||
    t.includes('perna') ||
    t.includes('peito') ||
    t.includes('braço') ||
    t.includes('massa') ||
    t.includes('desculpa')
  ) {
    return 'Força';
  }
  if (
    t.includes('caminhada') ||
    t.includes('hidrata') ||
    t.includes('água') ||
    t.includes('proteína') ||
    t.includes('sono') ||
    t.includes('dormir') ||
    t.includes('refri') ||
    t.includes('ifood') ||
    t.includes('fruta') ||
    t.includes('along') ||
    t.includes('doce') ||
    t.includes('marmita') ||
    t.includes('balança') ||
    t.includes('corrida') ||
    t.includes('5km') ||
    t.includes('10km') ||
    t.includes('cardio') ||
    t.includes('açúcar') ||
    t.includes('fritura') ||
    t.includes('álcool') ||
    t.includes('café') ||
    t.includes('pré-treino') ||
    t.includes('pós-treino') ||
    t.includes('peso') ||
    t.includes('flexibilidade') ||
    t.includes('mobilidade') ||
    t.includes('comer em casa')
  ) {
    return 'Saúde';
  }
  if (
    t.includes('leitura') ||
    t.includes('leitor') ||
    t.includes('estudo') ||
    t.includes('estudioso') ||
    t.includes('foco total') ||
    t.includes('dever') ||
    t.includes('revisão') ||
    t.includes('anotação') ||
    t.includes('aula') ||
    t.includes('resumo') ||
    t.includes('pergunta') ||
    t.includes('notícia') ||
    t.includes('flashcards') ||
    t.includes('simulado') ||
    t.includes('nota 10') ||
    t.includes('aprovado') ||
    t.includes('curso') ||
    t.includes('idioma') ||
    t.includes('matemática') ||
    t.includes('redação') ||
    t.includes('mapa mental') ||
    t.includes('biblioteca') ||
    t.includes('ensinar') ||
    t.includes('vocabulário') ||
    t.includes('documentário') ||
    t.includes('podcast') ||
    t.includes('concurso') ||
    t.includes('vestibular') ||
    t.includes('gênio') ||
    t.includes('aprendizado')
  ) {
    return 'Conhecimento';
  }
  if (
    t.includes('conteúdo') ||
    t.includes('planejamento') ||
    t.includes('agenda') ||
    t.includes('ideias') ||
    t.includes('networking') ||
    t.includes('pitch') ||
    t.includes('e-mail') ||
    t.includes('reunião') ||
    t.includes('feedback') ||
    t.includes('marca') ||
    t.includes('seguidores') ||
    t.includes('viral') ||
    t.includes('mercado') ||
    t.includes('protótipo') ||
    t.includes('lançamento') ||
    t.includes('manhã produtiva') ||
    t.includes('trabalho feito') ||
    t.includes('checklist') ||
    t.includes('pomodoro')
  ) {
    return 'Produtividade';
  }
  if (cls === 'atleta') return 'Saúde';
  if (cls === 'estudioso') return 'Conhecimento';
  return 'Disciplina';
}

export function extractTargetFromMeta(meta: string): number {
  const m = meta.replace(/\./g, '');
  // Special unit patterns
  if (/1k views/i.test(m)) return 1000;
  if (/10k views/i.test(m)) return 10000;
  if (/100k views/i.test(m)) return 100000;
  if (/6 meses de custo/i.test(m)) return 6000; // dynamic floor handled at runtime
  if (/5 livros de negócio/i.test(m)) return 100; // >30 (90-100 dias de leitura)
  if (/Ler 10 livros/i.test(m)) return 150; // >30
  if (/12 livros em 1 ano/i.test(m)) return 12;
  if (/3 livros em 1 mês/i.test(m)) return 3;
  if (/1 livro em 1 semana/i.test(m)) return 1;
  if (/2h seguidas 3x/i.test(m)) return 3;
  if (/2h seguidas 10x/i.test(m)) return 10;
  if (/2h seguidas 30x/i.test(m)) return 30;
  if (/10 min 10x/i.test(m)) return 10;
  if (/10 min 30x/i.test(m)) return 30;
  if (/10 min 90x/i.test(m)) return 90;
  if (/1h sem celular (\d+)/i.test(m)) {
    const match = m.match(/1h sem celular (\d+)/i);
    return match ? Number(match[1]) : 7;
  }
  if (/Focar 2h (\d+)x/i.test(m)) {
    const match = m.match(/Focar 2h (\d+)x/i);
    return match ? Number(match[1]) : 5;
  }
  if (/antes das 10h (\d+)x/i.test(m)) {
    const match = m.match(/antes das 10h (\d+)x/i);
    return match ? Number(match[1]) : 7;
  }
  if (/5km (\d+)x/i.test(m)) {
    const match = m.match(/5km (\d+)x/i);
    return match ? Number(match[1]) : 1;
  }
  if (/10km (\d+)x/i.test(m)) {
    const match = m.match(/10km (\d+)x/i);
    return match ? Number(match[1]) : 1;
  }
  if (/Dia 100% (\d+)x/i.test(m)) {
    const match = m.match(/Dia 100% (\d+)x/i);
    return match ? Number(match[1]) : 7;
  }
  if (/Tirar 10 em (\d+)/i.test(m)) {
    const match = m.match(/Tirar 10 em (\d+)/i);
    return match ? Number(match[1]) : 1;
  }

  // Prefer explicit day counts over clock hours like "23h", "6h", "10h"
  const diasMatch = m.match(/(\d+)\s*dias/i);
  if (diasMatch) return Number(diasMatch[1]);

  // Prefer the number attached to x / total / R$ / kg / etc., or last number
  const nums = m.match(/\d+/g);
  if (!nums || nums.length === 0) return 1;

  return Number(nums[nums.length - 1]);
}

export function getManualStepForAchievement(cls: ClasseKey, id: number): number {
  if (cls === 'atleta') {
    if (id === 9 || id === 16) return 50; // flexões / agachamentos
  }
  if (cls === 'empreendedor') {
    if (id === 3 || id === 17 || id === 25 || id === 26) return 100; // R$
    if (id === 29) return 100; // seguidores
    if (id === 30) return 1000; // views
  }
  if (cls === 'estudioso') {
    if (id === 22 || id === 31) return 10; // exercícios / palavras
    if (id === 29) return 5; // pomodoros
  }
  if (cls === 'disciplinado') {
    if (id === 8) return 50; // guardar R$
  }
  return 1;
}
