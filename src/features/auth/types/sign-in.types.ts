export type SignInFeedbackMessage = {
  kind: 'error' | 'success';
  message: string;
};
