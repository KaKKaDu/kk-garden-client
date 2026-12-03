import type { Metadata } from 'next';
import { AccentThemeProvider } from '@/components/providers/AccentThemeProvider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { getMetadataService } from '@/services/metadata/metadata.container';
import { rootLayoutClassNames } from './root-layout.styles';
import './globals.css';

export const metadata: Metadata = getMetadataService().formRootMeta();

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={rootLayoutClassNames.html}>
      <body className={rootLayoutClassNames.body}>
        <AccentThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </AccentThemeProvider>
      </body>
    </html>
  );
}
