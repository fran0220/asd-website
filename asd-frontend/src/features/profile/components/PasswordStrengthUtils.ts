interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

export const calculatePasswordStrength = (password: string): PasswordStrength => {
  if (!password) return { score: 0, label: "请输入密码", color: "gray.400" };
  
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const strengthLabels = [
    { label: "很弱", color: "red.500" },
    { label: "弱", color: "red.400" },
    { label: "中等", color: "yellow.500" },
    { label: "强", color: "green.400" },
    { label: "很强", color: "green.500" },
  ];

  return { score, ...strengthLabels[score] };
};

export type { PasswordStrength };