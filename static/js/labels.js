// EMNIST ByClass labels, identical to CLASS_LABELS in model/predict.py: 0-9, then A-Z, then a-z.
export const CLASS_LABELS = [
  ...Array.from({ length: 10 }, (_, i) => String(i)),
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)),
  ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(97 + i))
];
export const categoryOf = ch => /[0-9]/.test(ch) ? 'Digit' : /[A-Z]/.test(ch) ? 'Uppercase letter' : 'Lowercase letter';
export const GROUPS = {
  digits: { label: 'Digits', range: [0, 9] },
  upper: { label: 'Uppercase Letters', range: [10, 35] },
  lower: { label: 'Lowercase Letters', range: [36, 61] }
};
