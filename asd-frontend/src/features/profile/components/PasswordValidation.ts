export const passwordValidationRules = {
  currentPassword: {
    required: "请输入当前密码",
    minLength: { value: 6, message: "密码至少6位" },
  },
  newPassword: {
    required: "请输入新密码",
    minLength: { value: 8, message: "密码至少8位" },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      message: "密码必须包含大写字母、小写字母和数字",
    },
  },
  confirmPassword: (newPassword: string) => ({
    required: "请确认新密码",
    validate: (value: string) =>
      value === newPassword || "两次输入的密码不一致",
  }),
};