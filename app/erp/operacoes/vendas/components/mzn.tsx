export const DecimalMzn = (valor: any): string => {
  console.log(valor);

  // Verifica se o valor é um número válido
  if (typeof valor !== 'number' || isNaN(valor)) {
      return '0,00 MZN'; // ou outro valor padrão, ou lançar um erro
  }

  // Arredonda para duas casas decimais
  const valorArredondado = valor.toFixed(2);

  // Converte para string
  const valorString = valorArredondado.toString();

  // Separa a parte inteira e decimal
  const [parteInteira, parteDecimal = '00'] = valorString.split('.');

  // Formata a parte inteira com separadores de milhar
  const parteInteiraFormatada = parteInteira.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Formata o valor final
  const valorFormatado = `${parteInteiraFormatada},${parteDecimal} MZN`;

  return valorFormatado;
};