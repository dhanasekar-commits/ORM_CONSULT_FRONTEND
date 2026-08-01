export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isStrongPassword = (password) => {
  // At least 8 chars, one letter, one number
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email) errors.email = "Email is required.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Password is required.";

  return errors;
};

export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Name is required.";

  if (!email) errors.email = "Email is required.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Password is required.";
  else if (!isStrongPassword(password))
    errors.password = "Password must be at least 8 characters and include a letter and a number.";

  if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";

  return errors;
};

export const validatePostForm = ({ content, platforms, scheduledAt, status }) => {
  const errors = {};
  if (!content || !content.trim()) errors.content = "Post content cannot be empty.";

  if (!platforms || platforms.length === 0)
    errors.platforms = "Select at least one platform.";

  if (status === "scheduled" && !scheduledAt)
    errors.scheduledAt = "Pick a date and time to schedule this post.";

  if (scheduledAt && new Date(scheduledAt) < new Date())
    errors.scheduledAt = "Scheduled time must be in the future.";

  return errors;
};

export const hasErrors = (errors) => Object.keys(errors).length > 0;