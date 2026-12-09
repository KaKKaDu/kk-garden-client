import type { ReactNode } from 'react';
import { signInErrorBlockClassNames as classNames } from './sign-in-error-block.styles';

type SignInErrorBlockProps = {
  message: string | null;
};

export const SignInErrorBlock = ({ message }: SignInErrorBlockProps): ReactNode =>
  message === null ? null : (
    <p className={classNames.block} role="alert">
      {message}
    </p>
  );
