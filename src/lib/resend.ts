import { Resend } from 'resend';

let client: Resend | null = null;

// Created on first use: `new Resend()` throws without a key, and doing that at import time crashes
// the whole route with an empty 500 response instead of a readable error.
export const resend = {
  get emails() {
    if (!client) {
      if (!process.env.RESEND_API_KEY) {
        throw new Error('Email service is not configured. Please try again later.');
      }
      client = new Resend(process.env.RESEND_API_KEY);
    }
    return client.emails;
  },
};

export const DEFAULT_FROM_EMAIL = process.env.EMAIL_FROM || 'onboarding@resend.dev';
