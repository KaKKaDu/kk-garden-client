import type { ReactNode } from 'react';
import { ProjectStyleMenuIcon } from '@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon';
import { HallOfGloryButton } from '../HallOfGloryButton/HallOfGloryButton';
import { presentHeadingClassNames as classNames } from './present-heading.styles';
import { presentViewTexts as texts } from '../texts';

export const PresentHeading = (): ReactNode => (
  <div className={classNames.header}>
    <h1 className={classNames.title}>
      <ProjectStyleMenuIcon className={classNames.icon} name="gift" />
      {texts.title}
    </h1>
    <HallOfGloryButton />
  </div>
);
