import type { ComponentProps, ReactElement } from 'react';
import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/utils/class-names.utils';
import { textInputClassNames as classNames } from './text-input.styles';

type TextInputProps = ComponentProps<typeof Input>;

export const TextInput = ({ className, ...props }: TextInputProps): ReactElement => {
  const inputClassName: string = useMemo(
    (): string => cn(classNames.input, className),
    [className],
  );

  return <Input className={inputClassName} {...props} />;
};
