import { HomeTab } from '../HomeTab';
import { ThemeProvider } from '../ThemeProvider';

export default function HomeTabExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <HomeTab />
    </ThemeProvider>
  );
}
