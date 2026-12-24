// ilustracao.js — na conversa de exemplo do início, escreve a data de "Fica no ar até", 7 dias depois de hoje
// (o clipe não comprado fica 7 dias, DEC-012). A data é calculada na hora, nunca escrita à mão.
for (const el of document.querySelectorAll('[data-ate-7-dias]')) {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  el.textContent = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}
