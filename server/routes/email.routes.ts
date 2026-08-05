import { Router } from 'express';
import { makeExpressCallback, type HttpRequest, type HttpResponse } from '../middleware/make-callback.js';
import { sendEmail } from '../use-cases/email/send-email.js';

export const emailRouter = Router();

// Demo/test endpoint: sends an email via the platform broker. Caller-supplied
// recipient; the broker enforces a per-tenant rate limit and logs every send.
async function handleTest(httpRequest: HttpRequest): Promise<HttpResponse> {
  const { to, subject, message } = (httpRequest.body ?? {}) as Record<string, unknown>;
  if (!to || typeof to !== 'string') {
    return { statusCode: 400, body: { error: 'to is required' } };
  }
  const subj = typeof subject === 'string' && subject ? subject : 'Test email from your app';
  const html = `<p>${typeof message === 'string' && message ? message : 'It works! This email was sent via the octiq platform.'}</p>`;
  await sendEmail({ to, subject: subj, html });
  return { statusCode: 200, body: { status: 'sent' } };
}

// Mounted at basePath '/api/email' by feature-routers.ts → final path POST /api/email/test.
emailRouter.post('/test', makeExpressCallback(handleTest));
