// Netlify's version of the daily job in vercel.json. It runs twice, so anything the
// first run didn't get to goes out an hour later. Each reminder can still only be sent once.
export default async () => {
  const headers: Record<string, string> = process.env.CRON_SECRET ? { authorization: `Bearer ${process.env.CRON_SECRET}` } : {};
  const res = await fetch(`${process.env.URL || 'https://www.aretifi.com'}/api/cron/reminders`, { headers });
  console.log('reminders', res.status, await res.text());
};

export const config = { schedule: '0 16,17 * * *' };
