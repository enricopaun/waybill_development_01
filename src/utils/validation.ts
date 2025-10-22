export const validation = {
  cnp: (cnp: string): { valid: boolean; error?: string } => {
    if (!cnp) return { valid: false, error: 'CNP obligatoriu' };

    cnp = cnp.replace(/\s/g, '');

    if (!/^\d{13}$/.test(cnp)) {
      return { valid: false, error: 'CNP trebuie să conțină 13 cifre' };
    }

    const weights = [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9];
    let sum = 0;

    for (let i = 0; i < 12; i++) {
      sum += parseInt(cnp[i]) * weights[i];
    }

    const controlDigit = sum % 11 === 10 ? 1 : sum % 11;

    if (controlDigit !== parseInt(cnp[12])) {
      return { valid: false, error: 'CNP invalid' };
    }

    return { valid: true };
  },

  cui: (cui: string): { valid: boolean; error?: string } => {
    if (!cui) return { valid: false, error: 'CUI obligatoriu' };

    cui = cui.replace(/[^0-9]/g, '');

    if (cui.length < 2 || cui.length > 10) {
      return { valid: false, error: 'CUI trebuie să aibă între 2 și 10 cifre' };
    }

    return { valid: true };
  },

  email: (email: string): { valid: boolean; error?: string } => {
    if (!email) return { valid: false, error: 'Email obligatoriu' };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return { valid: false, error: 'Format email invalid' };
    }

    return { valid: true };
  },

  phone: (phone: string): { valid: boolean; error?: string } => {
    if (!phone) return { valid: false, error: 'Telefon obligatoriu' };

    const cleaned = phone.replace(/[\s\-\(\)]/g, '');

    if (!/^(\+?4)?07\d{8}$/.test(cleaned)) {
      return { valid: false, error: 'Format telefon invalid (ex: 0712345678)' };
    }

    return { valid: true };
  },

  percentage: (value: number, allowZero = false): { valid: boolean; error?: string } => {
    if (value === undefined || value === null) {
      return { valid: false, error: 'Procent obligatoriu' };
    }

    if (!allowZero && value <= 0) {
      return { valid: false, error: 'Procentul trebuie să fie mai mare ca 0' };
    }

    if (value < 0 || value > 100) {
      return { valid: false, error: 'Procentul trebuie să fie între 0 și 100' };
    }

    return { valid: true };
  },

  required: (value: any, fieldName: string): { valid: boolean; error?: string } => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return { valid: false, error: `${fieldName} obligatoriu` };
    }

    return { valid: true };
  },

  minValue: (value: number, min: number, fieldName: string): { valid: boolean; error?: string } => {
    if (value < min) {
      return { valid: false, error: `${fieldName} trebuie să fie minim ${min}` };
    }

    return { valid: true };
  },

  totalPercentage: (percentages: number[]): { valid: boolean; error?: string } => {
    const total = percentages.reduce((sum, p) => sum + p, 0);
    const rounded = Math.round(total * 100) / 100;

    if (Math.abs(rounded - 100) > 0.01) {
      return { valid: false, error: `Total procente: ${rounded}%. Trebuie să fie exact 100%` };
    }

    return { valid: true };
  }
};
