import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      // Get all data
      const plan = await kv.get('workout_plan') || [];
      const logs = await kv.get('workout_logs') || {};
      const last = await kv.get('last_workout') || null;

      return res.status(200).json({ plan, logs, last });
    }

    if (req.method === 'POST') {
      const { type, data } = req.body;

      if (type === 'plan') {
        await kv.set('workout_plan', data);
        return res.status(200).json({ success: true, message: 'Plan saved' });
      }

      if (type === 'logs') {
        await kv.set('workout_logs', data);
        return res.status(200).json({ success: true, message: 'Logs saved' });
      }

      if (type === 'last') {
        await kv.set('last_workout', data);
        return res.status(200).json({ success: true, message: 'Last workout saved' });
      }

      if (type === 'all') {
        // Save everything at once
        if (data.plan !== undefined) await kv.set('workout_plan', data.plan);
        if (data.logs !== undefined) await kv.set('workout_logs', data.logs);
        if (data.last !== undefined) await kv.set('last_workout', data.last);
        return res.status(200).json({ success: true, message: 'All data saved' });
      }

      if (type === 'clear') {
        await kv.del('workout_plan');
        await kv.del('workout_logs');
        await kv.del('last_workout');
        return res.status(200).json({ success: true, message: 'All data cleared' });
      }

      return res.status(400).json({ error: 'Invalid type' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('KV Error:', error);
    return res.status(500).json({ error: 'Database error', details: error.message });
  }
}
