// sends a request to brevo's api so that it can send email for verification


export async function sendEmail({ to, subject, html, text }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "ThinkBoard", email: process.env.EMAIL_FROM },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!res.ok) {    // error handling 
    const details = await res.text();
    throw new Error(`Brevo email failed (${res.status}): ${details}`);
  }
}