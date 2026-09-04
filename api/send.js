export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, subject, message } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'RESEND_API_KEY is not configured in Vercel environment variables.' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        from: 'Portfolio Contact <onboarding@resend.dev>',
        to: ['youssefhamada16@gmail.com'],
        reply_to: email,
        subject: subject ? `Portfolio Inquiry: ${subject}` : `New Portfolio Message from ${name}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 24px; background-color: #0d0d0d; color: #ffffff; border-radius: 12px; border: 1px solid #dc2626;">
            <h2 style="color: #dc2626; margin-top: 0; font-family: monospace;">[+] New Security Portfolio Inquiry</h2>
            <p><strong>From Name:</strong> ${name}</p>
            <p><strong>Sender Email:</strong> <a href="mailto:${email}" style="color: #ef4444;">${email}</a></p>
            <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
            <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 20px 0;" />
            <p style="color: #9ca3af; font-size: 14px;"><strong>Message Payload:</strong></p>
            <div style="background-color: #111111; padding: 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); white-space: pre-wrap; line-height: 1.6; font-family: monospace;">${message}</div>
          </div>
        `
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Failed to send email via Resend API' });
    }

    return res.status(200).json({ success: true, message: 'Message delivered successfully via Resend API!' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error processing email request' });
  }
}
