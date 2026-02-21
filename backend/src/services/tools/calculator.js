export const calculatorTool = {
  definition: {
    type: 'function',
    function: {
      name: 'calculator',
      description:
        'Performs mathematical calculations. Supports basic arithmetic, algebra, trigonometry, and more. Use this for any math-related queries.',
      parameters: {
        type: 'object',
        properties: {
          expression: {
            type: 'string',
            description:
              'The mathematical expression to evaluate. E.g., "2 + 2", "sqrt(16)", "sin(45 * PI / 180)"',
          },
        },
        required: ['expression'],
      },
    },
  },

  execute: ({ expression }) => {
    try {
      // Safe math evaluator
      const sanitized = expression
        .replace(/[^0-9+\-*/.()%^, a-zA-Z]/g, '')
        .replace(/\^/g, '**');

      const mathFunctions = {
        sqrt: Math.sqrt,
        abs: Math.abs,
        ceil: Math.ceil,
        floor: Math.floor,
        round: Math.round,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        log: Math.log,
        log2: Math.log2,
        log10: Math.log10,
        PI: Math.PI,
        E: Math.E,
        pow: Math.pow,
        max: Math.max,
        min: Math.min,
      };

      const fn = new Function(...Object.keys(mathFunctions), `return ${sanitized}`);
      const result = fn(...Object.values(mathFunctions));

      return {
        expression,
        result: typeof result === 'number' ? result : 'Invalid expression',
        formatted: `${expression} = ${result}`,
      };
    } catch (error) {
      return { error: `Calculation error: ${error.message}`, expression };
    }
  },
};

