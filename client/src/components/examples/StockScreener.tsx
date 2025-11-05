import { StockScreener } from '../StockScreener';
import { ThemeProvider } from '../ThemeProvider';

export default function StockScreenerExample() {
  return (
    <ThemeProvider defaultTheme="light">
      <StockScreener />
    </ThemeProvider>
  );
}
