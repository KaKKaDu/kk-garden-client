'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmailOtpSignInForm } from '../EmailOtpSignInForm/EmailOtpSignInForm';
import { PasskeySignInButton } from '../PasskeySignInButton/PasskeySignInButton';
import { SignInErrorBlock } from '../SignInErrorBlock/SignInErrorBlock';
import { SocialSignInButtons } from '../SocialSignInButtons/SocialSignInButtons';
import { signInTabsClassNames as classNames } from './sign-in-tabs.styles';
import { signInTabsTexts as texts } from './texts';

export const SignInTabs = (): ReactNode => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const handleTabChange = useCallback((): void => setErrorMessage(null), []);

  return (
    <Tabs className={classNames.tabs} defaultValue="login" onValueChange={handleTabChange}>
      <TabsList aria-label={texts.modeTabsLabel} className={classNames.tabList}>
        <TabsTrigger value="login">{texts.loginTab}</TabsTrigger>
        <TabsTrigger value="register">{texts.registerTab}</TabsTrigger>
      </TabsList>

      <TabsContent className={classNames.tabContent} value="login">
        <div className={classNames.titleCopy}>
          <h1 className={classNames.pageTitle}>{texts.title}</h1>
          <p className={classNames.instructions}>{texts.instructions}</p>
        </div>

        <div className={classNames.loginContent}>
          <EmailOtpSignInForm onErrorChange={setErrorMessage} />

          <div className={classNames.separator}>
            <span className={classNames.separatorRule} />
            <span className={classNames.separatorText}>{texts.separator}</span>
            <span className={classNames.separatorRule} />
          </div>

          <div className={classNames.socialButtons}>
            <PasskeySignInButton onErrorChange={setErrorMessage} />
            <SocialSignInButtons onErrorChange={setErrorMessage} />
          </div>
        </div>

        <SignInErrorBlock message={errorMessage} />
      </TabsContent>

      <TabsContent className={classNames.tabContent} value="register">
        <div className={classNames.titleCopy}>
          <h1 className={classNames.pageTitle}>{texts.registerTitle}</h1>
          <p className={classNames.instructions}>{texts.registerInstructions}</p>
        </div>

        <SocialSignInButtons onErrorChange={setErrorMessage} />

        <SignInErrorBlock message={errorMessage} />
      </TabsContent>
    </Tabs>
  );
};
