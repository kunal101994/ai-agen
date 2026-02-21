export const datetimeTool = {
  definition: {
    type: 'function',
    function: {
      name: 'get_datetime',
      description:
        'Gets the current date and time, optionally for a specific timezone. Also can calculate date differences, add/subtract days, and format dates.',
      parameters: {
        type: 'object',
        properties: {
          timezone: {
            type: 'string',
            description:
              'IANA timezone string e.g., "America/New_York", "Europe/London", "Asia/Tokyo". Defaults to UTC.',
          },
          operation: {
            type: 'string',
            enum: ['now', 'add_days', 'diff', 'format'],
            description: 'Operation to perform. Defaults to "now".',
          },
          date1: {
            type: 'string',
            description: 'ISO date string for operations like diff or format.',
          },
          date2: {
            type: 'string',
            description: 'Second ISO date string for diff operation.',
          },
          days: {
            type: 'number',
            description: 'Number of days to add (positive) or subtract (negative).',
          },
        },
        required: [],
      },
    },
  },

  execute: ({ timezone = 'UTC', operation = 'now', date1, date2, days = 0 }) => {
    try {
      const now = new Date();

      if (operation === 'now') {
        const formatter = new Intl.DateTimeFormat('en-US', {
          timeZone: timezone,
          dateStyle: 'full',
          timeStyle: 'long',
        });
        return {
          utc: now.toISOString(),
          local: formatter.format(now),
          timezone,
          timestamp: now.getTime(),
          dayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long', timeZone: timezone }),
        };
      }

      if (operation === 'add_days' && date1) {
        const base = new Date(date1);
        base.setDate(base.getDate() + days);
        return { original: date1, days, result: base.toISOString().split('T')[0] };
      }

      if (operation === 'diff' && date1 && date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffMs = Math.abs(d2 - d1);
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        return { date1, date2, difference: `${diffDays} days`, days: diffDays };
      }

      if (operation === 'format' && date1) {
        const d = new Date(date1);
        return {
          iso: d.toISOString(),
          readable: d.toLocaleDateString('en-US', { dateStyle: 'full' }),
          short: d.toLocaleDateString('en-US'),
        };
      }

      return { error: 'Invalid operation or missing parameters' };
    } catch (error) {
      return { error: `DateTime error: ${error.message}` };
    }
  },
};

