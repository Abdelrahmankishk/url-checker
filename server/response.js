export const ok = (data) => ({ success: true, data, error: null });

export const fail = (code, message) => ({
  success: false,
  data: null,
  error: { code, message },
});
