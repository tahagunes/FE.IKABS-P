// Global color palette
export const colors = {
    // Brand colors
    primary: {
        dark: 'rgb(0, 139, 5)',
        light: 'rgb(0, 151, 30)'
    },
    secondary: {
        500: '#764ba2',
        600: '#6b46c1',
        700: '#553c9a',
    },

    // Semantic colors
    success: {
        50: '#d1fae5',
        500: '#10b981',
        600: '#059669',
        700: '#047857',
    },
    warning: {
        50: '#fef3c7',
        500: '#f59e0b',
        600: '#d97706',
        700: '#b45309',
    },
    error: {
        50: '#fee2e2',
        500: '#ef4444',
        600: '#dc2626',
        700: '#b91c1c',
    },
    info: {
        50: '#dbeafe',
        500: '#3b82f6',
        600: '#2563eb',
        700: '#1d4ed8',
    },

    // Neutral colors
    neutral: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
        700: '#334155',
        800: '#1e293b',
        900: '#0f172a',
    },

    // Text colors
    text: {
        primary: '#000000',
        secondary: '#585858',
        light: '#8f8f8f',
    },

} as const;

// Utility functions
export const getColor = (colorPath: string): string => {
    const keys = colorPath.split('.');
    let color: unknown = colors;

    for (const key of keys) {
        if (typeof color === 'object' && color !== null && key in color) {
            color = (color as Record<string, unknown>)[key];
        } else {
            return '#000000'; // fallback
        }
    }

    if (typeof color === 'string') {
        return color;
    }

    return '#000000'; // fallback
};


// CSS variable helpers
export const getCSSVar = (varName: string): string => {
    return `var(--${varName})`;
};

export type ColorPalette = typeof colors;
