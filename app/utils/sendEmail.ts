import nodemailer from 'nodemailer';

export const sendConfirmationEmail = async (to: string, subject: string, text: string, html: string) => {
  // Configuração do transporte de e-mail
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // Configurar variáveis de ambiente para e-mail e senha
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // Opções do e-mail
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject,
    text,
    html,
  };

  // Enviar o e-mail
  try {
    await transporter.sendMail(mailOptions);
    console.log('E-mail de confirmação enviado com sucesso.');
  } catch (error) {
    console.error('Erro ao enviar o e-mail:', error);
    throw new Error('Não foi possível enviar o e-mail de confirmação.');
  }
};
