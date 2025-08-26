import nodemailer from 'nodemailer';

// Configuration du transporteur email
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true pour 465, false pour autres ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  destination?: string;
  budget?: string;
  travelers?: string;
  dates?: string;
  message?: string;
}

export interface NewsletterData {
  email: string;
}

// Fonction pour envoyer un email de contact
export async function sendContactEmail(data: ContactFormData) {
  const {
    name,
    email,
    phone,
    destination,
    budget,
    travelers,
    dates,
    message
  } = data;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669, #1e40af); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
        .field { margin-bottom: 20px; padding: 15px; background: white; border-radius: 8px; border-left: 4px solid #059669; }
        .field-label { font-weight: bold; color: #1e40af; margin-bottom: 5px; }
        .field-value { color: #374151; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌍 Nouvelle Demande de Contact</h1>
          <p>Une nouvelle demande de voyage a été reçue</p>
        </div>
        
        <div class="content">
          <div class="field">
            <div class="field-label">👤 Nom complet</div>
            <div class="field-value">${name}</div>
          </div>
          
          <div class="field">
            <div class="field-label">📧 Email</div>
            <div class="field-value">${email}</div>
          </div>
          
          ${phone ? `
          <div class="field">
            <div class="field-label">📱 Téléphone</div>
            <div class="field-value">${phone}</div>
          </div>
          ` : ''}
          
          ${destination ? `
          <div class="field">
            <div class="field-label">🗺️ Destination souhaitée</div>
            <div class="field-value">${destination}</div>
          </div>
          ` : ''}
          
          ${budget ? `
          <div class="field">
            <div class="field-label">💰 Budget approximatif</div>
            <div class="field-value">${budget}</div>
          </div>
          ` : ''}
          
          ${travelers ? `
          <div class="field">
            <div class="field-label">👥 Nombre de voyageurs</div>
            <div class="field-value">${travelers}</div>
          </div>
          ` : ''}
          
          ${dates ? `
          <div class="field">
            <div class="field-label">📅 Dates souhaitées</div>
            <div class="field-value">${dates}</div>
          </div>
          ` : ''}
          
          ${message ? `
          <div class="field">
            <div class="field-label">💬 Message</div>
            <div class="field-value">${message}</div>
          </div>
          ` : ''}
        </div>
        
        <div class="footer">
          <p>📧 Email reçu le ${new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</p>
          <p>Répondez rapidement pour offrir le meilleur service client ! 🚀</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"DNC Travel Contact" <${process.env.SMTP_USER}>`,
    to: 'dncgroup@dnc-group.com',
    subject: `🌍 Nouvelle demande de voyage - ${name}`,
    html: htmlContent,
    replyTo: email,
  };

  return await transporter.sendMail(mailOptions);
}

// Fonction pour envoyer un email de newsletter
export async function sendNewsletterEmail(data: NewsletterData) {
  const { email } = data;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #059669, #10b981); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f0fdf4; padding: 30px; border-radius: 0 0 10px 10px; }
        .highlight { background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #10b981; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📧 Nouvel Abonnement Newsletter</h1>
          <p>Un nouveau visiteur s'est abonné à votre newsletter</p>
        </div>
        
        <div class="content">
          <div class="highlight">
            <h3>📧 Nouvelle inscription</h3>
            <p><strong>Email :</strong> ${email}</p>
            <p><strong>Date d'inscription :</strong> ${new Date().toLocaleDateString('fr-FR', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          <div class="highlight">
            <h3>🎯 Actions recommandées</h3>
            <ul>
              <li>Ajouter cet email à votre liste de diffusion</li>
              <li>Envoyer un email de bienvenue personnalisé</li>
              <li>Proposer des offres spéciales pour les nouveaux abonnés</li>
            </ul>
          </div>
        </div>
        
        <div class="footer">
          <p>🚀 Votre base d'abonnés grandit ! Continuez à offrir du contenu de qualité.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"DNC Travel Newsletter" <${process.env.SMTP_USER}>`,
    to: 'dncgroup@dnc-group.com',
    subject: `📧 Nouvel abonnement newsletter - ${email}`,
    html: htmlContent,
  };

  return await transporter.sendMail(mailOptions);
}

// Fonction pour envoyer un email de confirmation à l'utilisateur
export async function sendConfirmationEmail(email: string, type: 'contact' | 'newsletter') {
  const isContact = type === 'contact';
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1e40af, #059669); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px; }
        .highlight { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .button { display: inline-block; background: #1e40af; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ ${isContact ? 'Demande reçue !' : 'Abonnement confirmé !'}</h1>
          <p>Merci pour votre ${isContact ? 'demande' : 'abonnement'} !</p>
        </div>
        
        <div class="content">
          <div class="highlight">
            <h2>🎉 ${isContact ? 'Votre demande a été envoyée avec succès' : 'Bienvenue dans notre communauté'} !</h2>
            <p>
              ${isContact 
                ? 'Notre équipe d\'experts voyage va examiner votre demande et vous contacter dans les plus brefs délais (généralement sous 24h).'
                : 'Vous recevrez désormais nos meilleures offres, conseils de voyage et actualités directement dans votre boîte mail.'
              }
            </p>
          </div>
          
          ${isContact ? `
          <div class="highlight">
            <h3>⏰ Prochaines étapes</h3>
            <ul style="text-align: left;">
              <li>Analyse de votre demande par nos experts</li>
              <li>Préparation d'une proposition personnalisée</li>
              <li>Contact sous 24h maximum</li>
              <li>Finalisation de votre voyage de rêve</li>
            </ul>
          </div>
          ` : `
          <div class="highlight">
            <h3>🎁 Avantages abonnés</h3>
            <ul style="text-align: left;">
              <li>Offres exclusives et réductions spéciales</li>
              <li>Conseils d'experts et guides de voyage</li>
              <li>Alertes sur les meilleures destinations</li>
              <li>Accès prioritaire aux nouveautés</li>
            </ul>
          </div>
          `}
          
          <a href="#" class="button">🌍 Découvrir nos destinations</a>
        </div>
        
        <div class="footer">
          <p>📧 Cet email a été envoyé à ${email}</p>
          <p>DNC Travel - Votre partenaire voyage de confiance</p>
          <p>📞 Contact : dncgroup@dnc-group.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"DNC Travel" <${process.env.SMTP_USER}>`,
    to: email,
    subject: isContact 
      ? '✅ Votre demande de voyage a été reçue - DNC Travel'
      : '🎉 Bienvenue dans la communauté DNC Travel !',
    html: htmlContent,
  };

  return await transporter.sendMail(mailOptions);
}